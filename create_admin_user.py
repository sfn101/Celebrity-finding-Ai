#!/usr/bin/env python3
"""
Script to create the admin user in the database
This script should be run after creating the database tables
"""

from werkzeug.security import generate_password_hash
from app.models.models import User, SessionLocal, Base, engine
from datetime import datetime

def create_admin_user():
    """Create the admin user in the database"""
    print("🔧 Creating admin user...")
    
    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)
    
    # Create database session
    db_session = SessionLocal()
    
    try:
        # Check if admin user already exists
        existing_admin = db_session.query(User).filter(User.username == 'admin').first()
        
        if existing_admin:
            print("⚠️  Admin user already exists!")
            print(f"   Username: {existing_admin.username}")
            print(f"   Is Admin: {existing_admin.is_admin}")
            print(f"   Created: {existing_admin.created_at}")
            
            # Update to ensure they are admin
            if not existing_admin.is_admin:
                existing_admin.is_admin = True
                db_session.commit()
                print("✅ Updated existing user to admin status")
            return True
        
        # Create new admin user
        admin_user = User(
            username='admin',
            password_hash=generate_password_hash('supersecretpassword'),
            is_admin=True,
            created_at=datetime.utcnow()
        )
        
        db_session.add(admin_user)
        db_session.commit()
        
        print("✅ Admin user created successfully!")
        print("   Username: admin")
        print("   Password: supersecretpassword")
        print("   Is Admin: True")
        
        return True
        
    except Exception as e:
        print(f"❌ Failed to create admin user: {e}")
        db_session.rollback()
        return False
        
    finally:
        db_session.close()

def list_all_users():
    """List all users in the database"""
    print("\n👥 Current users in database:")
    
    db_session = SessionLocal()
    try:
        users = db_session.query(User).all()
        
        if not users:
            print("   No users found")
            return
        
        for user in users:
            print(f"   ID: {user.id}")
            print(f"   Username: {user.username}")
            print(f"   Is Admin: {user.is_admin}")
            print(f"   Created: {user.created_at}")
            if user.last_login:
                print(f"   Last Login: {user.last_login}")
            print("   " + "-" * 30)
            
    except Exception as e:
        print(f"❌ Failed to list users: {e}")
        
    finally:
        db_session.close()

if __name__ == "__main__":
    print("🚀 Setting up admin user for Celebrity Chatbot")
    print("=" * 50)
    
    success = create_admin_user()
    if success:
        list_all_users()
        print("\n✅ Admin setup complete!")
        print("\n💡 You can now login with:")
        print("   Username: admin")
        print("   Password: supersecretpassword")
    else:
        print("\n❌ Admin setup failed!")
        exit(1)