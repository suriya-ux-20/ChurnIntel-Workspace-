"""
Tests for Prediction API endpoints and ML preprocessing invariants.
"""

import pytest
import os
import sys
import pandas as pd

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app import create_app
from app.config import Config


@pytest.fixture
def app_instance():
    app = create_app(Config)
    app.config["TESTING"] = True
    return app


@pytest.fixture
def client(app_instance):
    with app_instance.test_client() as client:
        yield client


HIGH_RISK_PAYLOAD = {
    "customer_id": "TEST-HIGH-RISK",
    "gender": "Female",
    "senior_citizen": 0,
    "partner": "No",
    "dependents": "No",
    "tenure": 4,
    "phone_service": "Yes",
    "multiple_lines": "No",
    "internet_service": "Fiber optic",
    "online_security": "No",
    "online_backup": "No",
    "device_protection": "No",
    "tech_support": "No",
    "streaming_tv": "Yes",
    "streaming_movies": "Yes",
    "contract": "Month-to-month",
    "paperless_billing": "Yes",
    "payment_method": "Electronic check",
    "monthly_charges": 85.0,
    "total_charges": 340.0
}

MOD_RISK_PAYLOAD = {
    "customer_id": "TEST-MOD-RISK",
    "gender": "Male",
    "senior_citizen": 1,
    "partner": "No",
    "dependents": "No",
    "tenure": 18,
    "phone_service": "Yes",
    "multiple_lines": "Yes",
    "internet_service": "Fiber optic",
    "online_security": "No",
    "online_backup": "Yes",
    "device_protection": "No",
    "tech_support": "No",
    "streaming_tv": "Yes",
    "streaming_movies": "No",
    "contract": "One year",
    "paperless_billing": "Yes",
    "payment_method": "Bank transfer (automatic)",
    "monthly_charges": 78.0,
    "total_charges": 1404.0
}

LOW_RISK_PAYLOAD = {
    "customer_id": "TEST-LOW-RISK",
    "gender": "Female",
    "senior_citizen": 0,
    "partner": "Yes",
    "dependents": "Yes",
    "tenure": 72,
    "phone_service": "Yes",
    "multiple_lines": "No",
    "internet_service": "No",
    "online_security": "No internet service",
    "online_backup": "No internet service",
    "device_protection": "No internet service",
    "tech_support": "No internet service",
    "streaming_tv": "No internet service",
    "streaming_movies": "No internet service",
    "contract": "Two year",
    "paperless_billing": "Yes",
    "payment_method": "Bank transfer (automatic)",
    "monthly_charges": 23.95,
    "total_charges": 1714.78
}


def test_predict_valid_customer(client):
    response = client.post("/api/predict", json=HIGH_RISK_PAYLOAD)
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    res = data["data"]
    assert "churn_probability" in res
    assert 0.0 <= res["churn_probability"] <= 1.0
    assert res["risk_level"] in ["Low", "Medium", "High", "Critical"]
    assert len(res["risk_factors"]) > 0
    assert "recommendation" in res


def test_predict_three_profiles_distinct_and_ordered(client):
    r_high = client.post("/api/predict", json=HIGH_RISK_PAYLOAD).get_json()["data"]
    r_mod = client.post("/api/predict", json=MOD_RISK_PAYLOAD).get_json()["data"]
    r_low = client.post("/api/predict", json=LOW_RISK_PAYLOAD).get_json()["data"]

    assert r_high["churn_probability"] > r_mod["churn_probability"] > r_low["churn_probability"]
    assert r_high["risk_level"] in ("High", "Critical")
    assert r_mod["risk_level"] == "Medium"
    assert r_low["risk_level"] == "Low"
    assert r_high["prediction"] == "Likely to Churn"
    assert r_low["prediction"] == "Likely to Retain"

    # "No internet service" must not trigger missing online security risk factor
    assert not any("online security" in f.lower() for f in r_low["risk_factors"])


def test_single_row_matches_batch_transform(app_instance):
    predictor = app_instance.model_service.predictor
    records = [HIGH_RISK_PAYLOAD, MOD_RISK_PAYLOAD, LOW_RISK_PAYLOAD]

    batch_X = predictor.preprocessor.transform(pd.DataFrame(records))
    batch_probs = predictor.model.predict_proba(batch_X)[:, predictor.positive_class_idx]

    for rec, batch_prob in zip(records, batch_probs):
        single_X = predictor.preprocessor.transform(pd.DataFrame([rec]))
        single_prob = predictor.model.predict_proba(single_X)[0, predictor.positive_class_idx]
        assert abs(float(single_prob) - float(batch_prob)) < 1e-9


def test_categorical_changes_affect_prediction(client):
    alt = dict(HIGH_RISK_PAYLOAD)
    alt["customer_id"] = "TEST-CAT-CHANGE"
    alt["contract"] = "Two year"
    alt["payment_method"] = "Bank transfer (automatic)"
    alt["tech_support"] = "Yes"
    alt["online_security"] = "Yes"

    p_orig = client.post("/api/predict", json=HIGH_RISK_PAYLOAD).get_json()["data"]["churn_probability"]
    p_alt = client.post("/api/predict", json=alt).get_json()["data"]["churn_probability"]
    assert p_alt < p_orig
    assert (p_orig - p_alt) > 0.40


def test_predict_invalid_input(client):
    payload = {
        "customer_id": "TEST-BAD",
        "gender": "UnknownGender",
        "tenure": -5,
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422
    data = response.get_json()
    assert data["success"] is False
    assert "details" in data


def test_predictions_history(client):
    response = client.get("/api/predictions")
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    assert isinstance(data["data"], list)
