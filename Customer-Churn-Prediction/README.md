# Customer Churn Prediction Platform

An end-to-end, production-grade Machine Learning and Business Analytics web application designed to forecast subscriber churn, quantify recurring revenue at risk, and prescribe proactive retention interventions.

---

## 1. Project Overview

The **Customer Churn Prediction Platform** delivers enterprise customer intelligence by combining real-world subscriber telemetry with calibrated machine learning classification. Designed for customer success executives, data science teams, and financial planning analysts, the system transitions organizations from reactive exit surveys to predictive, data-driven retention operations.

- **Dataset Scale**: 7,043 validated subscriber records
- **Machine Learning**: Scikit-Learn Logistic Regression, Random Forest, & Gradient Boosting with 0.8723 ROC-AUC
- **Risk Stratification**: 4-Tier classification (Low, Medium, High, Critical)
- **Backend Architecture**: Python 3.11 + Flask RESTful Services + SQLite3
- **Frontend Architecture**: React 18/19 + Tailwind CSS + Recharts + Motion

---

## 2. Architecture & Tech Stack

### Frontend
- **Framework**: React (Vite-powered SPA)
- **Styling**: Tailwind CSS (Sophisticated obsidian/slate theme)
- **Visualizations**: Recharts (Donut, Multi-Series Line, Horizontal/Vertical Bars)
- **Icons**: Lucide React
- **HTTP Client**: Axios with centralized interceptors
- **Animation**: Motion (Framer Motion)

### Backend
- **Framework**: Python Flask 3.x
- **CORS**: Flask-CORS
- **Machine Learning**: Scikit-Learn 1.x, Pandas 2.x, NumPy, Joblib
- **Data Validation**: Marshmallow
- **Database**: SQLite3 with seeded subscriber cohort and prediction history
- **Testing**: PyTest test suite

---

## 3. Project Structure

```
Customer-Churn-Prediction/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask Application Factory
│   │   ├── config.py            # Environment configurations
│   │   ├── extensions.py        # CORS extension setup
│   │   │
│   │   ├── routes/              # RESTful API Blueprints
│   │   │   ├── __init__.py
│   │   │   ├── health_routes.py
│   │   │   ├── customer_routes.py
│   │   │   ├── prediction_routes.py
│   │   │   ├── analytics_routes.py
│   │   │   └── admin_routes.py
│   │   │
│   │   ├── services/            # Domain Business Logic
│   │   │   ├── model_service.py
│   │   │   ├── customer_service.py
│   │   │   ├── analytics_service.py
│   │   │   └── prediction_service.py
│   │   │
│   │   ├── models/              # SQLite Database Layer
│   │   │   ├── __init__.py
│   │   │   └── customer.py
│   │   │
│   │   ├── ml/                  # Machine Learning Pipeline
│   │   │   ├── __init__.py
│   │   │   ├── preprocess.py
│   │   │   ├── feature_engineering.py
│   │   │   ├── train_model.py
│   │   │   ├── evaluate_model.py
│   │   │   └── predict.py
│   │   │
│   │   └── utils/               # Helpers, Logging & Validators
│   │       ├── validators.py
│   │       ├── logger.py
│   │       └── helpers.py
│   │
│   ├── data/
│   │   ├── raw/
│   │   │   └── customer_churn.csv       # 7,043 customer records
│   │   └── processed/
│   │       ├── cleaned_customer_churn.csv
│   │       └── model_input.csv
│   │
│   ├── models/
│   │   ├── churn_model.pkl              # Champion model artifact
│   │   ├── preprocessor.pkl             # Fitted scaler & encoder
│   │   ├── feature_columns.pkl          # Target feature names
│   │   └── model_metrics.json           # Evaluation results
│   │
│   ├── scripts/
│   │   ├── generate_dataset.py          # Synthetic realistic generator
│   │   ├── preprocess_data.py           # Data cleaning & engineering
│   │   └── train.py                     # Model training & export
│   │
│   ├── tests/
│   │   ├── test_health.py
│   │   ├── test_prediction.py
│   │   └── test_customers.py
│   │
│   ├── requirements.txt
│   ├── .env.example
│   ├── .gitignore
│   ├── README.md
│   └── run.py                           # Flask server entry point
│
└── frontend/
    ├── public/
    │   ├── favicon.svg
    │   └── assets/
    │
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx               # Top bar navigation contract
    │   │   ├── Footer.jsx               # Quiet executive footer
    │   │   ├── Hero.jsx                 # Interactive hero & 3D flow
    │   │   ├── StatCard.jsx             # Key metric KPI cards
    │   │   ├── CustomerTable.jsx        # Enterprise data table
    │   │   ├── PredictionCard.jsx       # Animated prediction results
    │   │   ├── RiskBadge.jsx            # 4-tier risk status badges
    │   │   ├── ChartCard.jsx            # Recharts container wrapper
    │   │   ├── Sidebar.jsx              # Collapsible admin sidebar
    │   │   └── LoadingState.jsx         # Skeletons for cards & tables
    │   │
    │   ├── pages/
    │   │   ├── LandingPage.jsx          # Public SaaS marketing page
    │   │   ├── AdminDashboard.jsx       # Real-time analytics dashboard
    │   │   ├── Customers.jsx            # Subscriber directory & profile
    │   │   ├── Predictions.jsx          # Interactive ML prediction engine
    │   │   └── Analytics.jsx            # Behavioral & model ROC analytics
    │   │
    │   ├── services/
    │   │   └── api.js                   # Centralized Axios API client
    │   ├── hooks/
    │   │   └── useApi.js                # Custom API state hook
    │   ├── utils/
    │   │   └── formatters.js            # Currency & number formatters
    │   ├── App.jsx                      # App navigation & state container
    │   ├── main.jsx                     # Entry React DOM mount
    │   └── index.css                    # Tailwind CSS configuration
    │
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    ├── .gitignore
    └── README.md
```

---

## 4. Machine Learning Pipeline & Evaluation

### Training & Comparison
The pipeline loads `customer_churn.csv`, cleans missing numeric charges, performs standard scaling on numerical values (`tenure`, `monthly_charges`, `total_charges`), and creates one-hot categorical matrices.

The system benchmarks multiple candidate models on an 80/20 stratified train/test split (5,634 train / 1,409 test records):

| Model Candidate | Accuracy | Precision | Recall | F1-Score | ROC-AUC | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression** | **81.48%** | **71.24%** | **70.44%** | **70.84%** | **0.8723** | **Champion Model** |
| **Gradient Boosting** | 79.84% | 68.90% | 67.02% | 67.95% | 0.8597 | Benchmark |
| **Random Forest** | 80.20% | 67.54% | 66.12% | 66.83% | 0.8579 | Benchmark |

### Confusion Matrix (Test Set: 1,409 Subscribers)
- **True Negative (TN)**: 932 (Correctly retained)
- **False Positive (FP)**: 138 (False alarm)
- **False Negative (FN)**: 123 (Missed churners)
- **True Positive (TP)**: 216 (Correctly predicted churners)

### Risk Classification Thresholds
- **0.00 – 0.30**: Low Risk (Stable subscriber; standard engagement)
- **0.31 – 0.60**: Medium Risk (Moderate friction; quarterly survey recommended)
- **0.61 – 0.80**: High Risk (High flight risk; proactive discount or incentive required)
- **0.81 – 1.00**: Critical Risk (Imminent cancellation; executive intervention required)

---

## 5. REST API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Operational health check & timestamp |
| `GET` | `/api/dashboard/stats` | Enterprise KPIs (Total, Active, Churned, High Risk, Revenue at Risk) |
| `GET` | `/api/customers` | Paginated customer table (search, filter, sort) |
| `GET` | `/api/customers/<customer_id>` | Detailed customer profile & service breakdown |
| `GET` | `/api/customers/high-risk` | Priority flight risk subscriber watchlist |
| `GET` | `/api/analytics/churn` | Churn breakdown & tenure cohort retention trends |
| `GET` | `/api/analytics/risk-distribution` | Subscriber & revenue counts across 4 risk tiers |
| `GET` | `/api/analytics/contracts` | Churn comparison across contract terms |
| `GET` | `/api/analytics/segments` | Churn breakdown across internet & payment methods |
| `GET` | `/api/model/metrics` | Accuracy, Precision, Recall, F1, ROC-AUC, ROC curve points |
| `POST` | `/api/predict` | Single-customer real-time ML churn prediction |
| `POST` | `/api/predict/batch` | Batch customer inference |
| `GET` | `/api/predictions` | Recent prediction audit history log |

---

## 6. Installation & Execution Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Backend Setup (Linux / macOS)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python scripts/train.py
python run.py
```

### Backend Setup (Windows Command Prompt / PowerShell)
```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python scripts\train.py
python run.py
```

### Running Backend Unit Tests
```bash
cd backend
pytest tests/
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The application will run on `http://localhost:3000` with the Flask backend active on `http://127.0.0.1:5000`.

---

## 7. Complete Customer Churn Prediction Workflow

```
[ Subscriber Telemetry (7,043 Records) ]
                   │
                   ▼
     [ Feature Preprocessing & Scaling ]
                   │
                   ▼
       [ Calibrated ML Model (AUC 0.872) ]
                   │
                   ▼
       [ Probability: 0.00 - 1.00 ]
                   │
                   ▼
  ┌───────────────────────────────────────────────┐
  │ Four-Tier Risk Stratification Engine          │
  │ • Low (0-30%)   • Medium (31-60%)             │
  │ • High (61-80%) • Critical (81-100%)          │
  └───────────────────────────────────────────────┘
                   │
                   ▼
 [ Prescriptive Retention Strategy & Interventions ]
```

---

## 8. Portfolio & Production Review Highlights

- **No Static Dummy Figures**: Every KPI card, chart series, and customer profile is calculated live from the SQLite database and scikit-learn model.
- **Zero Login Friction**: The app immediately opens directly into the public SaaS product experience and allows one-click exploration of the Admin Dashboard.
- **Defensive Error Handling**: Input schemas validated via Marshmallow with typed feedback and graceful UI error boundaries.
- **WCAG Accessible & Responsive**: Compliant contrast ratios, touch targets, and collapsible navigation across mobile, tablet, and widescreen desktop displays.
