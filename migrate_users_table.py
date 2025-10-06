#!/usr/bin/env python3
"""
Migration script to update the users table with missing columns
"""

from sqlalchemy import text
from app.models.models import engine, SessionLocal
import logging

def migrate_users_table():
    """Add missing columns to users table"""
    print("🔧 Migrating users table...")
    
    db_session = SessionLocal()
    
    try:
        # Check if last_login column exists
        result = db_session.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users' AND column_name='last_login'
        """))
        
        if not result.fetchone():
            print("   Adding last_login column...")
            db_session.execute(text("""
                ALTER TABLE users 
                ADD COLUMN last_login TIMESTAMP
            """))
            db_session.commit()
            print("✅ Added last_login column")
        else:
            print("   last_login column already exists")
        
        print("✅ Users table migration complete")
        return True
        
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        db_session.rollback()
        return False
        
    finally:
        db_session.close()

if __name__ == "__main__":
    print("🚀 Migrating Users Table")
    print("=" * 30)
    
    success = migrate_users_table()
    if success:
        print("\n✅ Migration successful!")
    else:
        print("\n❌ Migration failed!")
        exit(1)