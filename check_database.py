#!/usr/bin/env python3
"""
Simple database check script for Celebrity Chatbot
"""

import sys
import os
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

def main():
    """Check database status"""
    print("🔍 Checking Celebrity Chatbot Database...")
    print("=" * 50)
    
    try:
        # Check if .env exists
        env_path = project_root / ".env"
        if not env_path.exists():
            print("❌ No .env file found!")
            print("📋 Please copy .env.example to .env and configure your database")
            return False
            
        # Load environment
        from dotenv import load_dotenv
        load_dotenv()
        
        database_url = os.getenv("DATABASE_URL")
        if not database_url:
            print("❌ DATABASE_URL not configured in .env file")
            return False
        
        print(f"✅ Database URL configured: {database_url[:30]}...")
        
        # Import database components
        from app.models.models import Base, engine, Celebrity, SessionLocal
        
        # Create tables if they don't exist
        print("🗄️  Creating/verifying database tables...")
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created/verified")
        
        # Test connection and query
        session = SessionLocal()
        try:
            count = session.query(Celebrity).count()
            print(f"✅ Database connection successful!")
            print(f"📊 Current celebrities in database: {count}")
            
            # Show table structure
            from sqlalchemy import inspect
            inspector = inspect(engine)
            if 'celebrities' in inspector.get_table_names():
                columns = inspector.get_columns('celebrities')
                column_names = [col['name'] for col in columns]
                print(f"📋 Table columns: {len(column_names)} columns")
                print(f"   Columns: {', '.join(column_names[:8])}{'...' if len(column_names) > 8 else ''}")
                
                # Check for required columns
                required = ['id', 'first_name', 'last_name', 'description']
                missing = [col for col in required if col not in column_names]
                if missing:
                    print(f"⚠️  Missing required columns: {missing}")
                else:
                    print("✅ All required columns present")
            
            session.close()
            return True
            
        except Exception as e:
            print(f"❌ Database query failed: {e}")
            session.close()
            return False
            
    except Exception as e:
        print(f"❌ Database check failed: {e}")
        return False

if __name__ == "__main__":
    success = main()
    print("=" * 50)
    if success:
        print("🎉 Database is ready for Celebrity Chatbot!")
        print("🚀 You can start the application now")
    else:
        print("❌ Database setup needs attention")
        print("💡 Check your .env file and database configuration")
    
    sys.exit(0 if success else 1)