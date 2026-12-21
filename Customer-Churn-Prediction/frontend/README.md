# Customer Churn Prediction Platform - Frontend

Modern, high-performance React + Tailwind CSS dashboard and SaaS landing page for Customer Churn Prediction.

## Key Features

- **No Authentication Blockers**: Directly opens into the interactive SaaS platform.
- **Executive Landing Page**: Features live telemetry flow, hero metrics, benefits, architecture explanation, and interactive CTAs.
- **Enterprise Admin Dashboard**:
  - Live KPI cards calculated from the 7,043 subscriber database (Total, Churned, Active, High-Risk, Churn Rate, Revenue at Risk)
  - Interactive Recharts data visualizations:
    - Churn Distribution Donut
    - Tenure Cohort Churn Line Chart
    - Contract Type Breakdown Bar Chart
    - Four-Tier Risk Distribution
    - Customer Segments (Internet & Payment methods)
- **Customer Directory**:
  - Full search, risk tier filtering, contract filtering, sorting, pagination, and CSV export.
  - Interactive slide-out customer profile drawer with individual churn risk breakdown.
- **Real-Time Prediction Engine**:
  - 19-parameter prediction input form with pre-configured customer presets (High Risk, Loyal, Mid-Tier).
  - Instant inference via Flask REST API with animated results, churn probability gauge, risk factors, and recommended retention actions.
- **Model Evaluation & Performance**:
  - Visual ROC Curve (0.8723 AUC), Confusion Matrix, and model benchmark comparison.

## Running Frontend

```bash
cd frontend
npm install
npm run dev
```
