"""
Model Training Module.
Compares Logistic Regression, Random Forest, and Gradient Boosting,
selects the best model based on ROC-AUC & F1 score, and exports artifacts.
"""

import os
import json
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier

from .preprocess import ChurnPreprocessor, clean_data
from .evaluate_model import evaluate_classifier

def train_and_export_models(data_path: str, output_model_dir: str):
    os.makedirs(output_model_dir, exist_ok=True)

    df_raw = pd.read_csv(data_path)
    df_clean = clean_data(df_raw)

    y = (df_clean["churn"].str.strip().str.lower() == "yes").astype(int)
    X = df_clean.drop(columns=["churn", "customer_id"], errors="ignore")

    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # Fit preprocessor
    preprocessor = ChurnPreprocessor()
    X_train = preprocessor.fit_transform(X_train_raw)
    X_test = preprocessor.transform(X_test_raw)
    feature_names = preprocessor.feature_columns

    candidates = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=120, max_depth=8, random_state=42),
        "Gradient Boosting": GradientBoostingClassifier(n_estimators=140, learning_rate=0.08, max_depth=4, random_state=42)
    }

    comparison_results = {}
    best_name = None
    best_auc = -1.0
    best_model = None
    best_eval = None

    for name, model in candidates.items():
        print(f"Training {name}...")
        model.fit(X_train, y_train)
        metrics = evaluate_classifier(model, X_test, y_test, feature_names)
        comparison_results[name] = metrics
        print(f"{name} -> Accuracy: {metrics['accuracy']}, ROC-AUC: {metrics['roc_auc']}, F1: {metrics['f1_score']}")

        if metrics["roc_auc"] > best_auc:
            best_auc = metrics["roc_auc"]
            best_name = name
            best_model = model
            best_eval = metrics

    print(f"\nSelected Best Model: {best_name} with ROC-AUC {best_auc}")

    # Save artifacts
    model_path = os.path.join(output_model_dir, "churn_model.pkl")
    prep_path = os.path.join(output_model_dir, "preprocessor.pkl")
    feat_path = os.path.join(output_model_dir, "feature_columns.pkl")
    metrics_path = os.path.join(output_model_dir, "model_metrics.json")

    joblib.dump(best_model, model_path)
    joblib.dump(preprocessor, prep_path)
    joblib.dump(feature_names, feat_path)

    full_metrics_export = {
        "best_model_name": best_name,
        "evaluation": best_eval,
        "model_comparison": {
            name: {
                "accuracy": res["accuracy"],
                "precision": res["precision"],
                "recall": res["recall"],
                "f1_score": res["f1_score"],
                "roc_auc": res["roc_auc"]
            }
            for name, res in comparison_results.items()
        },
        "sample_size": len(df_raw),
        "train_size": len(X_train),
        "test_size": len(X_test)
    }

    with open(metrics_path, "w") as f:
        json.dump(full_metrics_export, f, indent=2)

    print(f"Saved artifacts to {output_model_dir}")
    return full_metrics_export
