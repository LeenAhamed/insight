"""
Insight - Survey & Analytics Platform (Flask application)
=========================================================

Pages (HTML, Jinja templates)
    GET  /            Home page with the "Plan your first survey" form
    POST /            Form submission: server-side validation -> ML prediction -> save in SQLite
    GET  /records     All saved plans, read from the database
    GET  /about       About page
    GET  /api-test    Page that tests /health and /predict from the browser

Prediction service (JSON)
    GET  /health      Service status (model and database)
    POST /predict     Predicts the result reliability (High / Medium / Low)

Run locally:  python app.py   then open http://127.0.0.1:5000
"""

import json
import os
from datetime import datetime

import joblib
import pandas as pd
from flask import Flask, jsonify, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)

# ---------------------------------------------------------------------------
# Database: Flask-SQLAlchemy + SQLite
# The file is created at instance/insight.db (Flask's instance folder),
# so saved records stay after Flask is stopped and started again.
# ---------------------------------------------------------------------------
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///insight.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)


class SurveyPlan(db.Model):
    """One establishment survey plan submitted through the Home form."""
    __tablename__ = "survey_plans"

    id = db.Column(db.Integer, primary_key=True)
    establishment = db.Column(db.String(80), nullable=False)
    sector = db.Column(db.String(30), nullable=False)
    goal = db.Column(db.String(30), nullable=False)
    branch_mode = db.Column(db.String(10), nullable=False)      # single / multiple / none
    branches = db.Column(db.Integer, nullable=False)
    expected_responses = db.Column(db.Integer, nullable=False)
    survey_language = db.Column(db.String(2), nullable=False)   # ar / en
    predicted_reliability = db.Column(db.String(10), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.now)

    def record_id(self):
        return f"E-{self.id:03d}"


with app.app_context():
    db.create_all()

# ---------------------------------------------------------------------------
# Machine learning model (trained by ml/train_model.py)
# ---------------------------------------------------------------------------
MODEL_PATH = os.path.join(BASE_DIR, "model", "reliability_model.joblib")
METRICS_PATH = os.path.join(BASE_DIR, "model", "metrics.json")
model = joblib.load(MODEL_PATH)
with open(METRICS_PATH, encoding="utf-8") as f:
    metrics = json.load(f)

# Allowed values (the same keys the form uses)
SECTORS = {
    "restaurants": "Restaurants & Cafes", "retail": "Retail & Stores", "ecommerce": "E-commerce",
    "services": "Companies & Services", "health": "Health", "education": "Education & Training",
    "hospitality": "Tourism & Hospitality", "realestate": "Real Estate",
    "transport": "Transport & Delivery", "events": "Events & Entertainment",
    "government": "Government Entities", "nonprofit": "Non-profit Sector",
    "tech": "Technology & Digital Products", "other": "Other",
}
GOALS = {
    "satisfaction": "Measure customer satisfaction", "products": "Evaluate products and services",
    "needs": "Discover customer needs", "market": "Market and competitor research",
    "employees": "Measure employee satisfaction", "events": "Evaluate events and courses",
    "newproduct": "Test a new product or service", "other": "Other goal",
}
LANGUAGES = {"ar": "Arabic", "en": "English"}
BRANCH_MODES = ("single", "multiple", "none")

# Error messages: key -> English text (script.js shows the Arabic version)
ERRORS = {
    "errEstName": "Please enter the establishment name (2 to 80 characters).",
    "errSector": "Please select the sector of your establishment.",
    "errBranchCount": "For several branches, enter a whole number of branches between 2 and 500.",
    "errGoal": "Please choose the main goal.",
    "errResponses": "Enter the expected responses per month as a whole number from 1 to 100000.",
    "errLang": "Please choose the survey language (Arabic or English).",
}


def to_int(value):
    """Return value as an int, or None if it is not a whole number."""
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, float):
        return int(value) if value.is_integer() else None
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return None


def validate_plan(name, sector, goal, branch_mode, branch_count, responses, language):
    """Server-side validation shared by the form and the API.
    Returns (clean_data, None) when valid, or (None, error_key) when invalid."""
    name = (name or "").strip()
    responses_int = to_int(responses)
    count_int = to_int(branch_count)

    if len(name) < 2 or len(name) > 80:
        return None, "errEstName"
    elif sector not in SECTORS:
        return None, "errSector"
    elif branch_mode not in BRANCH_MODES:
        return None, "errBranchCount"
    elif branch_mode == "multiple" and (count_int is None or count_int < 2 or count_int > 500):
        return None, "errBranchCount"
    elif goal not in GOALS:
        return None, "errGoal"
    elif responses_int is None or responses_int < 1 or responses_int > 100000:
        return None, "errResponses"
    elif language not in LANGUAGES:
        return None, "errLang"

    branches = count_int if branch_mode == "multiple" else 1
    return {
        "establishment": name, "sector": sector, "goal": goal,
        "branch_mode": branch_mode, "branches": branches,
        "expected_responses": responses_int, "survey_language": language,
    }, None


def predict_reliability(sector, goal, branches, expected_responses, survey_language):
    """Run the trained model and return (label, confidence, all probabilities)."""
    row = pd.DataFrame([{
        "sector": sector, "goal": goal, "survey_language": survey_language,
        "branches": branches, "expected_responses": expected_responses,
    }])
    probabilities = model.predict_proba(row)[0]
    best = int(probabilities.argmax())
    label = str(model.classes_[best])
    by_class = {str(c): round(float(p), 3) for c, p in zip(model.classes_, probabilities)}
    return label, round(float(probabilities[best]), 3), by_class


@app.context_processor
def shared_template_data():
    return {"sector_names": SECTORS, "goal_names": GOALS, "language_names": LANGUAGES,
            "metrics": metrics}


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------
@app.route("/", methods=["GET", "POST"])
def index():
    form = {}
    error_key = None
    result = None

    if request.method == "POST":
        form = {
            "name": request.form.get("planName", ""),
            "sector": request.form.get("planSector", ""),
            "goal": request.form.get("planGoal", ""),
            "branch_mode": request.form.get("planBranchMode", "single"),
            "branch_count": request.form.get("planBranchCount", ""),
            "responses": request.form.get("planResponses", ""),
            "language": request.form.get("planLang", "ar"),
        }
        clean, error_key = validate_plan(**form)

        if clean is not None:
            label, confidence, by_class = predict_reliability(
                clean["sector"], clean["goal"], clean["branches"],
                clean["expected_responses"], clean["survey_language"])
            plan = SurveyPlan(predicted_reliability=label, confidence=confidence, **clean)
            db.session.add(plan)
            db.session.commit()
            # Post/Redirect/Get: refreshing the page will not save the plan twice
            return redirect(url_for("index", saved=plan.id) + "#plan")

    saved_id = request.args.get("saved", type=int)
    if saved_id:
        plan = db.session.get(SurveyPlan, saved_id)
        if plan:
            result = plan
            form = {"name": plan.establishment, "sector": plan.sector, "goal": plan.goal,
                    "branch_mode": plan.branch_mode,
                    "branch_count": plan.branches if plan.branch_mode == "multiple" else "",
                    "responses": plan.expected_responses, "language": plan.survey_language}

    latest = SurveyPlan.query.order_by(SurveyPlan.id.desc()).limit(5).all()
    total = SurveyPlan.query.count()
    status = 400 if error_key else 200
    return render_template("index.html", form=form, error_key=error_key,
                           error_text=ERRORS.get(error_key, ""), result=result,
                           latest=latest, total=total, active="home"), status


@app.route("/records")
def records():
    plans = SurveyPlan.query.order_by(SurveyPlan.id.desc()).all()
    return render_template("records.html", plans=plans, active="records")


@app.route("/about")
def about():
    return render_template("about.html", active="about")


@app.route("/api-test")
def api_test():
    """A page that calls GET /health and POST /predict (valid + invalid) for testing."""
    return render_template("api_test.html", active="")


# ---------------------------------------------------------------------------
# Prediction service (JSON API)
# ---------------------------------------------------------------------------
@app.route("/health", methods=["GET"])
def health():
    try:
        db.session.execute(text("SELECT 1"))
        database = "ok"
    except Exception:  # pragma: no cover - only if the database file is broken
        database = "error"
    return jsonify({
        "status": "ok",
        "service": "Insight reliability prediction",
        "model_loaded": model is not None,
        "model": metrics["model"],
        "test_accuracy": metrics["accuracy"],
        "database": database,
        "time": datetime.now().isoformat(timespec="seconds"),
    })


@app.route("/predict", methods=["POST"])
def predict():
    """Example request body:
    {"sector": "restaurants", "goal": "satisfaction", "branches": 3,
     "expected_responses": 150, "survey_language": "ar"}
    """
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"status": 400, "error": "Send a JSON object in the request body.",
                        "example": {"sector": "restaurants", "goal": "satisfaction",
                                    "branches": 3, "expected_responses": 150,
                                    "survey_language": "ar"}}), 400

    branches = to_int(data.get("branches", 1))
    if branches is None or branches < 1 or branches > 500:
        clean, error_key = None, "errBranchCount"
    else:
        clean, error_key = validate_plan(
            name=str(data.get("establishment", "API request")),
            sector=data.get("sector"), goal=data.get("goal"),
            branch_mode="multiple" if branches > 1 else "single", branch_count=branches,
            responses=data.get("expected_responses"), language=data.get("survey_language"))
    if clean is None:
        return jsonify({"status": 400, "error": ERRORS[error_key], "field": error_key}), 400

    label, confidence, by_class = predict_reliability(
        clean["sector"], clean["goal"], clean["branches"],
        clean["expected_responses"], clean["survey_language"])
    return jsonify({
        "prediction": label,
        "confidence": confidence,
        "probabilities": by_class,
        "input": {k: clean[k] for k in ("sector", "goal", "branches",
                                        "expected_responses", "survey_language")},
        "model": metrics["model"],
    })


if __name__ == "__main__":
    app.run(debug=False, port=int(os.environ.get("PORT", 5000)))
