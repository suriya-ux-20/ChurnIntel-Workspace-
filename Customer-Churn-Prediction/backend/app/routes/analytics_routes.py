"""
Analytics routes for business intelligence and churn breakdown.
"""

from flask import Blueprint, current_app
from ..utils.helpers import api_response

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/analytics/churn", methods=["GET"])
def get_churn_analytics():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_churn_analytics()
    return api_response(data=data, message="Churn analytics retrieved")


@analytics_bp.route("/analytics/risk-distribution", methods=["GET"])
def get_risk_distribution():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_risk_distribution()
    return api_response(data=data, message="Risk distribution retrieved")


@analytics_bp.route("/analytics/contracts", methods=["GET"])
def get_contracts_analytics():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_contract_analytics()
    return api_response(data=data, message="Contract analytics retrieved")


@analytics_bp.route("/analytics/segments", methods=["GET"])
def get_segments_analytics():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_segment_analytics()
    return api_response(data=data, message="Segment analytics retrieved")


@analytics_bp.route("/analytics/demographics", methods=["GET"])
def get_demographics_analytics():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_demographics_analytics()
    return api_response(data=data, message="Demographics analytics retrieved")


@analytics_bp.route("/analytics/charges", methods=["GET"])
def get_charges_analytics():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_charges_analytics()
    return api_response(data=data, message="Charges analytics retrieved")


@analytics_bp.route("/analytics/services", methods=["GET"])
def get_services_analytics():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_services_analytics()
    return api_response(data=data, message="Service usage analytics retrieved")


@analytics_bp.route("/analytics/retention-insights", methods=["GET"])
def get_retention_insights():
    analytics_service = current_app.analytics_service
    data = analytics_service.get_retention_insights()
    return api_response(data=data, message="Retention insights retrieved")
