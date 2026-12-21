"""
Prediction inference module for Customer Churn Prediction.
Loads saved artifacts, runs inference, and generates risk level + retention actions.
"""

import os
import joblib
import pandas as pd
import numpy as np

# Configurable risk thresholds
DEFAULT_THRESHOLDS = {
    "low": 0.30,
    "medium": 0.60,
    "high": 0.80
}

def classify_risk(prob: float, thresholds: dict = None) -> tuple[str, str]:
    if thresholds is None:
        thresholds = DEFAULT_THRESHOLDS
    
    if prob < thresholds["low"]:
        return "Low", "Customer demonstrates strong retention stability. Standard engagement recommended."
    elif prob <= thresholds["medium"]:
        return "Medium", "Customer exhibits moderate risk indicators. Recommend quarterly check-ins and satisfaction survey."
    elif prob <= thresholds["high"]:
        return "High", "High churn probability detected. Urgent proactive outreach with incentive or contract discount recommended."
    else:
        return "Critical", "Critical flight risk. Executive or senior account retention manager intervention required immediately."

def generate_risk_factors(data: dict, prob: float) -> list[str]:
    factors = []
    
    contract = str(data.get("contract", "")).lower()
    if "month" in contract:
        factors.append("Month-to-month contract provides low friction to switch providers")

    tenure = float(data.get("tenure", 12))
    if tenure <= 6:
        factors.append(f"Early customer lifecycle stage ({int(tenure)} months tenure)")

    payment = str(data.get("payment_method", "")).lower()
    if "electronic check" in payment:
        factors.append("Payment via Electronic Check correlates with elevated delinquency and churn")

    internet = str(data.get("internet_service", "")).lower()
    tech_supp = str(data.get("tech_support", "")).lower()
    if "fiber" in internet and ("no" in tech_supp or tech_supp == ""):
        factors.append("High-bandwidth Fiber connection without dedicated technical support")

    sec = str(data.get("online_security", "")).lower()
    if "no" in sec:
        factors.append("Lack of online security add-on increases vulnerability and dissatisfaction risk")

    m_charges = float(data.get("monthly_charges", 50))
    if m_charges >= 75:
        factors.append(f"High monthly billing commitment (${m_charges:.2f}/mo)")

    if not factors:
        if prob > 0.5:
            factors.append("Combined multi-factor friction across service and billing configuration")
        else:
            factors.append("Healthy tenure, automated billing, and balanced service tier")

    return factors

class ChurnPredictor:
    def __init__(self, model_dir: str):
        self.model_dir = model_dir
        self.model = None
        self.preprocessor = None
        self.feature_columns = None
        self.load_artifacts()

    def load_artifacts(self):
        model_path = os.path.join(self.model_dir, "churn_model.pkl")
        prep_path = os.path.join(self.model_dir, "preprocessor.pkl")
        feat_path = os.path.join(self.model_dir, "feature_columns.pkl")

        if os.path.exists(model_path) and os.path.exists(prep_path):
            self.model = joblib.load(model_path)
            self.preprocessor = joblib.load(prep_path)
            if os.path.exists(feat_path):
                self.feature_columns = joblib.load(feat_path)

    def is_ready(self) -> bool:
        return self.model is not None and self.preprocessor is not None

    def predict_single(self, customer_data: dict, thresholds: dict = None) -> dict:
        if not self.is_ready():
            raise RuntimeError("Model artifacts not loaded. Please train model first.")

        df_input = pd.DataFrame([customer_data])
        X_trans = self.preprocessor.transform(df_input)
        
        prob = float(self.model.predict_proba(X_trans)[0][1])
        prediction_label = "Likely to Churn" if prob >= 0.5 else "Likely to Retain"
        risk_level, recommendation = classify_risk(prob, thresholds)
        factors = generate_risk_factors(customer_data, prob)

        return {
            "customer_id": customer_data.get("customer_id", "NEW-CUS"),
            "prediction": prediction_label,
            "churn_probability": round(prob, 4),
            "churn_percentage": round(prob * 100, 1),
            "risk_level": risk_level,
            "recommendation": recommendation,
            "risk_factors": factors
        }

    def predict_batch(self, customers: list[dict], thresholds: dict = None) -> list[dict]:
        if not self.is_ready():
            raise RuntimeError("Model artifacts not loaded. Please train model first.")
        
        results = []
        for cust in customers:
            results.append(self.predict_single(cust, thresholds))
        return results
