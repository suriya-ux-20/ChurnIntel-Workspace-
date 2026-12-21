"""
Customer data and profile routes.
"""

from flask import Blueprint, request, current_app
from ..utils.helpers import api_response, api_error

customer_bp = Blueprint("customers", __name__)


@customer_bp.route("/customers", methods=["GET"])
def list_customers():
    customer_service = current_app.customer_service
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    search = request.args.get("search", "", type=str)
    risk_filter = request.args.get("risk", "", type=str)
    contract_filter = request.args.get("contract", "", type=str)
    churn_status = request.args.get("churn_status", "", type=str)
    sort_by = request.args.get("sort_by", "customer_id", type=str)
    sort_dir = request.args.get("sort_dir", "asc", type=str)

    data = customer_service.get_customers(
        page=page,
        per_page=per_page,
        search=search,
        risk_filter=risk_filter,
        contract_filter=contract_filter,
        churn_status=churn_status,
        sort_by=sort_by,
        sort_dir=sort_dir
    )
    return api_response(data=data, message="Customers fetched successfully")


@customer_bp.route("/customers/high-risk", methods=["GET"])
def list_high_risk_customers():
    customer_service = current_app.customer_service
    limit = request.args.get("limit", 10, type=int)
    customers = customer_service.get_high_risk_customers(limit=limit)
    return api_response(data=customers, message="High risk customers fetched")


@customer_bp.route("/customers/<customer_id>", methods=["GET"])
def get_customer(customer_id):
    customer_service = current_app.customer_service
    customer = customer_service.get_customer_by_id(customer_id)
    if not customer:
        return api_error(message=f"Customer with ID '{customer_id}' not found", status_code=404)
    return api_response(data=customer, message="Customer profile retrieved")
