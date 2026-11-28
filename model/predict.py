"""
Gradient Score: financial inclusion model
=========================================

One function for the app to call:

    from predict import predict
    result = predict(profile)

`profile` is a dictionary in the team's input format (Section 7.1 of the build plan), e.g.

    {"country_code": "NGA", "age": 24, "gender": "female", "education": "secondary",
     "income_quintile": 2, "employed": true, "has_mobile_phone": true,
     "uses_internet": false, "urban": true}

`urban` is optional. The result is a dictionary in the team's output format (Section 7.2).
Bad input raises ValueError with a plain-English message the app can show to the user.

Files this script needs in the same folder:
    model.joblib          the trained LightGBM model
    feature_config.json   feature list, country codes and names, allowed input values

Optional: Sharon's country_master.csv. The script looks for it at the path in the
COUNTRY_MASTER_PATH environment variable, then in this folder, then in ../data/processed/,
then in the repo root (../).
If it is found, readiness_score and group are filled in. If not, they are returned as null.
"""

import json
import os
import warnings

import joblib
import numpy as np
import pandas as pd
import shap

warnings.filterwarnings("ignore")

HERE = os.path.dirname(os.path.abspath(__file__))

# ------------------------------------------------------------------ load model and settings
_model = joblib.load(os.path.join(HERE, "model.joblib"))
with open(os.path.join(HERE, "feature_config.json"), encoding="utf-8") as f:
    _config = json.load(f)
_explainer = shap.TreeExplainer(_model)

MODEL_VERSION = _config.get("model_version", "v1")
FEATURES = _config["features"]
COUNTRY_CODES = _config["country_codes"]
COUNTRY_NAMES = _config["country_names"]

EDUCATION_CODES = {"primary_or_less": 1, "secondary": 2, "tertiary": 3}
EDUCATION_WORDS = {1: "Primary education or less", 2: "Secondary education", 3: "Tertiary education"}
INCOME_WORDS = {1: "Poorest 20% income group", 2: "Second-poorest income group",
                3: "Middle income group", 4: "Second-richest income group", 5: "Richest 20% income group"}


# ------------------------------------------------------------------ optional country file
def _load_country_master():
    candidates = [
        os.environ.get("COUNTRY_MASTER_PATH"),
        os.path.join(HERE, "country_master.csv"),
        os.path.join(HERE, "..", "data", "processed", "country_master.csv"),
        os.path.join(HERE, "..", "country_master.csv"),          # repo root
    ]
    for path in candidates:
        if path and os.path.exists(path):
            cm = pd.read_csv(path)
            needed = {"country_code", "readiness_score", "group"}
            if not needed.issubset(cm.columns):
                print(f"[predict.py] {path} is missing column(s): {sorted(needed - set(cm.columns))}. "
                      "Country scores will be left empty.")
                return None
            cm["country_code"] = cm["country_code"].astype(str).str.strip().str.upper()
            return {r["country_code"]: r for _, r in cm.iterrows()}
    return None


_COUNTRY_INFO = _load_country_master()


def _country_block(code):
    block = {"code": code, "name": COUNTRY_NAMES.get(code, code), "readiness_score": None, "group": None}
    if _COUNTRY_INFO is None:
        return block                                   # Sharon's file not available yet
    row = _COUNTRY_INFO.get(code)
    if row is None:
        block["group"] = "Insufficient data"
        return block
    # Use Sharon's group label exactly as written, e.g. "Leaders" or "Not scored (high-income)"
    group = row.get("group")
    block["group"] = str(group).strip() if not pd.isna(group) else "Insufficient data"
    score = row.get("readiness_score")
    if not pd.isna(score):
        block["readiness_score"] = round(float(score), 1)
    return block


# ------------------------------------------------------------------ input checks
def _as_bool(name, value):
    if isinstance(value, bool):
        return value
    if value in (0, 1):
        return bool(value)
    raise ValueError(f"'{name}' must be true or false.")


def _validate(profile):
    if not isinstance(profile, dict):
        raise ValueError("The profile must be a JSON object.")

    required = ["country_code", "age", "gender", "education", "income_quintile",
                "employed", "has_mobile_phone", "uses_internet"]
    missing = [k for k in required if k not in profile or profile[k] is None]
    if missing:
        raise ValueError("Missing field(s): " + ", ".join(missing) + ".")

    code = str(profile["country_code"]).upper()
    if code not in COUNTRY_CODES:
        raise ValueError(f"Unknown country code '{profile['country_code']}'. Use a 3-letter code from the list.")

    try:
        age = int(profile["age"])
    except (TypeError, ValueError):
        raise ValueError("'age' must be a whole number.")
    if not 15 <= age <= 99:
        raise ValueError("'age' must be between 15 and 99.")

    gender = str(profile["gender"]).lower()
    if gender not in ("female", "male"):
        raise ValueError("'gender' must be 'female' or 'male'.")

    education = str(profile["education"]).lower()
    if education not in EDUCATION_CODES:
        raise ValueError("'education' must be 'primary_or_less', 'secondary' or 'tertiary'.")

    try:
        income = int(profile["income_quintile"])
    except (TypeError, ValueError):
        raise ValueError("'income_quintile' must be a whole number from 1 to 5.")
    if income not in (1, 2, 3, 4, 5):
        raise ValueError("'income_quintile' must be a whole number from 1 to 5.")

    clean = {
        "country_code": code,
        "age": age,
        "is_female": 1 if gender == "female" else 0,
        "education": EDUCATION_CODES[education],
        "income_quintile": income,
        "employed": int(_as_bool("employed", profile["employed"])),
        "has_mobile_phone": int(_as_bool("has_mobile_phone", profile["has_mobile_phone"])),
        "internet_use": int(_as_bool("uses_internet", profile["uses_internet"])),
        "urban": np.nan,
    }
    if profile.get("urban") is not None:
        clean["urban"] = int(_as_bool("urban", profile["urban"]))
    return clean


# ------------------------------------------------------------------ plain-English reasons
def _describe(feature, value):
    if pd.isna(value):
        return None
    value = int(value)
    if feature == "internet_use":
        return "Uses the internet" if value == 1 else "Does not use the internet"
    if feature == "has_mobile_phone":
        return "Owns a mobile phone" if value == 1 else "Does not own a mobile phone"
    if feature == "employed":
        return "In the workforce" if value == 1 else "Not in the workforce"
    if feature == "is_female":
        return "Female" if value == 1 else "Male"
    if feature == "urban":
        return "Lives in an urban area" if value == 1 else "Lives in a rural area"
    if feature == "education":
        return EDUCATION_WORDS[value]
    if feature == "income_quintile":
        return INCOME_WORDS[value]
    if feature == "age":
        if value < 25:
            return f"Young adult (age {value})"
        if value >= 60:
            return f"Older adult (age {value})"
        return f"Age {value}"
    return None


# ------------------------------------------------------------------ the function the app calls
def predict(profile):
    clean = _validate(profile)

    row = pd.DataFrame([{
        "economycode": clean["country_code"],
        "age": clean["age"],
        "is_female": clean["is_female"],
        "education": clean["education"],
        "income_quintile": clean["income_quintile"],
        "employed": clean["employed"],
        "urban": clean["urban"],
        "internet_use": clean["internet_use"],
        "has_mobile_phone": clean["has_mobile_phone"],
    }])[FEATURES]
    row["economycode"] = pd.Categorical(row["economycode"], categories=COUNTRY_CODES)

    prob = float(_model.predict_proba(row)[:, 1][0])

    sv = _explainer.shap_values(row)
    if isinstance(sv, list):
        sv = sv[1]
    sv = np.asarray(sv)[0]

    factors = []
    for feature, value in zip(FEATURES, sv):
        if feature == "economycode":
            continue                                   # country is shown in its own box
        text = _describe(feature, row.iloc[0][feature])
        if text is None:
            continue
        factors.append({"factor": text,
                        "effect": "raises" if value > 0 else "lowers",
                        "strength": round(abs(float(value)), 3)})
    factors = sorted(factors, key=lambda d: d["strength"], reverse=True)[:3]

    band = "Low" if prob < 0.4 else ("Medium" if prob <= 0.7 else "High")

    return {
        "inclusion_probability": round(prob, 3),
        "band": band,
        "top_factors": factors,
        "country": _country_block(clean["country_code"]),
        "model_version": MODEL_VERSION,
    }


if __name__ == "__main__":
    example = {"country_code": "NGA", "age": 24, "gender": "female", "education": "secondary",
               "income_quintile": 2, "employed": True, "has_mobile_phone": True, "uses_internet": False}
    print(json.dumps(predict(example), indent=2))
