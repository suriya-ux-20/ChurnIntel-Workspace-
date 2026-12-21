# ChurnIntel – Customer Churn Prediction

<p align="center">
  <strong>An intelligent, machine-learning-powered customer churn prediction and analytics platform.</strong>
</p>

<p align="center">
  <a href="https://churn-intel-workspace.vercel.app/">🌐 Live Demo</a> •
  <a href="https://github.com/suriya-ux-20/ChurnIntel-Workspace-">📂 GitHub Repository</a> •
  <a href="https://churnintel-backend.onrender.com/api/health">⚙️ Backend API Status</a>
</p>

---

## 📌 About the Project

**ChurnIntel** is a full-stack Customer Churn Prediction application designed to help businesses identify customers who are likely to stop using their services.

The application uses machine learning to analyze customer information, predict churn probability, classify customer risk levels, and present insights through an interactive dashboard.

It aims to help businesses understand customer behavior, identify high-risk customers, and make data-driven decisions to improve customer retention.

## 🌐 Live Application

**Try the application here:**

👉 https://churn-intel-workspace.vercel.app/

- **Frontend:** Deployed on Vercel
- **Backend:** Deployed on Render
- **Backend Health Check:** https://churnintel-backend.onrender.com/api/health

## ✨ Key Features

- **Customer Churn Prediction:** Predicts the likelihood of a customer leaving a service.
- **Churn Probability:** Displays the model's predicted churn probability.
- **Risk Classification:** Categorizes customers based on their predicted risk.
- **Customer Management:** Provides customer-related data and operations.
- **Analytics Dashboard:** Presents customer and churn-related insights.
- **Prediction History:** Stores and retrieves previous prediction records.
- **REST API Integration:** Connects the React frontend with the Flask backend.
- **Machine Learning Integration:** Uses trained classification models for prediction.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Python, Flask |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Database | SQLite |
| Model Storage | Joblib |
| API | REST API, Flask-CORS |
| Validation | Marshmallow |
| Testing | Pytest |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🤖 Machine Learning Models

The project uses machine learning classification algorithms to predict customer churn.

Models included in the project:

- Logistic Regression
- Random Forest Classifier
- Gradient Boosting Classifier

**Active prediction model:** Logistic Regression.

The model processes customer features and generates a churn probability that is used to support risk classification.

## 🏗️ Project Architecture

The application follows a frontend-backend architecture.

```text
                 USER
                   |
                   v
          React.js Frontend
              (Vercel)
                   |
                   | REST API
                   v
            Flask Backend
               (Render)
                   |
          -------------------
          |        |        |
          v        v        v
       Machine  Business  Database
       Learning  Logic    (SQLite)
          |
          v
    Churn Prediction
          |
          v
    Probability & Risk
          |
          v
      Dashboard
```

## 📂 Project Structure

```text
ChurnIntel-Workspace-/
│
└── Customer-Churn-Prediction/
    │
    ├── backend/
    │   ├── app/
    │   │   ├── ml/
    │   │   │   ├── predict.py
    │   │   │   └── preprocess.py
    │   │   │
    │   │   ├── routes/
    │   │   │   ├── health_routes.py
    │   │   │   ├── customer_routes.py
    │   │   │   ├── prediction_routes.py
    │   │   │   ├── analytics_routes.py
    │   │   │   └── admin_routes.py
    │   │   │
    │   │   └── services/
    │   │       └── prediction_service.py
    │   │
    │   └── tests/
    │       └── test_prediction.py
    │
    └── frontend/
        └── src/
            └── services/
                └── api.js
```

*The structure above highlights the main application modules; additional configuration, database, and UI files are also part of the project.*

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/suriya-ux-20/ChurnIntel-Workspace-.git
```

### 2. Navigate to the Project

```bash
cd ChurnIntel-Workspace-
cd Customer-Churn-Prediction
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask backend using the project's configured startup command.

### 4. Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd Customer-Churn-Prediction/frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend API URL in your environment:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend using the configured Vite development script.

> **Note:** Use the startup scripts and commands defined in the project's configuration files if they differ from these examples.

## 🚀 Deployment

The project uses separate hosting platforms for the frontend and backend.

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://churn-intel-workspace.vercel.app/ |
| Backend | Render | https://churnintel-backend.onrender.com |
| Health API | Render | https://churnintel-backend.onrender.com/api/health |

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

## 🎯 Project Objectives

- Identify customers who are likely to churn.
- Estimate customer churn probability using machine learning.
- Classify customers according to predicted risk.
- Provide customer-related insights through an interactive dashboard.
- Support data-driven customer retention decisions.

## 🔮 Future Enhancements

- Improve model performance through hyperparameter tuning.
- Add more machine learning algorithms and compare their performance.
- Introduce explainable AI to understand the factors behind predictions.
- Add customer segmentation and retention recommendations.
- Implement advanced analytics and reporting.
- Migrate to a scalable cloud database for persistent data storage.

## 👨‍💻 Developer

**Suriyakumar P**

B.Tech – Computer Science and Business Systems  
Ramco Institute of Technology

- GitHub: https://github.com/suriya-ux-20
- Project: https://github.com/suriya-ux-20/ChurnIntel-Workspace-

---

<p align="center">
  <strong>ChurnIntel – Predicting Churn. Understanding Customers. Improving Retention.</strong>
</p>
