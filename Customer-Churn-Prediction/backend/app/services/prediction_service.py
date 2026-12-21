"""
Prediction service coordinating validation, ML inference, and persistence.
"""

import json
from ..models.customer import get_db_connection
from ..utils.validators import validate_prediction_input
from ..utils.logger import logger


class PredictionService:
    def __init__(self, db_path: str, model_service):
        self.db_path = db_path
        self.model_service = model_service

    def predict_and_save(self, data: dict, thresholds: dict = None) -> dict:
        validated_data, errors = validate_prediction_input(data)
        if errors:
            raise ValueError(errors)

        result = self.model_service.predict(validated_data, thresholds=thresholds)

        # Persist to predictions table
        try:
            conn = get_db_connection(self.db_path)
            cur = conn.cursor()
            cur.execute("""
                INSERT INTO predictions (
                    customer_id, prediction, churn_probability, risk_level, recommendation, input_data_json
                ) VALUES (?, ?, ?, ?, ?, ?)
            """, (
                result["customer_id"],
                result["prediction"],
                result["churn_probability"],
                result["risk_level"],
                result["recommendation"],
                json.dumps(validated_data)
            ))
            conn.commit()
            result["prediction_id"] = cur.lastrowid
            conn.close()
        except Exception as e:
            logger.error(f"Failed to record prediction in DB: {e}")

        return result

    def get_recent_predictions(
        self,
        limit=20,
        search="",
        risk_filter="",
        status_filter="",
        sort_by="id",
        sort_dir="desc"
    ):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        limit = min(500, max(1, int(limit)))
        query = """
            SELECT id, customer_id, prediction, churn_probability, risk_level, recommendation, created_at, input_data_json
            FROM predictions
            WHERE 1=1
        """
        count_query = "SELECT COUNT(*) as total FROM predictions WHERE 1=1"
        params = []

        if search:
            clause = " AND (customer_id LIKE ? OR recommendation LIKE ? OR prediction LIKE ?)"
            query += clause
            count_query += clause
            s_param = f"%{search}%"
            params.extend([s_param, s_param, s_param])

        if risk_filter and risk_filter.lower() != "all":
            clause = " AND LOWER(risk_level) = LOWER(?)"
            query += clause
            count_query += clause
            params.append(risk_filter)

        if status_filter and status_filter.lower() != "all":
            normalized = status_filter.strip().lower()
            if normalized in ("churn", "likely to churn"):
                clause = " AND LOWER(prediction) LIKE '%churn%'"
            else:
                clause = " AND LOWER(prediction) NOT LIKE '%churn%'"
            query += clause
            count_query += clause

        cur.execute(count_query, params)
        total = cur.fetchone()["total"]

        valid_sort = {
            "id": "id",
            "created_at": "created_at",
            "customer_id": "customer_id",
            "churn_probability": "churn_probability",
            "risk_level": "risk_level",
            "prediction": "prediction"
        }
        order_col = valid_sort.get(sort_by, "id")
        direction = "ASC" if str(sort_dir).lower() == "asc" else "DESC"

        query += f" ORDER BY {order_col} {direction} LIMIT ?"
        cur.execute(query, params + [limit])
        rows = [dict(row) for row in cur.fetchall()]
        conn.close()
        return rows, total
