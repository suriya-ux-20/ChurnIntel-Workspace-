"""
Data preprocessing module for Customer Churn Prediction.
Handles data cleaning, missing values, encoding, and data transformations.
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

CATEGORICAL_COLUMNS = [
    "gender",
    "senior_citizen",
    "partner",
    "dependents",
    "phone_service",
    "multiple_lines",
    "internet_service",
    "online_security",
    "online_backup",
    "device_protection",
    "tech_support",
    "streaming_tv",
    "streaming_movies",
    "contract",
    "paperless_billing",
    "payment_method"
]

NUMERICAL_COLUMNS = [
    "tenure",
    "monthly_charges",
    "total_charges"
]

def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans raw customer churn dataframe:
    - Strips whitespace
    - Casts numeric values and imputes missing numeric values
    - Standardizes categorical categories
    """
    df_clean = df.copy()

    # Drop customer_id if exists for modeling, but preserve if needed
    if "total_charges" in df_clean.columns:
        df_clean["total_charges"] = pd.to_numeric(df_clean["total_charges"], errors="coerce")
        # Impute missing total_charges with tenure * monthly_charges or median
        mask = df_clean["total_charges"].isna()
        if mask.any() and "tenure" in df_clean.columns and "monthly_charges" in df_clean.columns:
            df_clean.loc[mask, "total_charges"] = df_clean.loc[mask, "tenure"] * df_clean.loc[mask, "monthly_charges"]
        df_clean["total_charges"] = df_clean["total_charges"].fillna(df_clean["total_charges"].median())

    if "monthly_charges" in df_clean.columns:
        df_clean["monthly_charges"] = pd.to_numeric(df_clean["monthly_charges"], errors="coerce")
        df_clean["monthly_charges"] = df_clean["monthly_charges"].fillna(df_clean["monthly_charges"].median())

    if "tenure" in df_clean.columns:
        df_clean["tenure"] = pd.to_numeric(df_clean["tenure"], errors="coerce")
        df_clean["tenure"] = df_clean["tenure"].fillna(1).astype(int)

    # Standardize string fields
    for col in CATEGORICAL_COLUMNS:
        if col in df_clean.columns:
            df_clean[col] = df_clean[col].astype(str).str.strip()

    return df_clean

class ChurnPreprocessor:
    """
    Custom fitted preprocessor for serializing feature transformers,
    one-hot column alignments, and standard scalers.
    """
    def __init__(self):
        self.scaler = StandardScaler()
        self.feature_columns = []
        self.numerical_cols = NUMERICAL_COLUMNS
        self.categorical_cols = CATEGORICAL_COLUMNS
        self.is_fitted = False

    def fit(self, X: pd.DataFrame):
        X_clean = clean_data(X)
        
        # Numeric scaling fit
        num_features = X_clean[self.numerical_cols]
        self.scaler.fit(num_features)

        # Categorical dummy encoding
        cat_features = pd.get_dummies(X_clean[self.categorical_cols], drop_first=True)
        
        # Combine column names
        self.feature_columns = list(self.numerical_cols) + list(cat_features.columns)
        self.is_fitted = True
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        if not self.is_fitted:
            raise ValueError("ChurnPreprocessor must be fitted before transforming data.")
        
        X_clean = clean_data(X)
        
        # Scale numeric
        scaled_num = self.scaler.transform(X_clean[self.numerical_cols])
        df_num = pd.DataFrame(scaled_num, columns=self.numerical_cols, index=X_clean.index)

        # Dummy encode categoricals
        cat_features = pd.get_dummies(X_clean[self.categorical_cols], drop_first=True)

        # Align with fitted feature columns
        df_combined = pd.concat([df_num, cat_features], axis=1)
        for col in self.feature_columns:
            if col not in df_combined.columns:
                df_combined[col] = 0

        # Ensure exact column order
        return df_combined[self.feature_columns]

    def fit_transform(self, X: pd.DataFrame) -> pd.DataFrame:
        return self.fit(X).transform(X)
