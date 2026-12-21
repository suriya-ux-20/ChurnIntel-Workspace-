# Customer Churn Prediction Platform - Backend

Production-ready Flask REST API and Machine Learning service for Customer Churn Prediction, Risk Analysis, and Business Analytics.

## Architecture

- **Web Framework**: Flask 3.x with Flask-CORS
- **Machine Learning**: Scikit-Learn (Logistic Regression, Random Forest, Gradient Boosting)
- **Data Preprocessing**: Pandas, NumPy, StandardScaler, One-Hot Encoding
- **Validation**: Marshmallow schemas
- **Database**: SQLite3 with seeded 7,043 customer records and prediction history
- **Testing**: PyTest test suite

## Project Structure

```
backend/
├── app/
│   ├── __init__.py          # Application Factory
│   ├── config.py            # Environment configuration
│   ├── extensions.py        # Flask extensions (CORS)
│   ├── routes/              # Modular blueprints
│   │   ├── health_routes.py
│   │   ├── customer_routes.py
│   │   ├── prediction_routes.py
│   │   ├── analytics_routes.py
│   │   └── admin_routes.py
│   ├── services/            # Business & domain services
│   │   ├── model_service.py
│   │   ├── customer_service.py
│   │   ├── analytics_service.py
│   │   └── prediction_service.py
│   ├── models/              # SQLite database layer
│   │   └── customer.py
│   ├── ml/                  # Machine learning pipeline
│   │   ├── preprocess.py
│   │   ├── feature_engineering.py
│   │   ├── train_model.py
│   │   ├── evaluate_model.py
│   │   └── predict.py
│   └── utils/               # Helpers, validators, logging
│       ├── validators.py
│       ├── logger.py
│       └── helpers.py
├── data/
│   ├── raw/                 # customer_churn.csv (7,043 records)
│   └── processed/           # cleaned & engineered datasets
├── models/                  # Serialized .pkl artifacts and model_metrics.json
├── scripts/                 # Training and dataset generation scripts
├── tests/                   # PyTest integration tests
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
└── run.py                   # Server entry point
```

## Quick Start (Linux / macOS)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python scripts/train.py
python run.py
```

## Quick Start (Windows PowerShell / Command Prompt)

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python scripts\train.py
python run.py
```

## Running Tests

```bash
pytest tests/
```

## REST API Endpoints

- `GET  /api/health` - Health check & system operational status
- `GET  /api/dashboard/stats` - Key enterprise KPIs (total, churned, active, high-risk, revenue at risk)
- `GET  /api/customers` - Paginated customer directory with search, filter, and sorting
- `GET  /api/customers/<customer_id>` - Specific customer profile
- `GET  /api/customers/high-risk` - Top flight risk customers
- `GET  /api/analytics/churn` - Churn breakdown and tenure cohort trends
- `GET  /api/analytics/risk-distribution` - Risk tier distribution (Low, Medium, High, Critical)
- `GET  /api/analytics/contracts` - Churn by contract type
- `GET  /api/analytics/segments` - Churn by internet service & payment method
- `GET  /api/model/metrics` - Model evaluation (Accuracy, Precision, Recall, F1, ROC-AUC, Confusion Matrix, ROC Curve)
- `POST /api/predict` - Real-time customer churn prediction & retention recommendation
- `POST /api/predict/batch` - Batch customer churn prediction
- `GET  /api/predictions` - Prediction history log
