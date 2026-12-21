import sys
import os

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app import create_app
from app.config import Config
from app.utils.logger import logger

app = create_app(Config)

if __name__ == "__main__":
    logger.info(f"Starting Customer Churn Prediction API server on {Config.HOST}:{Config.PORT}")
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG, use_reloader=Config.DEBUG)

