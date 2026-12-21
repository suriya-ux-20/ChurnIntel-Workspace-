"""
Admin dashboard and model metrics routes.
"""

from flask import Blueprint, current_app
from ..utils.helpers import api_response

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/dashboard/stats", methods=["GET"])
def get_dashboard_stats():
    analytics_service = current_app.analytics_service
    stats = analytics_service.get_dashboard_stats()
    return api_response(data=stats, message="Dashboard statistics retrieved")


@admin_bp.route("/model/metrics", methods=["GET"])
def get_model_metrics():
    model_service = current_app.model_service
    metrics = model_service.get_metrics()
    return api_response(data=metrics, message="Model evaluation metrics retrieved")


@admin_bp.route("/config/info", methods=["GET"])
def get_config_info():
    return api_response(
        data={
            "risk_thresholds": current_app.config.get("RISK_THRESHOLDS", {"low": 0.30, "medium": 0.60, "high": 0.80}),
            "model_ready": current_app.model_service.is_ready(),
            "api_version": "1.0.0",
            "host": current_app.config.get("HOST", "127.0.0.1"),
            "port": current_app.config.get("PORT", 5000),
            "database": "SQLite3",
        },
        message="System configuration retrieved"
    )
