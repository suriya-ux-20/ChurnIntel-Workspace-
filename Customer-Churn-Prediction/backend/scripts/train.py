"""
Model Training Script.
Trains models on raw/cleaned customer data and exports:
- churn_model.pkl
- preprocessor.pkl
- feature_columns.pkl
- model_metrics.json
"""

import os
import sys

# Add app to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.ml.train_model import train_and_export_models

def main():
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    data_path = os.path.join(base_dir, "data", "raw", "customer_churn.csv")
    model_dir = os.path.join(base_dir, "models")

    if not os.path.exists(data_path):
        print(f"Dataset not found at {data_path}. Running generator first...")
        from scripts.generate_dataset import generate_telecom_churn_dataset
        os.makedirs(os.path.dirname(data_path), exist_ok=True)
        df = generate_telecom_churn_dataset(7043)
        df.to_csv(data_path, index=False)

    print("Beginning ML model training and comparison...")
    results = train_and_export_models(data_path, model_dir)
    print("\n--- Model Training Summary ---")
    print(f"Selected Champion Model: {results['best_model_name']}")
    eval_m = results["evaluation"]
    print(f"Accuracy:  {eval_m['accuracy'] * 100:.2f}%")
    print(f"Precision: {eval_m['precision'] * 100:.2f}%")
    print(f"Recall:    {eval_m['recall'] * 100:.2f}%")
    print(f"F1-Score:  {eval_m['f1_score'] * 100:.2f}%")
    print(f"ROC-AUC:   {eval_m['roc_auc']:.4f}")

if __name__ == "__main__":
    main()
