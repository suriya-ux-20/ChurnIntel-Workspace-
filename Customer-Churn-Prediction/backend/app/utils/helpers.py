"""
API helper utilities for consistent JSON responses and calculations.
"""

from flask import jsonify

def api_response(data=None, message="Success", status_code=200, **kwargs):
    payload = {
        "success": True,
        "message": message
    }
    if data is not None:
        payload["data"] = data
    for k, v in kwargs.items():
        payload[k] = v
    return jsonify(payload), status_code

def api_error(message="An error occurred", status_code=400, details=None):
    payload = {
        "success": False,
        "error": message
    }
    if details:
        payload["details"] = details
    return jsonify(payload), status_code
