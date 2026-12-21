"""
Tests for Prediction API endpoints.
"""

import pytest
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app import create_app
from app.config import Config

@pytest.fixture
def client():
    app = create_app(Config)
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client

def test_predict_valid_customer(client):
    payload = {
        "customer_id": "TEST-CUS-1",
        "gender": "Female",
        "senior_citizen": 0,
        "partner": "No",
        "dependents": "No",
        "tenure": 2,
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
        "monthly_charges": 89.5,
        "total_charges": 179.0
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    res = data["data"]
    assert "churn_probability" in res
    assert 0.0 <= res["churn_probability"] <= 1.0
    assert res["risk_level"] in ["Low", "Medium", "High", "Critical"]
    assert len(res["risk_factors"]) > 0
    assert "recommendation" in res

def test_predict_invalid_input(client):
    # Missing required fields and negative tenure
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
