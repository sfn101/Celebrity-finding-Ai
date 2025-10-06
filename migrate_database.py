#!/usr/bin/env python3
"""
Database migration script to add the last_updated column to existing Celebrity table
"""

import os
import sys
from datetime import datetime
from dotenv import load_dotenv
from sqlalchemy import create_engine, text, Column, DateTime
from sqlalchemy.exc import SQLAlchemyError

# Add app to path to import models
sys.path.append(os.path.dirname(__file__))

def migrate_database():
    """Add last_updated column to celebrities table if it doesn't exist"""
    
    # Load environment variables
    load_dotenv()
    DATABASE_URL = os.getenv("DATABASE_URL")
    
    if not DATABASE_URL:
        print("Error: DATABASE_URL environment variable not found")
        return False
    
    try:
        # Create engine
        engine = create_engine(DATABASE_URL)
        
        # Check if column already exists
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = 'celebrities' 
                AND column_name = 'last_updated'
            """))
            
            if result.fetchone():
                print("Column 'last_updated' already exists in celebrities table")
                return True
            
            # Add the column
            print("Adding 'last_updated' column to celebrities table...")
            connection.execute(text("""
                ALTER TABLE celebrities 
                ADD COLUMN last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            """))
            
            # Update existing records with current timestamp
            print("Setting last_updated for existing records...")
            connection.execute(text("""
                UPDATE celebrities 
                SET last_updated = CURRENT_TIMESTAMP 
                WHERE last_updated IS NULL
            """))
            
            connection.commit()
            print("Migration completed successfully!")
            return True
            
    except SQLAlchemyError as e:
        print(f"Database error during migration: {e}")
        return False
    except Exception as e:
        print(f"Unexpected error during migration: {e}")
        return False

if __name__ == "__main__":
    print("Starting database migration...")
    success = migrate_database()
    
    if success:
        print("Migration completed successfully!")
        sys.exit(0)
    else:
        print("Migration failed!")
        sys.exit(1)