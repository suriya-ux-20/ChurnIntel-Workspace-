"""
Health check route.
"""

from flask import Blueprint
from datetime import datetime, timezone
from ..utils.helpers import api_response

health_bp = Blueprint("health", __name__)

@health_bp.route("/health", methods=["GET"])
def health_check():
    return api_response(
        data={
            "status": "operational",
            "service": "Customer Churn Prediction API",
            "version": "1.0.0",
            "timestamp": datetime.now(timezone.utc).isoformat()
        },
        message="Service is healthy"
    )
