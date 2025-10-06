# Alternative modular approach using Flask Blueprints
# This file shows how to organize routes into separate modules
# Currently, all routes are implemented in app.py for simplicity

# To use this modular approach:
# 1. Uncomment the code below
# 2. In app.py, add: from app.routes.celebrity import celebrity_bp
# 3. In app.py, add: app.register_blueprint(celebrity_bp)
# 4. Remove the corresponding routes from app.py

"""
from flask import Blueprint, jsonify, request
from app.models.models import Celebrity, SessionLocal
from sqlalchemy.exc import SQLAlchemyError
import logging

# Create blueprint for celebrity routes
celebrity_bp = Blueprint('celebrity', __name__, url_prefix='/api')

def celebrity_to_dict(celebrity):
    # Convert Celebrity instance to dictionary for JSON response
    return {
        'id': celebrity.id,
        'nickname': celebrity.nickname,
        'first_name': celebrity.first_name,
        'last_name': celebrity.last_name,
        'age': celebrity.age,
        'date_of_birth': celebrity.date_of_birth,
        'description': celebrity.description,
        'images': celebrity.images or [],
        'known_for': celebrity.known_for or [],
        'fictional_character': celebrity.fictional_character,
        'actor_name': celebrity.actor_name,
        'from_work': celebrity.from_work,
        'instagram': celebrity.instagram,
        'twitter': celebrity.twitter,
        'facebook': celebrity.facebook
    }

@celebrity_bp.route('/celebrities', methods=['GET'])
def get_all_celebrities():
    # Get all celebrities from the database
    session = SessionLocal()
    try:
        celebrities = session.query(Celebrity).all()
        return jsonify({
            "success": True,
            "celebrities": [celebrity_to_dict(celebrity) for celebrity in celebrities]
        })
    except Exception as e:
        logging.error(f"Error in get_all_celebrities: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve celebrities"
        }), 500
    finally:
        session.close()

# Add other routes here following the same pattern...
"""
