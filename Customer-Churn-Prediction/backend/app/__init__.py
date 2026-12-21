"""
Application Factory for Customer Churn Prediction platform.
"""

from flask import Flask, jsonify
from .config import Config
from .extensions import init_extensions
from .models.customer import init_db
from .services.model_service import ModelService
from .services.customer_service import CustomerService
from .services.analytics_service import AnalyticsService
from .services.prediction_service import PredictionService
from .routes import register_blueprints
from .utils.logger import logger

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    init_extensions(app)

    # Initialize domain services
    logger.info("Initializing ML Model Service...")
    app.model_service = ModelService(app.config["MODELS_DIR"])
    app.customer_service = CustomerService(app.config["DATABASE_PATH"])
    app.analytics_service = AnalyticsService(app.config["DATABASE_PATH"])
    app.prediction_service = PredictionService(app.config["DATABASE_PATH"], app.model_service)

    # Initialize SQLite database with seed data if needed
    init_db(
        app.config["DATABASE_PATH"],
        raw_csv_path=app.config["RAW_DATA_PATH"],
        model_service=app.model_service
    )

    # Register routes
    register_blueprints(app)

    # Custom Error Handlers
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "error": "Endpoint not found"}), 404

    @app.errorhandler(500)
    def internal_error(e):
        logger.error(f"Internal server error: {e}")
        return jsonify({"success": False, "error": "Internal server error"}), 500

    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"success": False, "error": "Bad request"}), 400

    logger.info("Application factory created successfully.")
    return app
