"""
Customer data service for database queries, search, pagination, and customer profiles.
"""

from ..models.customer import get_db_connection


class CustomerService:
    def __init__(self, db_path: str):
        self.db_path = db_path

    def get_customers(
        self,
        page=1,
        per_page=20,
        search="",
        risk_filter="",
        contract_filter="",
        churn_status="",
        sort_by="customer_id",
        sort_dir="asc"
    ):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        page = max(1, int(page))
        per_page = min(100, max(1, int(per_page)))

        query = "SELECT * FROM customers WHERE 1=1"
        params = []

        if search:
            query += " AND (customer_id LIKE ? OR payment_method LIKE ? OR internet_service LIKE ? OR contract LIKE ?)"
            s_param = f"%{search}%"
            params.extend([s_param, s_param, s_param, s_param])

        if risk_filter and risk_filter.lower() != "all":
            query += " AND LOWER(risk_level) = LOWER(?)"
            params.append(risk_filter)

        if contract_filter and contract_filter.lower() != "all":
            query += " AND LOWER(contract) = LOWER(?)"
            params.append(contract_filter)

        if churn_status and churn_status.lower() != "all":
            normalized = churn_status.strip().lower()
            if normalized in ("churn", "likely to churn", "yes"):
                query += " AND (LOWER(prediction) LIKE '%churn%' OR churn_probability >= 0.5)"
            elif normalized in ("stay", "retain", "likely to stay", "likely to retain", "no"):
                query += " AND (LOWER(prediction) NOT LIKE '%churn%' AND churn_probability < 0.5)"

        # Count total
        count_query = query.replace("SELECT *", "SELECT COUNT(*) as total", 1)
        cur.execute(count_query, params)
        total = cur.fetchone()["total"]

        # Validate sorting
        valid_sort_cols = {
            "customer_id": "customer_id",
            "tenure": "tenure",
            "monthly_charges": "monthly_charges",
            "total_charges": "total_charges",
            "churn_probability": "churn_probability",
            "risk_level": "risk_level",
            "contract": "contract"
        }
        order_col = valid_sort_cols.get(sort_by, "customer_id")
        direction = "DESC" if str(sort_dir).lower() == "desc" else "ASC"

        offset = (page - 1) * per_page
        query += f" ORDER BY {order_col} {direction} LIMIT ? OFFSET ?"
        params.extend([per_page, offset])

        cur.execute(query, params)
        rows = [dict(row) for row in cur.fetchall()]
        conn.close()

        total_pages = (total + per_page - 1) // per_page if total > 0 else 1

        return {
            "customers": rows,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": total,
                "total_pages": total_pages
            }
        }

    def get_customer_by_id(self, customer_id: str):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()
        cur.execute("SELECT * FROM customers WHERE customer_id = ?", (customer_id,))
        row = cur.fetchone()
        conn.close()
        return dict(row) if row else None

    def get_high_risk_customers(self, limit=10):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()
        cur.execute("""
            SELECT * FROM customers
            WHERE LOWER(risk_level) IN ('high', 'critical')
            ORDER BY churn_probability DESC, monthly_charges DESC
            LIMIT ?
        """, (limit,))
        rows = [dict(row) for row in cur.fetchall()]
        conn.close()
        return rows
