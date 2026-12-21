"""
Input validation schemas using Marshmallow.
"""

from marshmallow import Schema, fields, validate, ValidationError

class CustomerPredictionInputSchema(Schema):
    customer_id = fields.Str(required=False, load_default="CUS-NEW")
    gender = fields.Str(required=True, validate=validate.OneOf(["Male", "Female"]))
    senior_citizen = fields.Int(required=True, validate=validate.OneOf([0, 1]))
    partner = fields.Str(required=True, validate=validate.OneOf(["Yes", "No"]))
    dependents = fields.Str(required=True, validate=validate.OneOf(["Yes", "No"]))
    tenure = fields.Float(required=True, validate=validate.Range(min=0, max=100))
    phone_service = fields.Str(required=True, validate=validate.OneOf(["Yes", "No"]))
    multiple_lines = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No phone service"]))
    internet_service = fields.Str(required=True, validate=validate.OneOf(["DSL", "Fiber optic", "No"]))
    online_security = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No internet service"]))
    online_backup = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No internet service"]))
    device_protection = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No internet service"]))
    tech_support = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No internet service"]))
    streaming_tv = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No internet service"]))
    streaming_movies = fields.Str(required=True, validate=validate.OneOf(["Yes", "No", "No internet service"]))
    contract = fields.Str(required=True, validate=validate.OneOf(["Month-to-month", "One year", "Two year"]))
    paperless_billing = fields.Str(required=True, validate=validate.OneOf(["Yes", "No"]))
    payment_method = fields.Str(required=True, validate=validate.OneOf([
        "Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"
    ]))
    monthly_charges = fields.Float(required=True, validate=validate.Range(min=0, max=500))
    total_charges = fields.Float(required=True, validate=validate.Range(min=0, max=50000))

def validate_prediction_input(data: dict):
    schema = CustomerPredictionInputSchema()
    try:
        return schema.load(data), None
    except ValidationError as err:
        return None, err.messages
