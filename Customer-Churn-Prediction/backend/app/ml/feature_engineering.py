"""
Feature Engineering Module for Customer Churn Modeling.
Adds behavioral domain features such as total add-on services, tenure bins,
and charge-to-tenure intensity ratios.
"""

import pandas as pd
import numpy as np

def add_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    df_feat = df.copy()

    # Total add-on services count
    addon_cols = [
        "online_security", "online_backup", "device_protection",
        "tech_support", "streaming_tv", "streaming_movies"
    ]
    
    addons_present = [col for col in addon_cols if col in df_feat.columns]
    if addons_present:
        df_feat["total_addons"] = df_feat[addons_present].apply(
            lambda row: sum(1 for val in row if str(val).strip().lower() == "yes"), axis=1
        )
    else:
        df_feat["total_addons"] = 0

    # Has tech support / security combo
    if "tech_support" in df_feat.columns and "online_security" in df_feat.columns:
        df_feat["has_support_bundle"] = (
            (df_feat["tech_support"] == "Yes") & (df_feat["online_security"] == "Yes")
        ).astype(int)

    # Monthly to total charge ratio
    if "monthly_charges" in df_feat.columns and "total_charges" in df_feat.columns and "tenure" in df_feat.columns:
        df_feat["avg_monthly_variance"] = df_feat.apply(
            lambda r: (r["monthly_charges"] - (r["total_charges"] / max(1, r["tenure"]))), axis=1
        )

    # Tenure groups
    if "tenure" in df_feat.columns:
        df_feat["tenure_group"] = pd.cut(
            df_feat["tenure"],
            bins=[-1, 12, 24, 48, 72],
            labels=["0-12m", "13-24m", "25-48m", "49-72m"]
        )

    return df_feat
