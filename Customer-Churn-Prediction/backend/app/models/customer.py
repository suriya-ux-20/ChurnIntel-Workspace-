"""
Database Models and SQLite Manager for Customer Churn Application.
Handles initialization, schema creation, customer seeding, and querying.
"""

import sqlite3
import os
import json
import pandas as pd
from datetime import datetime, timezone
from ..utils.logger import logger

def get_db_connection(db_path: str):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def init_db(db_path: str, raw_csv_path: str = None, model_service = None):
    """
    Initializes database tables and seeds real customer records if not present.
    """
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = get_db_connection(db_path)
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS customers (
        customer_id TEXT PRIMARY KEY,
        gender TEXT,
        senior_citizen INTEGER,
        partner TEXT,
        dependents TEXT,
        tenure INTEGER,
        phone_service TEXT,
        multiple_lines TEXT,
        internet_service TEXT,
        online_security TEXT,
        online_backup TEXT,
        device_protection TEXT,
        tech_support TEXT,
        streaming_tv TEXT,
        streaming_movies TEXT,
        contract TEXT,
        paperless_billing TEXT,
        payment_method TEXT,
        monthly_charges REAL,
        total_charges REAL,
        churn TEXT,
        churn_probability REAL,
        risk_level TEXT,
        prediction TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id TEXT,
        prediction TEXT,
        churn_probability REAL,
        risk_level TEXT,
        recommendation TEXT,
        input_data_json TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS model_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        model_name TEXT,
        accuracy REAL,
        precision REAL,
        recall REAL,
        f1_score REAL,
        roc_auc REAL,
        trained_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        metrics_json TEXT
    );
    """)

    conn.commit()

    # Check if customers need seeding
    cur.execute("SELECT COUNT(*) as cnt FROM customers;")
    count = cur.fetchone()["cnt"]

    if count == 0 and raw_csv_path and os.path.exists(raw_csv_path):
        logger.info(f"Seeding customer database from {raw_csv_path}...")
        df = pd.read_csv(raw_csv_path)

        # Vectorized probability prediction
        probs = []
        if model_service and model_service.is_ready():
            try:
                X_trans = model_service.predictor.preprocessor.transform(df)
                probs = model_service.predictor.model.predict_proba(X_trans)[:, 1].tolist()
            except Exception as e:
                logger.error(f"Vectorized prediction error: {e}")
                probs = [0.82 if str(c).lower() == "yes" else 0.18 for c in df["churn"]]
        else:
            probs = [0.82 if str(c).lower() == "yes" else 0.18 for c in df["churn"]]

        now_str = datetime.now(timezone.utc).isoformat()
        rows = []
        for i, (_, row) in enumerate(df.iterrows()):
            prob = float(probs[i])
            if prob < 0.30:
                risk = "Low"
            elif prob <= 0.60:
                risk = "Medium"
            elif prob <= 0.80:
                risk = "High"
            else:
                risk = "Critical"
            pred = "Likely to Churn" if prob >= 0.5 else "Likely to Retain"

            rows.append((
                str(row["customer_id"]),
                str(row["gender"]),
                int(row["senior_citizen"]),
                str(row["partner"]),
                str(row["dependents"]),
                int(row["tenure"]),
                str(row["phone_service"]),
                str(row["multiple_lines"]),
                str(row["internet_service"]),
                str(row["online_security"]),
                str(row["online_backup"]),
                str(row["device_protection"]),
                str(row["tech_support"]),
                str(row["streaming_tv"]),
                str(row["streaming_movies"]),
                str(row["contract"]),
                str(row["paperless_billing"]),
                str(row["payment_method"]),
                float(row["monthly_charges"]),
                float(row["total_charges"]),
                str(row["churn"]),
                round(prob, 4),
                risk,
                pred,
                now_str
            ))

        cur.executemany("""
        INSERT INTO customers (
            customer_id, gender, senior_citizen, partner, dependents, tenure,
            phone_service, multiple_lines, internet_service, online_security,
            online_backup, device_protection, tech_support, streaming_tv,
            streaming_movies, contract, paperless_billing, payment_method,
            monthly_charges, total_charges, churn, churn_probability,
            risk_level, prediction, created_at
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);
        """, rows)
        conn.commit()
        logger.info(f"Successfully seeded {len(rows)} customers into SQLite database.")

    conn.close()
