"""
Prediction inference module for Customer Churn Prediction.
Loads saved artifacts, runs inference, and generates risk level + retention actions.
"""

import os
import joblib
import pandas as pd
import numpy as np
from ..utils.logger import logger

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

    contract = str(data.get("contract", "")).strip().lower()
    if "month" in contract:
        factors.append("Month-to-month contract provides low friction to switch providers")

    try:
        tenure = float(data.get("tenure", 12))
    except (TypeError, ValueError):
        tenure = 12.0
    if tenure <= 6:
        factors.append(f"Early customer lifecycle stage ({int(tenure)} months tenure)")

    payment = str(data.get("payment_method", "")).strip().lower()
    if "electronic check" in payment:
        factors.append("Payment via Electronic Check correlates with elevated delinquency and churn")

    internet = str(data.get("internet_service", "")).strip().lower()
    tech_supp = str(data.get("tech_support", "")).strip().lower()
    # Exact match 'no' so 'no internet service' is not falsely flagged
    if "fiber" in internet and tech_supp == "no":
        factors.append("High-bandwidth Fiber connection without dedicated technical support")

    sec = str(data.get("online_security", "")).strip().lower()
    if internet != "no" and sec == "no":
        factors.append("Lack of online security add-on increases vulnerability and dissatisfaction risk")

    try:
        m_charges = float(data.get("monthly_charges", 50))
    except (TypeError, ValueError):
        m_charges = 50.0
    if m_charges >= 75:
        factors.append(f"High monthly billing commitment (${m_charges:.2f}/mo)")

    if not factors:
        if prob >= 0.5:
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
        self.positive_class_idx = 1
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

            # Resolve positive class index explicitly from model.classes_
            if hasattr(self.model, "classes_"):
                classes = list(self.model.classes_)
                if 1 in classes:
                    self.positive_class_idx = classes.index(1)
                elif "Yes" in classes:
                    self.positive_class_idx = classes.index("Yes")
                else:
                    self.positive_class_idx = len(classes) - 1

            logger.info(
                f"Loaded ML artifacts from {self.model_dir} "
                f"(model={type(self.model).__name__}, "
                f"features={len(self.preprocessor.feature_columns)}, "
                f"positive_class_idx={self.positive_class_idx})"
            )

    def is_ready(self) -> bool:
        return self.model is not None and self.preprocessor is not None

    def _predict_df(self, df_input: pd.DataFrame) -> np.ndarray:
        X_trans = self.preprocessor.transform(df_input)
        return self.model.predict_proba(X_trans)[:, self.positive_class_idx]

    def predict_single(self, customer_data: dict, thresholds: dict = None) -> dict:
        if not self.is_ready():
            raise RuntimeError("Model artifacts not loaded. Please train model first.")

        # Copy input dict so no caller object is mutated or cached
        record = dict(customer_data)
        df_input = pd.DataFrame([record])
        prob = float(self._predict_df(df_input)[0])
        prob = max(0.0, min(1.0, prob))

        prediction_label = "Likely to Churn" if prob >= 0.5 else "Likely to Retain"
        risk_level, recommendation = classify_risk(prob, thresholds)
        factors = generate_risk_factors(record, prob)

        logger.info(
            f"Prediction computed | customer_id={record.get('customer_id', 'NEW-CUS')} "
            f"contract={record.get('contract')} tenure={record.get('tenure')} "
            f"monthly_charges={record.get('monthly_charges')} "
            f"payment={record.get('payment_method')} internet={record.get('internet_service')} "
            f"-> prob={prob:.4f} risk={risk_level} label='{prediction_label}'"
        )

        return {
            "customer_id": record.get("customer_id", "NEW-CUS"),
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
        if not customers:
            return []

        results = []
        for cust in customers:
            results.append(self.predict_single(cust, thresholds))
        return results
