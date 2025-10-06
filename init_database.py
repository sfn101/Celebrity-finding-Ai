#!/usr/bin/env python3
"""
Database initialization script for Celebrity Chatbot
This script creates the database tables and verifies the setup.
"""

import sys
import os
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

def check_env_file():
    """Check if .env file exists and has required variables"""
    env_path = project_root / ".env"
    if not env_path.exists():
        print("❌ No .env file found!")
        print("📋 Creating .env from template...")
        
        # Copy from template
        template_path = project_root / ".env.example" 
        if template_path.exists():
            import shutil
            shutil.copy(template_path, env_path)
            print("✅ Created .env file from template")
            print("⚠️  Please edit .env file with your actual database credentials!")
            return False
        else:
            print("❌ No .env.example template found!")
            return False
    return True

def check_database_url():
    """Check if DATABASE_URL is properly configured"""
    from dotenv import load_dotenv
    load_dotenv()
    
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        print("❌ DATABASE_URL not found in environment variables!")
        print("📋 Please set DATABASE_URL in your .env file")
        print("Example: DATABASE_URL=postgresql://user:password@localhost:5432/celebrity_db")
        return False
    
    print(f"✅ DATABASE_URL found: {database_url[:50]}...")
    return True

def create_database_tables():
    """Create database tables"""
    try:
        from app.models.models import Base, engine, Celebrity, User
        
        print("🗄️  Creating database tables...")
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        
        print("✅ Database tables created successfully!")
        
        # Test database connection
        from app.models.models import SessionLocal
        session = SessionLocal()
        
        # Check if tables exist by querying
        try:
            count = session.query(Celebrity).count()
            print(f"✅ Database connection successful! Found {count} celebrities in database.")
            session.close()
            return True
        except Exception as e:
            print(f"❌ Database query failed: {e}")
            session.close()
            return False
            
    except Exception as e:
        print(f"❌ Failed to create database tables: {e}")
        return False

def verify_table_structure():
    """Verify that both Celebrity and User tables have all required columns"""
    try:
        from app.models.models import Celebrity, User, engine
        from sqlalchemy import inspect
        
        inspector = inspect(engine)
        table_names = inspector.get_table_names()
        
        # Check if celebrities table exists
        if 'celebrities' not in table_names:
            print("❌ 'celebrities' table does not exist!")
            return False
        
        # Check if users table exists
        if 'users' not in table_names:
            print("❌ 'users' table does not exist!")
            return False
        
        # Get celebrity table columns
        celeb_columns = inspector.get_columns('celebrities')
        celeb_column_names = [col['name'] for col in celeb_columns]
        
        expected_celeb_columns = [
            'id', 'nickname', 'first_name', 'last_name', 'age', 
            'date_of_birth', 'description', 'images', 'known_for',
            'fictional_character', 'actor_name', 'from_work',
            'instagram', 'twitter', 'facebook'
        ]
        
        missing_celeb_columns = [col for col in expected_celeb_columns if col not in celeb_column_names]
        
        if missing_celeb_columns:
            print(f"❌ Missing columns in celebrities table: {missing_celeb_columns}")
            return False
        
        # Get user table columns
        user_columns = inspector.get_columns('users')
        user_column_names = [col['name'] for col in user_columns]
        
        expected_user_columns = [
            'id', 'username', 'password_hash', 'is_admin', 'created_at', 'last_login'
        ]
        
        missing_user_columns = [col for col in expected_user_columns if col not in user_column_names]
        
        if missing_user_columns:
            print(f"❌ Missing columns in users table: {missing_user_columns}")
            return False
        
        print("✅ All required columns exist in celebrities table")
        print(f"📋 Celebrity table columns: {celeb_column_names}")
        print("✅ All required columns exist in users table")
        print(f"📋 User table columns: {user_column_names}")
        return True
        
    except Exception as e:
        print(f"❌ Failed to verify table structure: {e}")
        return False

def main():
    """Main database initialization function"""
    print("🚀 Celebrity Chatbot - Database Initialization")
    print("=" * 60)
    
    # Step 1: Check .env file
    if not check_env_file():
        print("\n⚠️  Please configure your .env file and run this script again.")
        return False
    
    # Step 2: Check database URL
    if not check_database_url():
        return False
    
    # Step 3: Create tables
    if not create_database_tables():
        return False
    
    # Step 4: Verify structure
    if not verify_table_structure():
        return False
    
    print("\n" + "=" * 60)
    print("🎉 Database initialization completed successfully!")
    print("✅ All tables are ready for the Celebrity Chatbot application.")
    
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        print("\n❌ Database initialization failed!")
        print("💡 Common solutions:")
        print("   1. Make sure PostgreSQL is running")
        print("   2. Check your DATABASE_URL in .env file")
        print("   3. Ensure database exists and user has permissions")
        sys.exit(1)
    
    print("\n🚀 You can now start the application with:")
    print("   ./start_backend.sh")
    print("   or")
    print("   uv run python app.py")