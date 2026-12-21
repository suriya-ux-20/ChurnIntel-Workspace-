"""
Configuration module for Customer Churn Prediction platform.
Loads environment variables and sets up application configurations.
"""

import os
from dotenv import load_dotenv

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
load_dotenv(os.path.join(BASE_DIR, ".env"))

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "prod-churn-secret-key-92812")
    DEBUG = os.environ.get("FLASK_DEBUG", "0") == "1"
    PORT = int(os.environ.get("FLASK_PORT", 5000))
    HOST = os.environ.get("HOST", "127.0.0.1")

    # Paths
    BASE_DIR = BASE_DIR
    DATA_DIR = os.path.join(BASE_DIR, "data")
    RAW_DATA_PATH = os.path.join(DATA_DIR, "raw", "customer_churn.csv")
    MODELS_DIR = os.path.join(BASE_DIR, "models")
    DATABASE_PATH = os.path.join(BASE_DIR, "customer_churn.db")

    # Risk thresholds
    RISK_THRESHOLDS = {
        "low": float(os.environ.get("RISK_THRESHOLD_LOW", 0.30)),
        "medium": float(os.environ.get("RISK_THRESHOLD_MEDIUM", 0.60)),
        "high": float(os.environ.get("RISK_THRESHOLD_HIGH", 0.80))
    }
