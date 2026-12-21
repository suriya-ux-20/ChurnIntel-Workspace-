"""
Prediction inference routes.
"""

from flask import Blueprint, request, current_app
from ..utils.helpers import api_response, api_error
from ..utils.logger import logger

prediction_bp = Blueprint("prediction", __name__)


@prediction_bp.route("/predict", methods=["POST"])
def predict():
    if not request.is_json:
        return api_error(message="Request content-type must be application/json", status_code=400)

    data = request.get_json(silent=True)
    if not data or not isinstance(data, dict):
        return api_error(message="No valid JSON input object provided", status_code=400)

    prediction_service = current_app.prediction_service
    thresholds = current_app.config.get("RISK_THRESHOLDS")
    try:
        result = prediction_service.predict_and_save(data, thresholds=thresholds)
        return api_response(data=result, message="Prediction computed successfully")
    except ValueError as val_err:
        return api_error(message="Validation failed", status_code=422, details=val_err.args[0])
    except Exception as e:
        logger.error(f"Inference error: {e}")
        return api_error(message=f"Prediction failed: {str(e)}", status_code=500)


@prediction_bp.route("/predict/batch", methods=["POST"])
def predict_batch():
    if not request.is_json:
        return api_error(message="Request content-type must be application/json", status_code=400)

    data = request.get_json(silent=True)
    customers = data.get("customers", []) if isinstance(data, dict) else data

    if not isinstance(customers, list) or len(customers) == 0:
        return api_error(message="'customers' must be a non-empty list of customer records", status_code=400)

    model_service = current_app.model_service
    thresholds = current_app.config.get("RISK_THRESHOLDS")
    try:
        results = model_service.predict_batch(customers, thresholds=thresholds)
        return api_response(data=results, message=f"Batch prediction completed for {len(results)} customers")
    except Exception as e:
        logger.error(f"Batch inference error: {e}")
        return api_error(message=f"Batch prediction failed: {str(e)}", status_code=500)


@prediction_bp.route("/predictions", methods=["GET"])
def list_predictions():
    prediction_service = current_app.prediction_service
    limit = request.args.get("limit", 50, type=int)
    search = request.args.get("search", "", type=str)
    risk = request.args.get("risk", "", type=str)
    status = request.args.get("status", "", type=str)
    sort_by = request.args.get("sort_by", "id", type=str)
    sort_dir = request.args.get("sort_dir", "desc", type=str)

    predictions, total = prediction_service.get_recent_predictions(
        limit=limit,
        search=search,
        risk_filter=risk,
        status_filter=status,
        sort_by=sort_by,
        sort_dir=sort_dir
    )
    return api_response(
        data=predictions,
        message="Recent predictions retrieved",
        total=total
    )
