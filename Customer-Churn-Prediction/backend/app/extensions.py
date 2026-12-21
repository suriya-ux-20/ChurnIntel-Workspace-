"""
Flask extensions module.
Initializes CORS and database connection helpers.
"""

from flask_cors import CORS

cors = CORS()

def init_extensions(app):
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})
