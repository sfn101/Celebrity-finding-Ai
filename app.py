#!/usr/bin/env python3
"""
Celebrity Chatbot Backend - Entry Point

This file serves as the main entry point for the Flask application.
The actual Flask app is defined in app/main.py for better organization.
"""

import sys
import os
from pathlib import Path

# Add the project root to the Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

# Import the Flask application from the app module
from app.main import app

if __name__ == '__main__':
    # Get port from environment variable or use default
    port = int(os.environ.get('PORT', 5000))
    # Get debug mode from environment variable
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    import logging
    logging.info(f"Starting Celebrity Chatbot API on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)