"""
Model evaluation module for Customer Churn Prediction.
Calculates performance metrics, confusion matrix, ROC curve, and feature importances.
"""

import numpy as np
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    roc_curve
)

def evaluate_classifier(model, X_test, y_test, feature_names=None):
    """
    Evaluates a trained classifier and returns a comprehensive metrics dictionary.
    """
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1] if hasattr(model, "predict_proba") else y_pred

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred, zero_division=0))
    rec = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    auc = float(roc_auc_score(y_test, y_prob))

    cm = confusion_matrix(y_test, y_pred).tolist()

    # ROC curve (downsample for efficient frontend visualization)
    fpr, tpr, thresholds = roc_curve(y_test, y_prob)
    step = max(1, len(fpr) // 30)
    roc_points = [
        {"fpr": round(float(fpr[i]), 4), "tpr": round(float(tpr[i]), 4)}
        for i in range(0, len(fpr), step)
    ]
    # Ensure end point is included
    if roc_points[-1]["fpr"] != 1.0 or roc_points[-1]["tpr"] != 1.0:
        roc_points.append({"fpr": 1.0, "tpr": 1.0})

    # Feature importances or coefficients
    importances = []
    if feature_names is not None:
        if hasattr(model, "feature_importances_"):
            raw_imp = model.feature_importances_
            sorted_idx = np.argsort(raw_imp)[::-1]
            for idx in sorted_idx[:12]:
                importances.append({
                    "feature": feature_names[idx],
                    "importance": round(float(raw_imp[idx]), 4)
                })
        elif hasattr(model, "coef_"):
            raw_coef = model.coef_[0]
            abs_coef = np.abs(raw_coef)
            sorted_idx = np.argsort(abs_coef)[::-1]
            for idx in sorted_idx[:12]:
                importances.append({
                    "feature": feature_names[idx],
                    "importance": round(float(raw_coef[idx]), 4)
                })

    return {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "roc_auc": round(auc, 4),
        "confusion_matrix": {
            "true_negative": cm[0][0],
            "false_positive": cm[0][1],
            "false_negative": cm[1][0],
            "true_positive": cm[1][1]
        },
        "roc_curve": roc_points,
        "feature_importances": importances
    }
