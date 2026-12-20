# Insight: Survey & Analytics Platform (Flask + SQLite + ML)

Insight helps establishments in Saudi Arabia turn customer and employee feedback into clear findings.
In this version the website is a **Flask application**: the survey plan form is sent to the server,
checked, scored by a **trained machine learning model**, and saved in an **SQLite** database.

**Course:** DS432 Web Development for Data Science · Taibah University

**Public deployment URL:** https://insight-wznj.onrender.com  
**API test page:** https://insight-wznj.onrender.com/api-test

## Group Members and Contributions

| Name | University ID | Contribution |
|------|---------------|--------------|
| Leen Ahmed | 4453376 | Flask app and routes, Jinja templates, POST form with server-side validation, SQLite database with Flask-SQLAlchemy, Records page |
| Jood Obaid | 4470341 | Demonstration dataset, model training and evaluation, `/predict` and `/health` API, Render deployment, evidence PDF, README |
| Both | | Testing valid and invalid inputs, API tests, restart (persistence) test, reviewing the whole application |

## What the Application Does

| Route | Method | What it does |
|-------|--------|--------------|
| `/` | GET | Home page with the "Plan your first survey" form and the latest saved plans |
| `/` | POST | Checks the form on the server. Invalid input shows an error and is **not saved**. Valid input is scored by the model and saved |
| `/records` | GET | All saved plans, read from the database with a Flask-SQLAlchemy query |
| `/about` | GET | Project information, model summary and team |
| `/health` | GET | JSON service status (model loaded, database reachable) |
| `/predict` | POST | JSON prediction. Returns **400** with an error message for invalid input |

## Dataset and Model

- **Dataset:** `ml/data/survey_plans_demo.csv`: 3,000 survey plans. This is a **synthetic demonstration dataset**
  created by `ml/generate_dataset.py` (no real or personal data).
- **Input features:** `sector`, `goal`, `survey_language`, `branches`, `expected_responses`
- **Prediction target:** `reliability`: will the survey collect enough complete answers for reliable results?
  (`High`, `Medium` or `Low`)
- **Model:** scikit-learn Pipeline: OneHotEncoder for text columns, log(1 + x) for number columns,
  RandomForestClassifier (200 trees). Saved as `model/reliability_model.joblib`.
- **Evaluation:** accuracy **0.893** on a 20% test set (600 plans); macro F1 0.827.
  See `model/metrics.json`.

To train the model again:

```bash
python ml/generate_dataset.py
python ml/train_model.py
```

## How to Run Locally

```bash
python -m venv venv
venv\Scripts\activate            # Windows  (macOS / Linux: source venv/bin/activate)
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000. The database file is created automatically at `instance/insight.db`.
Saved plans stay there after Flask is stopped (Ctrl + C) and started again.

## Testing the API

Valid request:

```bash
curl -X POST http://127.0.0.1:5000/predict -H "Content-Type: application/json" -d "{\"sector\": \"restaurants\", \"goal\": \"satisfaction\", \"branches\": 3, \"expected_responses\": 450, \"survey_language\": \"ar\"}"
```

Response:

```json
{"prediction": "High", "confidence": 0.779, "probabilities": {"High": 0.779, "Low": 0.047, "Medium": 0.174}, ...}
```

Invalid request (`expected_responses` = -5) returns **400**:

```json
{"status": 400, "error": "Enter the expected responses per month as a whole number from 1 to 100000.", "field": "errResponses"}
```

Allowed values: `sector` = restaurants, retail, ecommerce, services, health, education, hospitality,
realestate, transport, events, government, nonprofit, tech, other · `goal` = satisfaction, products,
needs, market, employees, events, newproduct, other · `branches` = 1 to 500 ·
`expected_responses` = 1 to 100000 · `survey_language` = ar, en.

## Deployment (Render, free plan)

The app is deployed as one Render web service. `render.yaml` contains the settings:

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app`
- Python version: `.python-version` (3.13)

On Render the SQLite file is temporary (free services restart), which is fine because a cloud database
is not required. Persistence is shown locally.

## Project Structure

```
Insight/
├── app.py                  Flask app: routes, validation, database model, ML prediction, API
├── requirements.txt
├── render.yaml             Render settings
├── .python-version
├── ml/
│   ├── generate_dataset.py creates the demonstration dataset
│   ├── train_model.py      trains and evaluates the model
│   └── data/survey_plans_demo.csv
├── model/
│   ├── reliability_model.joblib   trained model
│   └── metrics.json               evaluation results
├── templates/              base.html, index.html, records.html, about.html (+ table partials)
├── static/                 style.css, script.js, images/, fonts/
└── evidence/               Insight_HW2_Evidence.pdf
```

## Built With

Flask, Flask-SQLAlchemy, SQLite, scikit-learn, pandas, joblib, gunicorn, HTML5, CSS3 and plain JavaScript.
Icons and 3D illustrations: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT License).
Font: Readex Pro (SIL Open Font License).
