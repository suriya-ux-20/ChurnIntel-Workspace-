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


def _normalize_senior_citizen(val) -> str:
    """Normalize senior_citizen values (0/1, 0.0/1.0, '0'/'1', 'No'/'Yes') to '0' or '1'."""
    if pd.isna(val):
        return "0"
    s = str(val).strip().lower()
    if s in ("1", "1.0", "yes", "true"):
        return "1"
    return "0"


def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans raw customer churn dataframe:
    - Strips whitespace
    - Casts numeric values and imputes missing numeric values
    - Standardizes categorical categories
    """
    df_clean = df.copy()

    if "monthly_charges" in df_clean.columns:
        df_clean["monthly_charges"] = pd.to_numeric(df_clean["monthly_charges"], errors="coerce")
        median_mc = df_clean["monthly_charges"].median()
        df_clean["monthly_charges"] = df_clean["monthly_charges"].fillna(0.0 if pd.isna(median_mc) else median_mc)

    if "tenure" in df_clean.columns:
        df_clean["tenure"] = pd.to_numeric(df_clean["tenure"], errors="coerce")
        df_clean["tenure"] = df_clean["tenure"].fillna(1).astype(int)

    if "total_charges" in df_clean.columns:
        df_clean["total_charges"] = pd.to_numeric(df_clean["total_charges"], errors="coerce")
        mask = df_clean["total_charges"].isna()
        if mask.any() and "tenure" in df_clean.columns and "monthly_charges" in df_clean.columns:
            df_clean.loc[mask, "total_charges"] = df_clean.loc[mask, "tenure"] * df_clean.loc[mask, "monthly_charges"]
        median_tc = df_clean["total_charges"].median()
        df_clean["total_charges"] = df_clean["total_charges"].fillna(0.0 if pd.isna(median_tc) else median_tc)

    # Standardize categorical fields
    for col in CATEGORICAL_COLUMNS:
        if col in df_clean.columns:
            if col == "senior_citizen":
                df_clean[col] = df_clean[col].apply(_normalize_senior_citizen)
            else:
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

        # Fit numerical scaler on training split only (prevents data leakage)
        num_features = X_clean[self.numerical_cols].astype(float)
        self.scaler.fit(num_features)

        # Categorical dummy encoding (drop_first=True during fit defines reference baselines)
        cat_features = pd.get_dummies(X_clean[self.categorical_cols], drop_first=True)

        # Lock exact column list and order
        self.feature_columns = list(self.numerical_cols) + list(cat_features.columns)
        self.is_fitted = True
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        if not self.is_fitted:
            raise ValueError("ChurnPreprocessor must be fitted before transforming data.")

        X_clean = clean_data(X)

        # Ensure all expected numerical columns exist
        for col in self.numerical_cols:
            if col not in X_clean.columns:
                X_clean[col] = 0.0

        # Scale numeric features using fitted training scaler
        scaled_num = self.scaler.transform(X_clean[self.numerical_cols].astype(float))
        df_num = pd.DataFrame(scaled_num, columns=self.numerical_cols, index=X_clean.index)

        # Ensure all expected categorical columns exist
        cat_df = pd.DataFrame(index=X_clean.index)
        for col in self.categorical_cols:
            cat_df[col] = X_clean[col] if col in X_clean.columns else ""

        # IMPORTANT: Use drop_first=False at transform time!
        # Using drop_first=True on a single-row DataFrame (or small batch) drops
        # every column that has only 1 unique value, zeroing out all categorical
        # features and collapsing predictions toward the numeric-only baseline.
        # Reindexing to self.feature_columns keeps only the fitted non-baseline
        # dummy columns in the exact training order and ignores unknown values.
        cat_features = pd.get_dummies(cat_df, drop_first=False, dtype=float)

        df_combined = pd.concat([df_num, cat_features], axis=1)
        df_aligned = df_combined.reindex(columns=self.feature_columns, fill_value=0.0).astype(float)
        return df_aligned

    def fit_transform(self, X: pd.DataFrame) -> pd.DataFrame:
        return self.fit(X).transform(X)
