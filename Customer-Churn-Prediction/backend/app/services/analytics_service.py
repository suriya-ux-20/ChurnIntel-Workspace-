"""
Analytics service for computing real-time business and churn metrics from SQLite database.
"""

from ..models.customer import get_db_connection


class AnalyticsService:
    def __init__(self, db_path: str):
        self.db_path = db_path

    def get_dashboard_stats(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        # Total customers
        cur.execute("SELECT COUNT(*) as total FROM customers;")
        total_customers = cur.fetchone()["total"]

        # Churned vs Active (historical label in dataset)
        cur.execute("SELECT COUNT(*) as churned FROM customers WHERE LOWER(churn) = 'yes';")
        churned_customers = cur.fetchone()["churned"]
        active_customers = total_customers - churned_customers

        # Model-predicted churn vs stay counts
        cur.execute("""
            SELECT COUNT(*) as pred_churn
            FROM customers
            WHERE LOWER(prediction) LIKE '%churn%' OR churn_probability >= 0.5;
        """)
        predicted_churn_customers = cur.fetchone()["pred_churn"]
        predicted_stay_customers = total_customers - predicted_churn_customers

        # High & Critical risk customers (at risk)
        cur.execute("""
            SELECT
                COUNT(*) as high_risk,
                COALESCE(SUM(monthly_charges), 0) as m_risk,
                COALESCE(SUM(total_charges), 0) as tot_risk
            FROM customers
            WHERE LOWER(risk_level) IN ('high', 'critical');
        """)
        hr_row = cur.fetchone()
        high_risk_customers = hr_row["high_risk"]
        monthly_revenue_at_risk = round(hr_row["m_risk"], 2)
        annual_revenue_at_risk = round(monthly_revenue_at_risk * 12, 2)

        # Portfolio averages & total MRR
        cur.execute("""
            SELECT
                COALESCE(AVG(monthly_charges), 0) as avg_monthly,
                COALESCE(AVG(tenure), 0) as avg_tenure,
                COALESCE(SUM(monthly_charges), 0) as total_mrr
            FROM customers;
        """)
        avg_row = cur.fetchone()
        avg_monthly_charges = round(avg_row["avg_monthly"], 2)
        avg_tenure = round(avg_row["avg_tenure"], 1)
        total_mrr = round(avg_row["total_mrr"], 2)

        # Logged predictions count
        cur.execute("SELECT COUNT(*) as pred_count FROM predictions;")
        total_predictions_logged = cur.fetchone()["pred_count"]

        churn_rate = round((churned_customers / total_customers * 100), 2) if total_customers > 0 else 0.0
        retention_rate = round(100.0 - churn_rate, 2) if total_customers > 0 else 0.0
        predicted_churn_rate = round((predicted_churn_customers / total_customers * 100), 2) if total_customers > 0 else 0.0
        high_risk_rate = round((high_risk_customers / total_customers * 100), 2) if total_customers > 0 else 0.0
        mrr_at_risk_pct = round((monthly_revenue_at_risk / total_mrr * 100), 1) if total_mrr > 0 else 0.0

        conn.close()

        return {
            "total_customers": {
                "value": total_customers,
                "formatted": f"{total_customers:,}",
                "subtitle": f"Total MRR: ${total_mrr:,.0f}",
                "label": "Total Customers"
            },
            "churned_customers": {
                "value": churned_customers,
                "formatted": f"{churned_customers:,}",
                "subtitle": f"{churn_rate}% of total base",
                "label": "Historical Churned"
            },
            "predicted_churn_customers": {
                "value": predicted_churn_customers,
                "formatted": f"{predicted_churn_customers:,}",
                "rate": f"{predicted_churn_rate}%",
                "subtitle": f"{predicted_churn_rate}% flagged >= 50% prob.",
                "label": "Predicted Churn Customers"
            },
            "active_customers": {
                "value": active_customers,
                "formatted": f"{active_customers:,}",
                "predicted_stay": predicted_stay_customers,
                "subtitle": f"{retention_rate}% retained base",
                "label": "Active Customers"
            },
            "retention_rate": {
                "value": retention_rate,
                "formatted": f"{retention_rate}%",
                "subtitle": f"{active_customers:,} retained accounts",
                "label": "Customer Retention Rate"
            },
            "high_risk_customers": {
                "value": high_risk_customers,
                "formatted": f"{high_risk_customers:,}",
                "rate": f"{high_risk_rate}%",
                "subtitle": f"{high_risk_rate}% High or Critical tier",
                "label": "Customers at Risk"
            },
            "churn_rate": {
                "value": churn_rate,
                "formatted": f"{churn_rate}%",
                "subtitle": f"{churned_customers:,} churned accounts",
                "label": "Churn Rate"
            },
            "revenue_at_risk": {
                "value": monthly_revenue_at_risk,
                "formatted": f"${monthly_revenue_at_risk:,.2f}/mo",
                "annual_formatted": f"${annual_revenue_at_risk:,.2f}/yr",
                "share_pct": mrr_at_risk_pct,
                "subtitle": f"{mrr_at_risk_pct}% of total MRR",
                "label": "Monthly Revenue at Risk"
            },
            "portfolio": {
                "avg_monthly_charges": avg_monthly_charges,
                "avg_tenure_months": avg_tenure,
                "total_mrr": total_mrr,
                "total_predictions_logged": total_predictions_logged
            }
        }

    def get_churn_analytics(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        # Distribution
        cur.execute("SELECT churn, COUNT(*) as count FROM customers GROUP BY churn;")
        dist_rows = cur.fetchall()
        distribution = [
            {
                "name": "Churned" if str(row["churn"]).lower() == "yes" else "Retained",
                "count": row["count"],
                "color": "#DC2626" if str(row["churn"]).lower() == "yes" else "#10B981"
            }
            for row in dist_rows
        ]

        # Tenure Cohort Trend
        cur.execute("""
            SELECT
                CASE
                    WHEN tenure <= 12 THEN '0-12m'
                    WHEN tenure <= 24 THEN '13-24m'
                    WHEN tenure <= 36 THEN '25-36m'
                    WHEN tenure <= 48 THEN '37-48m'
                    WHEN tenure <= 60 THEN '49-60m'
                    ELSE '61-72m'
                END as cohort,
                COUNT(*) as total,
                SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned,
                ROUND(AVG(monthly_charges), 2) as avg_charges,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob
            FROM customers
            GROUP BY cohort
            ORDER BY MIN(tenure) ASC;
        """)
        cohort_rows = cur.fetchall()
        monthly_trend = [
            {
                "tenure_cohort": row["cohort"],
                "total": row["total"],
                "churned": row["churned"],
                "active": row["total"] - row["churned"],
                "churn_rate": round((row["churned"] / row["total"] * 100), 1) if row["total"] > 0 else 0,
                "avg_monthly_charges": row["avg_charges"],
                "avg_probability": row["avg_prob"]
            }
            for row in cohort_rows
        ]

        conn.close()
        return {
            "distribution": distribution,
            "tenure_trends": monthly_trend
        }

    def get_risk_distribution(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        cur.execute("""
            SELECT
                risk_level,
                COUNT(*) as count,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(SUM(monthly_charges), 2) as revenue
            FROM customers
            GROUP BY risk_level;
        """)
        rows = cur.fetchall()
        conn.close()

        order_map = {"Low": 1, "Medium": 2, "High": 3, "Critical": 4}
        color_map = {
            "Low": "#10B981",       # Green
            "Medium": "#F59E0B",    # Amber/Orange
            "High": "#F97316",      # Orange
            "Critical": "#DC2626"   # Red
        }

        result = []
        for r in rows:
            lvl = r["risk_level"] or "Low"
            result.append({
                "risk_level": lvl,
                "count": r["count"],
                "avg_probability": r["avg_prob"],
                "monthly_revenue": r["revenue"],
                "color": color_map.get(lvl, "#64748B"),
                "sort_order": order_map.get(lvl, 9)
            })

        result.sort(key=lambda x: x["sort_order"])
        return result

    def get_contract_analytics(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        cur.execute("""
            SELECT
                contract,
                COUNT(*) as total,
                SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned,
                SUM(CASE WHEN LOWER(risk_level) IN ('high', 'critical') THEN 1 ELSE 0 END) as high_risk,
                ROUND(AVG(monthly_charges), 2) as avg_monthly,
                ROUND(SUM(CASE WHEN LOWER(risk_level) IN ('high', 'critical') THEN monthly_charges ELSE 0 END), 2) as risk_mrr
            FROM customers
            GROUP BY contract
            ORDER BY churned DESC;
        """)
        rows = cur.fetchall()
        conn.close()

        return [
            {
                "contract": row["contract"],
                "total": row["total"],
                "churned": row["churned"],
                "active": row["total"] - row["churned"],
                "churn_rate": round((row["churned"] / row["total"] * 100), 1) if row["total"] > 0 else 0,
                "high_risk_count": row["high_risk"],
                "avg_monthly": row["avg_monthly"],
                "risk_mrr": row["risk_mrr"]
            }
            for row in rows
        ]

    def get_segment_analytics(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        # Internet Service
        cur.execute("""
            SELECT
                internet_service,
                COUNT(*) as total,
                SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(AVG(monthly_charges), 2) as avg_monthly
            FROM customers
            GROUP BY internet_service;
        """)
        internet_rows = cur.fetchall()

        # Payment Methods
        cur.execute("""
            SELECT
                payment_method,
                COUNT(*) as total,
                SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(AVG(monthly_charges), 2) as avg_monthly
            FROM customers
            GROUP BY payment_method
            ORDER BY (SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*)) DESC;
        """)
        payment_rows = cur.fetchall()

        conn.close()

        return {
            "by_internet_service": [
                {
                    "segment": row["internet_service"],
                    "total": row["total"],
                    "churned": row["churned"],
                    "churn_rate": round((row["churned"] / row["total"] * 100), 1) if row["total"] > 0 else 0,
                    "avg_probability": row["avg_prob"],
                    "avg_monthly": row["avg_monthly"]
                }
                for row in internet_rows
            ],
            "by_payment_method": [
                {
                    "segment": row["payment_method"],
                    "total": row["total"],
                    "churned": row["churned"],
                    "churn_rate": round((row["churned"] / row["total"] * 100), 1) if row["total"] > 0 else 0,
                    "avg_probability": row["avg_prob"],
                    "avg_monthly": row["avg_monthly"]
                }
                for row in payment_rows
            ]
        }

    def get_demographics_analytics(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        def group_stats(col_expr, label_map=None):
            cur.execute(f"""
                SELECT
                    {col_expr} as grp,
                    COUNT(*) as total,
                    SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned,
                    ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                    ROUND(AVG(monthly_charges), 2) as avg_monthly
                FROM customers
                GROUP BY grp
                ORDER BY grp;
            """)
            out = []
            for row in cur.fetchall():
                raw = row["grp"]
                label = label_map.get(raw, str(raw)) if label_map else str(raw)
                out.append({
                    "segment": label,
                    "total": row["total"],
                    "churned": row["churned"],
                    "retained": row["total"] - row["churned"],
                    "churn_rate": round((row["churned"] / row["total"] * 100), 1) if row["total"] > 0 else 0,
                    "avg_probability": row["avg_prob"],
                    "avg_monthly": row["avg_monthly"]
                })
            return out

        data = {
            "by_gender": group_stats("gender"),
            "by_senior_citizen": group_stats("senior_citizen", {0: "Non-Senior", 1: "Senior Citizen"}),
            "by_partner": group_stats("partner", {"Yes": "Has Partner", "No": "No Partner"}),
            "by_dependents": group_stats("dependents", {"Yes": "Has Dependents", "No": "No Dependents"}),
        }
        conn.close()
        return data

    def get_charges_analytics(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        cur.execute("""
            SELECT
                CASE
                    WHEN monthly_charges < 35 THEN '$0–35'
                    WHEN monthly_charges < 55 THEN '$35–55'
                    WHEN monthly_charges < 75 THEN '$55–75'
                    WHEN monthly_charges < 95 THEN '$75–95'
                    ELSE '$95+'
                END as band,
                COUNT(*) as total,
                SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(AVG(tenure), 1) as avg_tenure
            FROM customers
            GROUP BY band
            ORDER BY MIN(monthly_charges) ASC;
        """)
        bands = [
            {
                "band": row["band"],
                "total": row["total"],
                "churned": row["churned"],
                "retained": row["total"] - row["churned"],
                "churn_rate": round((row["churned"] / row["total"] * 100), 1) if row["total"] > 0 else 0,
                "avg_probability": row["avg_prob"],
                "avg_tenure": row["avg_tenure"]
            }
            for row in cur.fetchall()
        ]

        cur.execute("""
            SELECT
                CASE WHEN LOWER(churn) = 'yes' THEN 'Churned' ELSE 'Retained' END as status,
                COUNT(*) as count,
                ROUND(AVG(monthly_charges), 2) as avg_monthly,
                ROUND(AVG(total_charges), 2) as avg_total,
                ROUND(AVG(tenure), 1) as avg_tenure,
                ROUND(MIN(monthly_charges), 2) as min_monthly,
                ROUND(MAX(monthly_charges), 2) as max_monthly
            FROM customers
            GROUP BY status;
        """)
        comparison = [dict(row) for row in cur.fetchall()]
        conn.close()
        return {
            "bands": bands,
            "by_status": comparison
        }

    def get_services_analytics(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        service_cols = [
            ("online_security", "Online Security"),
            ("online_backup", "Online Backup"),
            ("device_protection", "Device Protection"),
            ("tech_support", "Tech Support"),
            ("streaming_tv", "Streaming TV"),
            ("streaming_movies", "Streaming Movies"),
            ("phone_service", "Phone Service"),
            ("multiple_lines", "Multiple Lines"),
            ("paperless_billing", "Paperless Billing"),
        ]

        addon_comparison = []
        for col, label in service_cols:
            cur.execute(f"""
                SELECT
                    {col} as val,
                    COUNT(*) as total,
                    SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1 ELSE 0 END) as churned
                FROM customers
                GROUP BY {col};
            """)
            rows = {str(r["val"]): r for r in cur.fetchall()}
            yes_row = rows.get("Yes")
            no_row = rows.get("No")
            yes_rate = round((yes_row["churned"] / yes_row["total"] * 100), 1) if yes_row and yes_row["total"] > 0 else 0
            no_rate = round((no_row["churned"] / no_row["total"] * 100), 1) if no_row and no_row["total"] > 0 else 0
            yes_count = yes_row["total"] if yes_row else 0
            no_count = no_row["total"] if no_row else 0

            addon_comparison.append({
                "service": label,
                "key": col,
                "with_service_churn_rate": yes_rate,
                "without_service_churn_rate": no_rate,
                "with_service_count": yes_count,
                "without_service_count": no_count,
                "impact_delta": round(yes_rate - no_rate, 1)
            })

        conn.close()
        return {"services": addon_comparison}

    def get_retention_insights(self):
        conn = get_db_connection(self.db_path)
        cur = conn.cursor()

        # Total high-risk & critical summary
        cur.execute("""
            SELECT
                COUNT(*) as total_high_risk,
                COALESCE(SUM(monthly_charges), 0) as mrr_at_risk,
                COALESCE(AVG(churn_probability), 0) as avg_prob
            FROM customers
            WHERE LOWER(risk_level) IN ('high', 'critical');
        """)
        summary_row = cur.fetchone()

        # Segment 1: Month-to-month contract upgrade candidates (High/Critical)
        cur.execute("""
            SELECT
                COUNT(*) as count,
                COALESCE(SUM(monthly_charges), 0) as mrr,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*) * 100, 1) as churn_rate
            FROM customers
            WHERE contract = 'Month-to-month' AND LOWER(risk_level) IN ('high', 'critical');
        """)
        mtm_hr = dict(cur.fetchone())

        # Segment 2: Fiber optic without Tech Support
        cur.execute("""
            SELECT
                COUNT(*) as count,
                COALESCE(SUM(monthly_charges), 0) as mrr,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*) * 100, 1) as churn_rate
            FROM customers
            WHERE internet_service = 'Fiber optic' AND tech_support = 'No';
        """)
        fiber_no_support = dict(cur.fetchone())

        # Segment 3: Electronic check payers without auto-pay
        cur.execute("""
            SELECT
                COUNT(*) as count,
                COALESCE(SUM(monthly_charges), 0) as mrr,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*) * 100, 1) as churn_rate
            FROM customers
            WHERE payment_method = 'Electronic check';
        """)
        echeck = dict(cur.fetchone())

        # Segment 4: Early lifecycle (tenure <= 6 months)
        cur.execute("""
            SELECT
                COUNT(*) as count,
                COALESCE(SUM(monthly_charges), 0) as mrr,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*) * 100, 1) as churn_rate
            FROM customers
            WHERE tenure <= 6;
        """)
        early_lifecycle = dict(cur.fetchone())

        # Segment 5: High monthly charges without Online Security
        cur.execute("""
            SELECT
                COUNT(*) as count,
                COALESCE(SUM(monthly_charges), 0) as mrr,
                ROUND(AVG(churn_probability) * 100, 1) as avg_prob,
                ROUND(SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*) * 100, 1) as churn_rate
            FROM customers
            WHERE monthly_charges >= 70 AND online_security = 'No';
        """)
        high_charge_no_sec = dict(cur.fetchone())

        # Top immediate attention customers (highest churn probability + highest monthly value)
        cur.execute("""
            SELECT *
            FROM customers
            WHERE LOWER(risk_level) IN ('high', 'critical')
            ORDER BY churn_probability DESC, monthly_charges DESC
            LIMIT 15;
        """)
        immediate_customers = [dict(r) for r in cur.fetchall()]

        # Contract upgrade comparison stats (real rates)
        cur.execute("""
            SELECT
                contract,
                COUNT(*) as total,
                ROUND(SUM(CASE WHEN LOWER(churn) = 'yes' THEN 1.0 ELSE 0.0 END) / COUNT(*) * 100, 1) as churn_rate,
                ROUND(AVG(monthly_charges), 2) as avg_monthly
            FROM customers
            GROUP BY contract;
        """)
        contract_map = {r["contract"]: dict(r) for r in cur.fetchall()}

        # Total Month-to-month customers
        cur.execute("""
            SELECT COUNT(*) as cnt, COALESCE(SUM(monthly_charges), 0) as mrr
            FROM customers
            WHERE contract = 'Month-to-month';
        """)
        mtm_all = dict(cur.fetchone())

        conn.close()

        segments = [
            {
                "id": "mtm-high-risk",
                "title": "Month-to-Month High-Risk Accounts",
                "priority": "Critical",
                "customer_count": mtm_hr["count"] or 0,
                "monthly_revenue": round(mtm_hr["mrr"] or 0, 2),
                "avg_probability": mtm_hr["avg_prob"] or 0,
                "churn_rate": mtm_hr["churn_rate"] or 0,
                "strategy": "Offer annual or two-year contract upgrade incentives (e.g., 10–15% loyalty discount or waived setup fee) to reduce switching friction.",
                "category": "Contract Upgrade",
            },
            {
                "id": "fiber-no-support",
                "title": "Fiber Optic Without Tech Support",
                "priority": "High",
                "customer_count": fiber_no_support["count"] or 0,
                "monthly_revenue": round(fiber_no_support["mrr"] or 0, 2),
                "avg_probability": fiber_no_support["avg_prob"] or 0,
                "churn_rate": fiber_no_support["churn_rate"] or 0,
                "strategy": "Bundle complimentary 3-month Tech Support trial with proactive onboarding checks to resolve bandwidth and service quality issues.",
                "category": "Service Bundling",
            },
            {
                "id": "electronic-check",
                "title": "Electronic Check Payers",
                "priority": "High",
                "customer_count": echeck["count"] or 0,
                "monthly_revenue": round(echeck["mrr"] or 0, 2),
                "avg_probability": echeck["avg_prob"] or 0,
                "churn_rate": echeck["churn_rate"] or 0,
                "strategy": "Incentivize migration to automatic bank transfer or credit card billing with a small monthly auto-pay credit to reduce payment friction.",
                "category": "Billing Optimization",
            },
            {
                "id": "early-lifecycle",
                "title": "New Customers (0–6 Months Tenure)",
                "priority": "High",
                "customer_count": early_lifecycle["count"] or 0,
                "monthly_revenue": round(early_lifecycle["mrr"] or 0, 2),
                "avg_probability": early_lifecycle["avg_prob"] or 0,
                "churn_rate": early_lifecycle["churn_rate"] or 0,
                "strategy": "Trigger automated 30/60/90-day onboarding check-ins, welcome usage guides, and rapid-response support escalation.",
                "category": "Onboarding & Engagement",
            },
            {
                "id": "high-charge-no-security",
                "title": "High-Spend Accounts Without Online Security",
                "priority": "Medium",
                "customer_count": high_charge_no_sec["count"] or 0,
                "monthly_revenue": round(high_charge_no_sec["mrr"] or 0, 2),
                "avg_probability": high_charge_no_sec["avg_prob"] or 0,
                "churn_rate": high_charge_no_sec["churn_rate"] or 0,
                "strategy": "Offer value-added Online Security & Device Protection bundles at no extra cost for premium accounts to raise perceived plan value.",
                "category": "Value Reinforcement",
            },
        ]

        return {
            "summary": {
                "immediate_attention_count": summary_row["total_high_risk"] or 0,
                "mrr_at_risk": round(summary_row["mrr_at_risk"] or 0, 2),
                "annual_revenue_at_risk": round((summary_row["mrr_at_risk"] or 0) * 12, 2),
                "avg_high_risk_probability": round((summary_row["avg_prob"] or 0) * 100, 1),
                "contract_upgrade_candidates": mtm_hr["count"] or 0,
                "total_mtm_customers": mtm_all["cnt"] or 0,
                "fiber_no_support_count": fiber_no_support["count"] or 0,
            },
            "segments": segments,
            "contract_comparison": list(contract_map.values()),
            "immediate_attention_customers": immediate_customers,
        }
