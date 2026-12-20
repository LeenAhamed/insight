"""
Insight - demonstration dataset generator
=========================================

Creates ml/data/survey_plans_demo.csv: a SYNTHETIC (demonstration) dataset of
survey plans. It is NOT real customer data.

Each row is one survey plan with the same inputs as the Insight form:
    sector, goal, branches, expected_responses, survey_language
and the label we want to predict:
    reliability  ->  "High", "Medium" or "Low"

How a label is produced (the "story" behind the data):
  1. Not everyone who opens a survey finishes it. The completion rate depends on
     the sector (e.g. employees and students answer more often than shoppers),
     the goal, and the language (Arabic surveys do slightly better in Saudi Arabia).
  2. completed = expected_responses x completion rate (+ random noise)
  3. per_branch = completed / branches
  4. High   -> at least 100 completed responses and 30+ per branch
     Medium -> at least 30 completed responses and 10+ per branch
     Low    -> anything less
Random noise is added so the label is not a fixed formula of the inputs,
which is why a model is needed to learn the pattern.

Run:  python ml/generate_dataset.py
"""

import csv
import os
import random

random.seed(42)

# Typical share of people who complete a survey in each sector (demo values)
SECTOR_RATE = {
    "restaurants": 0.32, "retail": 0.24, "ecommerce": 0.18, "services": 0.40,
    "health": 0.38, "education": 0.55, "hospitality": 0.30, "realestate": 0.22,
    "transport": 0.20, "events": 0.45, "government": 0.35, "nonprofit": 0.42,
    "tech": 0.26, "other": 0.30,
}
# Effect of the survey goal on completion (demo values)
GOAL_EFFECT = {
    "satisfaction": 0.00, "products": -0.02, "needs": -0.04, "market": -0.08,
    "employees": 0.20, "events": 0.10, "newproduct": -0.05, "other": -0.03,
}
LANG_EFFECT = {"ar": 0.04, "en": -0.02}


def make_row():
    sector = random.choice(list(SECTOR_RATE))
    goal = random.choice(list(GOAL_EFFECT))
    lang = random.choices(["ar", "en"], weights=[0.7, 0.3])[0]

    # Most establishments have 1 branch; some have many
    branches = random.choices(
        [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50],
        weights=[40, 12, 10, 7, 6, 4, 4, 4, 3, 3, 2, 1])[0]

    # Expected monthly responses (log-uniform between 5 and 5000)
    expected = int(round(10 ** random.uniform(0.7, 3.7)))

    rate = SECTOR_RATE[sector] + GOAL_EFFECT[goal] + LANG_EFFECT[lang]
    rate += random.gauss(0, 0.08)          # every establishment is different
    rate = min(max(rate, 0.05), 0.95)
    completed = expected * rate
    per_branch = completed / branches

    if completed >= 100 and per_branch >= 30:
        label = "High"
    elif completed >= 30 and per_branch >= 10:
        label = "Medium"
    else:
        label = "Low"

    return {
        "sector": sector, "goal": goal, "branches": branches,
        "expected_responses": expected, "survey_language": lang,
        "reliability": label,
    }


def main(n_rows=3000):
    here = os.path.dirname(os.path.abspath(__file__))
    out_path = os.path.join(here, "data", "survey_plans_demo.csv")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    rows = [make_row() for _ in range(n_rows)]
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    counts = {k: sum(r["reliability"] == k for r in rows) for k in ("High", "Medium", "Low")}
    print(f"Saved {n_rows} demo rows to {out_path}")
    print("Label counts:", counts)


if __name__ == "__main__":
    main()
