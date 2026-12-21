"""API blueprints package."""
from .health_routes import health_bp
from .customer_routes import customer_bp
from .prediction_routes import prediction_bp
from .analytics_routes import analytics_bp
from .admin_routes import admin_bp

def register_blueprints(app):
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(customer_bp, url_prefix="/api")
    app.register_blueprint(prediction_bp, url_prefix="/api")
    app.register_blueprint(analytics_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api")
