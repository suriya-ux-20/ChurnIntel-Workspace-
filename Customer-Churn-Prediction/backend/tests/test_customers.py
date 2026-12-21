"""
Tests for Customer and Analytics endpoints.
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

def test_get_customers_list(client):
    response = client.get("/api/customers?page=1&per_page=10")
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    assert "customers" in data["data"]
    assert "pagination" in data["data"]
    assert len(data["data"]["customers"]) <= 10

def test_get_high_risk_customers(client):
    response = client.get("/api/customers/high-risk?limit=5")
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    assert isinstance(data["data"], list)

def test_get_dashboard_stats(client):
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    stats = data["data"]
    assert "total_customers" in stats
    assert "churned_customers" in stats
    assert "active_customers" in stats
    assert "high_risk_customers" in stats
    assert "churn_rate" in stats
    assert "revenue_at_risk" in stats

def test_get_model_metrics(client):
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    assert "best_model_name" in data["data"]
    assert "evaluation" in data["data"]
