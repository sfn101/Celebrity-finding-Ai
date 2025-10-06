from flask import Flask, jsonify, request, session
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import os
from datetime import datetime
from dotenv import load_dotenv
import logging
from werkzeug.exceptions import HTTPException

# Import database models and session management
from .models.models import Celebrity, User, SessionLocal, Base, engine
# Import agent functions  
from .services.agent import starfinder, parse_celebrity_info_safe, system_prompt, tools

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configure session secret key and cookies
app.secret_key = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production')
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False  # Set to True in production with HTTPS
app.config['SESSION_COOKIE_HTTPONLY'] = True

# Admin credentials now stored in database

def require_admin(f):
    """Decorator to requir        # Update the celebrity with fresh information
        updated_celebrity, was_updated, update_message = update_celebrity_info(
            existing_celebrity, fresh_info, db_session
        )
        
        response_message = "Celebrity information refreshed"
        if was_updated:
            response_message += f" - {update_message}"
        else:
            response_message += " - No new information found"
        
        return jsonify({
            "success": True,
            "celebrity": celebrity_to_dict(updated_celebrity),
            "message": response_message,
            "updated": was_updated
        })
        
    except Exception as e:
        db_session.rollback()
        logging.error(f"Error updating celebrity {celebrity_id}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to update celebrity information"
        }), 500
    finally:
        db_session.close()cation for protected routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('is_admin'):
            return jsonify({
                "success": False,
                "error": "Admin authentication required"
            }), 401
        return f(*args, **kwargs)
    return decorated_function

def celebrity_to_dict(celebrity):
    """Convert Celebrity instance to dictionary for JSON response"""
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
        'facebook': celebrity.facebook,
        'last_updated': celebrity.last_updated.isoformat() if celebrity.last_updated else None
    }

def clean_celebrity_images(celebrity):
    """
    Clean up duplicate and invalid images from a celebrity record
    
    Args:
        celebrity: Celebrity object to clean
    
    Returns:
        tuple: (cleaned_images_list, duplicates_removed_count)
    """
    if not celebrity.images:
        return [], 0
    
    original_images = celebrity.images
    cleaned_images = []
    seen_urls = set()
    
    for img in original_images:
        if img and isinstance(img, str) and img.strip():
            clean_url = img.strip()
            # Remove duplicates (case-insensitive comparison for better deduplication)
            clean_url_lower = clean_url.lower()
            if clean_url_lower not in seen_urls:
                cleaned_images.append(clean_url)
                seen_urls.add(clean_url_lower)
    
    duplicates_removed = len(original_images) - len(cleaned_images)
    return cleaned_images, duplicates_removed

def update_celebrity_info(existing_celebrity, new_info, session):
    """
    Update existing celebrity with new information, particularly focusing on image updates
    
    Args:
        existing_celebrity: The Celebrity object from database
        new_info: CelebrityInfo object with new data
        session: Database session
    
    Returns:
        tuple: (updated_celebrity, was_updated, update_message)
    """
    was_updated = False
    updates = []
    
    # Clean existing images first and update images - merge new images with existing ones, avoiding duplicates
    original_images = existing_celebrity.images or []
    existing_images_clean, existing_duplicates_removed = clean_celebrity_images(existing_celebrity)
    
    # Track changes from cleaning existing images
    if existing_duplicates_removed > 0:
        existing_celebrity.images = existing_images_clean
        was_updated = True
        updates.append(f"Cleaned up {existing_duplicates_removed} duplicate/invalid image(s)")
        logging.info(f"Cleaned existing images: {len(original_images)} → {len(existing_images_clean)}")
    
    # Process new images if provided
    if new_info.images:
        # Create case-insensitive set of existing clean images for comparison
        existing_urls_lower = {url.lower() for url in existing_images_clean if url}
        
        # Filter new images to only include truly new ones (case-insensitive)
        new_images_filtered = []
        for img in new_info.images:
            if img and isinstance(img, str) and img.strip():
                clean_url = img.strip()
                if clean_url.lower() not in existing_urls_lower:
                    new_images_filtered.append(clean_url)
                    existing_urls_lower.add(clean_url.lower())  # Prevent duplicates within new images too
        
        # Add new images if any were found
        if new_images_filtered:
            updated_images = existing_images_clean + new_images_filtered
            existing_celebrity.images = updated_images
            was_updated = True
            updates.append(f"Added {len(new_images_filtered)} new image(s)")
            
            logging.info(f"Added new images: {len(existing_images_clean)} + {len(new_images_filtered)} = {len(updated_images)} total")
            
            # Log the new URLs for debugging
            for i, url in enumerate(new_images_filtered, 1):
                logging.info(f"  New image {i}: {url}")
        else:
            logging.info("No new unique images found to add")
    
    # Update other fields if they have new/better information
    update_fields = [
        ('description', 'description'),
        ('known_for', 'known_for'),
        ('instagram', 'social_media.instagram'),
        ('twitter', 'social_media.twitter'), 
        ('facebook', 'social_media.facebook'),
        ('age', 'age'),
        ('date_of_birth', 'date_of_birth')
    ]
    
    for field_name, new_field_path in update_fields:
        # Get new value using nested attribute access for social media
        if '.' in new_field_path:
            attr_parts = new_field_path.split('.')
            new_value = new_info
            for part in attr_parts:
                new_value = getattr(new_value, part, None)
                if new_value is None:
                    break
        else:
            new_value = getattr(new_info, new_field_path, None)
        
        # Update if we have new information and current field is empty or different
        current_value = getattr(existing_celebrity, field_name, None)
        
        if new_value and (not current_value or current_value != new_value):
            setattr(existing_celebrity, field_name, new_value)
            was_updated = True
            updates.append(f"Updated {field_name}")
    
    if was_updated:
        try:
            session.commit()
            update_message = f"Celebrity information updated: {', '.join(updates)}"
            logging.info(f"Updated celebrity {existing_celebrity.first_name} {existing_celebrity.last_name}: {update_message}")
        except Exception as e:
            session.rollback()
            logging.error(f"Failed to update celebrity: {e}")
            raise e
    else:
        update_message = "No new information found to update"
    
    return existing_celebrity, was_updated, update_message

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# CORS headers for all responses
@app.after_request
def after_request(response):
    """Add CORS headers to all responses"""
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')  # Specific origin for credentials
    response.headers.add('Access-Control-Allow-Credentials', 'true')  # Allow credentials (cookies)
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Handle OPTIONS requests for CORS preflight
@app.route('/<path:path>', methods=['OPTIONS'])
@app.route('/', methods=['OPTIONS'])
def handle_options(path=None):
    """Handle CORS preflight requests"""
    response = jsonify({})
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Global error handler for JSON responses
@app.errorhandler(HTTPException)
def handle_exception(e):
    """Return JSON instead of HTML for HTTP errors"""
    response = e.get_response()
    response.data = jsonify({
        "error": {
            "code": e.code,
            "name": e.name,
            "description": e.description,
        }
    }).data
    response.content_type = "application/json"
    return response

# API Routes

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Handle chat requests - search for celebrities using AI agent
    
    Expected JSON payload:
    {
        "message": "celebrity name or description"
    }
    
    Returns:
    {
        "success": true,
        "celebrity": {...} or null,
        "message": "response message"
    }
    """
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({
                "success": False,
                "error": "Missing 'message' field in request body"
            }), 400
            
        user_message = data['message'].strip()
        if not user_message:
            return jsonify({
                "success": False,
                "error": "Message cannot be empty"
            }), 400
        
        logging.info(f"Processing chat request: {user_message}")
        
        # Use the starfinder agent to process the request
        agent_response = starfinder(user_message, system_prompt, tools)
        
        if not agent_response:
            return jsonify({
                "success": False,
                "error": "No response from AI agent"
            }), 500
        
        # Check if response indicates non-celebrity query
        if "I'm sorry, but I can only provide information about famous celebrities" in agent_response:
            return jsonify({
                "success": True,
                "celebrity": None,
                "message": agent_response
            })
        
        # Parse celebrity information from agent response
        celebrity_info = parse_celebrity_info_safe(agent_response)
        
        if not celebrity_info or not celebrity_info.first_name:
            return jsonify({
                "success": True,
                "celebrity": None,
                "message": "No celebrity information could be extracted from the search."
            })
        
        # Use database session
        db_session = SessionLocal()
        try:
            # Check if celebrity already exists in database
            existing_celebrity = db_session.query(Celebrity).filter(
                (Celebrity.first_name == celebrity_info.first_name) &
                (Celebrity.last_name == celebrity_info.last_name)
            ).first()
            
            if existing_celebrity:
                logging.info(f"Found existing celebrity: {existing_celebrity.first_name} {existing_celebrity.last_name}")
                
                # Update existing celebrity with new information (especially images)
                updated_celebrity, was_updated, update_message = update_celebrity_info(
                    existing_celebrity, celebrity_info, db_session
                )
                
                response_message = "Celebrity found in database"
                if was_updated:
                    response_message += f" - {update_message}"
                
                return jsonify({
                    "success": True,
                    "celebrity": celebrity_to_dict(updated_celebrity),
                    "message": response_message,
                    "updated": was_updated
                })
            
            # Create new celebrity record
            new_celebrity = Celebrity(
                nickname=celebrity_info.nickname,
                first_name=celebrity_info.first_name,
                last_name=celebrity_info.last_name,
                age=celebrity_info.age,
                date_of_birth=celebrity_info.date_of_birth,
                description=celebrity_info.description,
                images=celebrity_info.images or [],
                known_for=celebrity_info.known_for or [],
                fictional_character=celebrity_info.fictional_character == "yes" if celebrity_info.fictional_character else False,
                actor_name=celebrity_info.actor_name,
                from_work=celebrity_info.from_work,
                instagram=celebrity_info.social_media.instagram if celebrity_info.social_media else None,
                twitter=celebrity_info.social_media.twitter if celebrity_info.social_media else None,
                facebook=celebrity_info.social_media.facebook if celebrity_info.social_media else None
            )
            
            db_session.add(new_celebrity)
            db_session.commit()
            logging.info(f"Saved new celebrity: {new_celebrity.first_name} {new_celebrity.last_name}")
            
            return jsonify({
                "success": True,
                "celebrity": celebrity_to_dict(new_celebrity),
                "message": "Celebrity information retrieved and saved"
            })
        except Exception as e:
            db_session.rollback()
            logging.error(f"Database error: {e}")
            return jsonify({
                "success": False,
                "error": "Failed to save celebrity information"
            }), 500
        finally:
            db_session.close()
            
    except Exception as e:
        logging.error(f"Error in chat endpoint: {e}")
        return jsonify({
            "success": False,
            "error": "Internal server error"
        }), 500

# Admin Authentication Routes

@app.route('/api/login', methods=['POST'])
def login():
    """
    Admin login endpoint
    
    Expected JSON payload:
    {
        "username": "admin",
        "password": "supersecretpassword"
    }
    
    Returns:
    {
        "success": true,
        "message": "Login successful"
    }
    """
    try:
        data = request.get_json()
        if not data or 'username' not in data or 'password' not in data:
            return jsonify({
                "success": False,
                "error": "Username and password required"
            }), 400
        
        username = data['username']
        password = data['password']
        
        # Check credentials against user table
        db_session = SessionLocal()
        try:
            user = db_session.query(User).filter(User.username == username).first()
            
            if user and check_password_hash(user.password_hash, password):
                if user.is_admin:
                    session['is_admin'] = True
                    session['user_id'] = user.id
                    # Update last login time
                    user.last_login = datetime.utcnow()
                    db_session.commit()
                    logging.info(f"Admin login successful for user: {username}")
                    return jsonify({
                        "success": True,
                        "message": "Login successful"
                    })
                else:
                    logging.warning(f"Non-admin user tried to login: {username}")
                    return jsonify({
                        "success": False,
                        "error": "Insufficient privileges"
                    }), 403
            else:
                logging.warning(f"Failed login attempt for username: {username}")
                return jsonify({
                    "success": False,
                    "error": "Invalid credentials"
                }), 401
        finally:
            db_session.close()
            
    except Exception as e:
        logging.error(f"Error in login endpoint: {e}")
        return jsonify({
            "success": False,
            "error": "Login failed"
        }), 500

@app.route('/api/logout', methods=['POST'])
@require_admin
def logout():
    """
    Admin logout endpoint
    
    Returns:
    {
        "success": true,
        "message": "Logout successful"
    }
    """
    session.pop('is_admin', None)
    session.pop('user_id', None)
    logging.info("Admin logout successful")
    return jsonify({
        "success": True,
        "message": "Logout successful"
    })

@app.route('/api/check-auth', methods=['GET'])
def check_auth():
    """
    Check if admin is currently authenticated
    
    Returns:
    {
        "success": true,
        "is_admin": boolean
    }
    """
    return jsonify({
        "success": True,
        "is_admin": session.get('is_admin', False)
    })

# Public celebrity search endpoint (replaces chat for main functionality)
@app.route('/api/celebrity', methods=['POST'])
def search_celebrity_public():
    """
    Public endpoint for searching a single celebrity by name
    This replaces the old chat endpoint as the main public search
    
    Expected JSON payload:
    {
        "name": "celebrity name"
    }
    
    Returns:
    {
        "success": true,
        "celebrity": {...} or null,
        "message": "response message"
    }
    """
    try:
        data = request.get_json()
        if not data or 'name' not in data:
            return jsonify({
                "success": False,
                "error": "Missing 'name' field in request body"
            }), 400
            
        celebrity_name = data['name'].strip()
        if not celebrity_name:
            return jsonify({
                "success": False,
                "error": "Name cannot be empty"
            }), 400
        
        logging.info(f"Processing public celebrity search: {celebrity_name}")
        
        # Use the starfinder agent to process the request
        agent_response = starfinder(celebrity_name, system_prompt, tools)
        
        if not agent_response:
            return jsonify({
                "success": False,
                "error": "No response from AI agent"
            }), 500
        
        # Check if response indicates non-celebrity query
        if "I'm sorry, but I can only provide information about famous celebrities" in agent_response:
            return jsonify({
                "success": True,
                "celebrity": None,
                "message": agent_response
            })
        
        # Parse celebrity information from agent response
        celebrity_info = parse_celebrity_info_safe(agent_response)
        
        if not celebrity_info or not celebrity_info.first_name:
            return jsonify({
                "success": True,
                "celebrity": None,
                "message": "No celebrity information could be extracted from the search."
            })
        
        # Use database session
        db_session = SessionLocal()
        try:
            # Check if celebrity already exists in database
            existing_celebrity = db_session.query(Celebrity).filter(
                (Celebrity.first_name == celebrity_info.first_name) &
                (Celebrity.last_name == celebrity_info.last_name)
            ).first()
            
            if existing_celebrity:
                logging.info(f"Found existing celebrity: {existing_celebrity.first_name} {existing_celebrity.last_name}")
                
                # Update existing celebrity with new information (especially images)
                updated_celebrity, was_updated, update_message = update_celebrity_info(
                    existing_celebrity, celebrity_info, db_session
                )
                
                response_message = "Celebrity found in database"
                if was_updated:
                    response_message += f" - {update_message}"
                
                return jsonify({
                    "success": True,
                    "celebrity": celebrity_to_dict(updated_celebrity),
                    "message": response_message,
                    "updated": was_updated
                })
            
            # Create new celebrity record
            new_celebrity = Celebrity(
                nickname=celebrity_info.nickname,
                first_name=celebrity_info.first_name,
                last_name=celebrity_info.last_name,
                age=celebrity_info.age,
                date_of_birth=celebrity_info.date_of_birth,
                description=celebrity_info.description,
                images=celebrity_info.images or [],
                known_for=celebrity_info.known_for or [],
                fictional_character=celebrity_info.fictional_character == "yes" if celebrity_info.fictional_character else False,
                actor_name=celebrity_info.actor_name,
                from_work=celebrity_info.from_work,
                instagram=celebrity_info.social_media.instagram if celebrity_info.social_media else None,
                twitter=celebrity_info.social_media.twitter if celebrity_info.social_media else None,
                facebook=celebrity_info.social_media.facebook if celebrity_info.social_media else None
            )
            
            db_session.add(new_celebrity)
            db_session.commit()
            logging.info(f"Saved new celebrity: {new_celebrity.first_name} {new_celebrity.last_name}")
            
            return jsonify({
                "success": True,
                "celebrity": celebrity_to_dict(new_celebrity),
                "message": "Celebrity information retrieved and saved"
            })
        except Exception as e:
            db_session.rollback()
            logging.error(f"Database error: {e}")
            return jsonify({
                "success": False,
                "error": "Failed to save celebrity information"
            }), 500
        finally:
            db_session.close()
            
    except Exception as e:
        logging.error(f"Error in celebrity search endpoint: {e}")
        return jsonify({
            "success": False,
            "error": "Internal server error"
        }), 500

# Admin Protected Routes

@app.route('/api/celebrities/public', methods=['GET'])
def get_all_celebrities_public():
    """
    Get all celebrities from the database (Public)
    
    Returns:
    {
        "success": true,
        "celebrities": [...]
    }
    """
    db_session = SessionLocal()
    try:
        celebrities = db_session.query(Celebrity).all()
        return jsonify({
            "success": True,
            "celebrities": [celebrity_to_dict(celebrity) for celebrity in celebrities]
        })
    except Exception as e:
        logging.error(f"Error getting all celebrities (public): {e}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve celebrities"
        }), 500
    finally:
        db_session.close()

@app.route('/api/celebrities', methods=['GET'])
@require_admin
def get_all_celebrities_admin():
    """
    Get all celebrities from the database (Admin Only)
    
    Returns:
    {
        "success": true,
        "celebrities": [...]
    }
    """
    db_session = SessionLocal()
    try:
        celebrities = db_session.query(Celebrity).all()
        return jsonify({
            "success": True,
            "celebrities": [celebrity_to_dict(celebrity) for celebrity in celebrities]
        })
    except Exception as e:
        logging.error(f"Error getting all celebrities: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve celebrities"
        }), 500
    finally:
        db_session.close()

@app.route('/api/celebrities/<int:celebrity_id>', methods=['GET'])
def get_celebrity(celebrity_id):
    """
    Get a specific celebrity by ID
    
    Returns:
    {
        "success": true,
        "celebrity": {...}
    }
    """
    db_session = SessionLocal()
    try:
        celebrity = db_session.query(Celebrity).filter(Celebrity.id == celebrity_id).first()
        if not celebrity:
            return jsonify({
                "success": False,
                "error": "Celebrity not found"
            }), 404
            
        return jsonify({
            "success": True,
            "celebrity": celebrity_to_dict(celebrity)
        })
    except Exception as e:
        logging.error(f"Error getting celebrity {celebrity_id}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve celebrity"
        }), 500
    finally:
        db_session.close()

@app.route('/api/celebrity/<int:celebrity_id>', methods=['PUT'])
@require_admin
def update_celebrity_admin(celebrity_id):
    """
    Update a specific celebrity (Admin Only)
    
    Expected JSON payload:
    {
        "nickname": "...",
        "first_name": "...",
        "last_name": "...",
        "age": "...",
        "date_of_birth": "...",
        "description": "...",
        "images": [...],
        "known_for": [...],
        "fictional_character": boolean,
        "actor_name": "...",
        "from_work": "...",
        "instagram": "...",
        "twitter": "...",
        "facebook": "..."
    }
    
    Returns:
    {
        "success": true,
        "celebrity": {...},
        "message": "Celebrity updated successfully"
    }
    """
    db_session = SessionLocal()
    try:
        celebrity = db_session.query(Celebrity).filter(Celebrity.id == celebrity_id).first()
        if not celebrity:
            return jsonify({
                "success": False,
                "error": "Celebrity not found"
            }), 404
        
        data = request.get_json()
        if not data:
            return jsonify({
                "success": False,
                "error": "No data provided"
            }), 400
        
        # Update fields that are provided in the request
        updatable_fields = [
            'nickname', 'first_name', 'last_name', 'age', 'date_of_birth',
            'description', 'images', 'known_for', 'fictional_character',
            'actor_name', 'from_work', 'instagram', 'twitter', 'facebook'
        ]
        
        updated_fields = []
        for field in updatable_fields:
            if field in data:
                setattr(celebrity, field, data[field])
                updated_fields.append(field)
        
        if updated_fields:
            db_session.commit()
            logging.info(f"Updated celebrity {celebrity_id}: {updated_fields}")
            return jsonify({
                "success": True,
                "celebrity": celebrity_to_dict(celebrity),
                "message": f"Celebrity updated successfully. Updated fields: {', '.join(updated_fields)}"
            })
        else:
            return jsonify({
                "success": False,
                "error": "No valid fields provided for update"
            }), 400
            
    except Exception as e:
        db_session.rollback()
        logging.error(f"Error updating celebrity {celebrity_id}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to update celebrity"
        }), 500
    finally:
        db_session.close()

@app.route('/api/celebrity/<int:celebrity_id>', methods=['DELETE'])
@require_admin
def delete_celebrity(celebrity_id):
    """
    Delete a specific celebrity (Admin Only)
    
    Returns:
    {
        "success": true,
        "message": "Celebrity deleted successfully"
    }
    """
    db_session = SessionLocal()
    try:
        celebrity = db_session.query(Celebrity).filter(Celebrity.id == celebrity_id).first()
        if not celebrity:
            return jsonify({
                "success": False,
                "error": "Celebrity not found"
            }), 404
        
        celebrity_name = f"{celebrity.first_name} {celebrity.last_name}"
        db_session.delete(celebrity)
        db_session.commit()
        
        logging.info(f"Deleted celebrity {celebrity_id}: {celebrity_name}")
        return jsonify({
            "success": True,
            "message": f"Celebrity '{celebrity_name}' deleted successfully"
        })
        
    except Exception as e:
        db_session.rollback()
        logging.error(f"Error deleting celebrity {celebrity_id}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to delete celebrity"
        }), 500
    finally:
        db_session.close()

@app.route('/api/search', methods=['GET'])
def search_celebrities():
    """
    Search for celebrities by name (database search, not AI)
    
    Query parameters:
    - q: search query
    
    Returns:
    {
        "success": true,
        "celebrities": [...],
        "query": "search term"
    }
    """
    try:
        query = request.args.get('q', '').strip()
        if not query:
            return jsonify({
                "success": False,
                "error": "Missing 'q' query parameter"
            }), 400
        
        # Search in first name, last name, and nickname
        db_session = SessionLocal()
        try:
            search_pattern = f"%{query}%"
            celebrities = db_session.query(Celebrity).filter(
                (Celebrity.first_name.ilike(search_pattern)) |
                (Celebrity.last_name.ilike(search_pattern)) |
                (Celebrity.nickname.ilike(search_pattern))
            ).all()
            
            return jsonify({
                "success": True,
                "celebrities": [celebrity_to_dict(celebrity) for celebrity in celebrities],
                "query": query
            })
        finally:
            db_session.close()
    except Exception as e:
        logging.error(f"Error searching celebrities: {e}")
        return jsonify({
            "success": False,
            "error": "Search failed"
        }), 500

@app.route('/api/celebrities/<int:celebrity_id>/update', methods=['POST'])
def update_celebrity_by_id(celebrity_id):
    """
    Force update a celebrity's information by searching for fresh data
    
    Expected JSON payload (optional):
    {
        "search_query": "custom search query" // if not provided, uses celebrity name
    }
    
    Returns:
    {
        "success": true,
        "celebrity": {...},
        "message": "update message",
        "updated": boolean
    }
    """
    db_session = SessionLocal()
    try:
        # Get existing celebrity
        existing_celebrity = db_session.query(Celebrity).filter(Celebrity.id == celebrity_id).first()
        if not existing_celebrity:
            return jsonify({
                "success": False,
                "error": "Celebrity not found"
            }), 404
        
        # Get search query from request or use celebrity name
        data = request.get_json() if request.is_json else {}
        search_query = data.get('search_query')
        if not search_query:
            search_query = f"{existing_celebrity.first_name} {existing_celebrity.last_name}".strip()
        
        logging.info(f"Force updating celebrity {celebrity_id} with query: {search_query}")
        
        # Use the starfinder agent to get fresh information
        agent_response = starfinder(search_query, system_prompt, tools)
        
        if not agent_response:
            return jsonify({
                "success": False,
                "error": "No response from AI agent"
            }), 500
        
        # Parse new celebrity information
        fresh_info = parse_celebrity_info_safe(agent_response)
        
        if not fresh_info or not fresh_info.first_name:
            return jsonify({
                "success": False,
                "error": "No valid celebrity information found"
            }), 400
        
        # Update the celebrity with fresh information
        updated_celebrity, was_updated, update_message = update_celebrity_info(
            existing_celebrity, fresh_info, db_session
        )
        
        response_message = "Celebrity information refreshed"
        if was_updated:
            response_message += f" - {update_message}"
        else:
            response_message += " - No new information found"
        
        return jsonify({
            "success": True,
            "celebrity": celebrity_to_dict(updated_celebrity),
            "message": response_message,
            "updated": was_updated
        })
        
    except Exception as e:
        session.rollback()
        logging.error(f"Error updating celebrity {celebrity_id}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to update celebrity information"
        }), 500
    finally:
        session.close()

@app.route('/api/celebrities/cleanup-images', methods=['POST'])
def cleanup_all_celebrity_images():
    """
    Clean up duplicate and invalid images for all celebrities in the database
    
    Returns:
    {
        "success": true,
        "cleaned_count": number,
        "total_duplicates_removed": number,
        "celebrities_affected": [...]
    }
    """
    db_session = SessionLocal()
    try:
        # Get all celebrities
        celebrities = db_session.query(Celebrity).all()
        
        cleaned_count = 0
        total_duplicates_removed = 0
        celebrities_affected = []
        
        for celebrity in celebrities:
            original_count = len(celebrity.images or [])
            cleaned_images, duplicates_removed = clean_celebrity_images(celebrity)
            
            if duplicates_removed > 0:
                celebrity.images = cleaned_images
                cleaned_count += 1
                total_duplicates_removed += duplicates_removed
                celebrities_affected.append({
                    "id": celebrity.id,
                    "name": f"{celebrity.first_name} {celebrity.last_name}",
                    "original_images": original_count,
                    "cleaned_images": len(cleaned_images),
                    "duplicates_removed": duplicates_removed
                })
                
                logging.info(f"Cleaned {celebrity.first_name} {celebrity.last_name}: {original_count} → {len(cleaned_images)} images")
        
        if cleaned_count > 0:
            db_session.commit()
            logging.info(f"Image cleanup completed: {cleaned_count} celebrities cleaned, {total_duplicates_removed} duplicates removed")
        else:
            logging.info("No duplicate images found to clean up")
        
        return jsonify({
            "success": True,
            "cleaned_count": cleaned_count,
            "total_duplicates_removed": total_duplicates_removed,
            "celebrities_affected": celebrities_affected,
            "message": f"Cleaned up {total_duplicates_removed} duplicate images from {cleaned_count} celebrities"
        })
        
    except Exception as e:
        db_session.rollback()
        logging.error(f"Error cleaning up celebrity images: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to cleanup celebrity images"
        }), 500
    finally:
        db_session.close()

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "message": "Celebrity Chatbot API is running"
    })

@app.route('/', methods=['GET'])
def index():
    """Root endpoint - basic API information"""
    return jsonify({
        "name": "Celebrity Chatbot API with Admin Management",
        "version": "1.1.0",
        "endpoints": {
            "public": {
                "search_celebrity": "/api/celebrity [POST]",
                "search_database": "/api/search?q=<query> [GET]",
                "get_celebrity": "/api/celebrities/<id> [GET]",
                "chat": "/api/chat [POST]",
                "health": "/api/health [GET]"
            },
            "admin": {
                "login": "/api/login [POST]",
                "logout": "/api/logout [POST]",
                "check_auth": "/api/check-auth [GET]",
                "all_celebrities": "/api/celebrities [GET] (protected)",
                "update_celebrity": "/api/celebrity/<id> [PUT] (protected)",
                "delete_celebrity": "/api/celebrity/<id> [DELETE] (protected)",
                "force_update": "/api/celebrities/<id>/update [POST]",
                "cleanup_images": "/api/celebrities/cleanup-images [POST]"
            }
        }
    })

# Create database tables
try:
    Base.metadata.create_all(bind=engine)
    logging.info("Database tables created successfully")
except Exception as e:
    logging.error(f"Failed to create database tables: {e}")

# This module is imported by the root app.py file
# The Flask app is started from there