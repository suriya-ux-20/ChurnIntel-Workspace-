"""
Preprocessing script for raw customer churn data.
Produces cleaned_customer_churn.csv and model_input.csv in data/processed/.
"""

import os
import sys
import pandas as pd

# Add app to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.ml.preprocess import clean_data, ChurnPreprocessor
from app.ml.feature_engineering import add_engineered_features

def preprocess():
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    raw_path = os.path.join(base_dir, "data", "raw", "customer_churn.csv")
    proc_dir = os.path.join(base_dir, "data", "processed")
    os.makedirs(proc_dir, exist_ok=True)

    if not os.path.exists(raw_path):
        print(f"Raw data not found at {raw_path}. Run generate_dataset.py first.")
        sys.exit(1)

    print(f"Loading raw data from {raw_path}...")
    df_raw = pd.read_csv(raw_path)
    print(f"Raw data shape: {df_raw.shape}")

    # Clean data
    df_clean = clean_data(df_raw)
    cleaned_path = os.path.join(proc_dir, "cleaned_customer_churn.csv")
    df_clean.to_csv(cleaned_path, index=False)
    print(f"Cleaned dataset saved to {cleaned_path}")

    # Feature engineer & encode for model input
    df_eng = add_engineered_features(df_clean)
    model_input_path = os.path.join(proc_dir, "model_input.csv")
    df_eng.to_csv(model_input_path, index=False)
    print(f"Engineered model input saved to {model_input_path}")

if __name__ == "__main__":
    preprocess()
