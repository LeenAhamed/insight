"""
Insight - train the result-reliability model
============================================

Input features : sector, goal, branches, expected_responses, survey_language
Target         : reliability  (High / Medium / Low)
Dataset        : ml/data/survey_plans_demo.csv  (synthetic demonstration data)
Model          : scikit-learn Pipeline
                   - OneHotEncoder for the text columns
                   - log(1 + x) for the two number columns
                   - RandomForestClassifier
Evaluation     : accuracy on a 20% test split (saved in model/metrics.json)

Run:  python ml/train_model.py
"""

import json
import os
from datetime import date

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA_PATH = os.path.join(HERE, "data", "survey_plans_demo.csv")
MODEL_PATH = os.path.join(ROOT, "model", "reliability_model.joblib")
METRICS_PATH = os.path.join(ROOT, "model", "metrics.json")

CATEGORICAL = ["sector", "goal", "survey_language"]
NUMERIC = ["branches", "expected_responses"]
FEATURES = CATEGORICAL + NUMERIC
TARGET = "reliability"


def main():
    df = pd.read_csv(DATA_PATH)
    X, y = df[FEATURES], df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y)

    preprocess = ColumnTransformer([
        ("text", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL),
        ("numbers", FunctionTransformer(np.log1p, feature_names_out="one-to-one"), NUMERIC),
    ])
    model = Pipeline([
        ("preprocess", preprocess),
        ("forest", RandomForestClassifier(
            n_estimators=200, max_depth=12, min_samples_leaf=3, random_state=42)),
    ])
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)
    macro_f1 = f1_score(y_test, predictions, average="macro")
    print(f"Accuracy on test set: {accuracy:.3f}")
    print(f"Macro F1 on test set: {macro_f1:.3f}")
    print(classification_report(y_test, predictions))

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    metrics = {
        "model": "RandomForestClassifier (scikit-learn Pipeline)",
        "dataset": "survey_plans_demo.csv (synthetic demonstration data)",
        "features": FEATURES,
        "target": TARGET,
        "classes": list(model.classes_),
        "rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "accuracy": round(float(accuracy), 3),
        "macro_f1": round(float(macro_f1), 3),
        "trained_on": date.today().isoformat(),
        "sklearn_version": sklearn.__version__,
    }
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print(f"Model saved to {MODEL_PATH}")
    print(f"Metrics saved to {METRICS_PATH}")


if __name__ == "__main__":
    main()
