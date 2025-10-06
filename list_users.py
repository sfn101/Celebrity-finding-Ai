#!/usr/bin/env python3
"""
Script to list all users and their admin status
"""

from app.models.models import User, SessionLocal

def list_users():
    """List all users in the database"""
    print("👥 All Users in Database")
    print("=" * 40)
    
    db_session = SessionLocal()
    try:
        users = db_session.query(User).all()
        
        if not users:
            print("   No users found")
            return
        
        for user in users:
            print(f"ID: {user.id}")
            print(f"Username: {user.username}")
            print(f"Is Admin: {'✅ Yes' if user.is_admin else '❌ No'}")
            print(f"Created: {user.created_at}")
            if user.last_login:
                print(f"Last Login: {user.last_login}")
            else:
                print("Last Login: Never")
            print("-" * 40)
            
    except Exception as e:
        print(f"❌ Failed to list users: {e}")
        
    finally:
        db_session.close()

if __name__ == "__main__":
    list_users()