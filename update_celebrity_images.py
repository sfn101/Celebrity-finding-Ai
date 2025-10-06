#!/usr/bin/env python3
"""
Utility script to update image links for all existing celebrities in the database
"""

import os
import sys
import time
from dotenv import load_dotenv

# Add app to path to import models and services
sys.path.append(os.path.dirname(__file__))

from app.models.models import Celebrity, SessionLocal
from app.services.agent import starfinder, parse_celebrity_info_safe, system_prompt, tools
import logging

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def update_celebrity_images(celebrity, session):
    """Update images for a single celebrity"""
    search_query = f"{celebrity.first_name} {celebrity.last_name}".strip()
    
    try:
        logging.info(f"Updating images for: {search_query}")
        
        # Get fresh information from agent
        agent_response = starfinder(search_query, system_prompt, tools)
        
        if not agent_response:
            logging.warning(f"No agent response for {search_query}")
            return False, "No agent response"
        
        # Parse new information
        fresh_info = parse_celebrity_info_safe(agent_response)
        
        if not fresh_info or not fresh_info.images:
            logging.info(f"No new images found for {search_query}")
            return False, "No new images found"
        
        # Update images
        existing_images = set(celebrity.images or [])
        new_images = set(fresh_info.images)
        fresh_images = new_images - existing_images
        
        if fresh_images:
            updated_images = list(celebrity.images or [])
            updated_images.extend(list(fresh_images))
            celebrity.images = updated_images
            
            session.commit()
            
            logging.info(f"Added {len(fresh_images)} new images for {search_query}")
            return True, f"Added {len(fresh_images)} new images"
        else:
            logging.info(f"No new images found for {search_query}")
            return False, "No new unique images found"
            
    except Exception as e:
        logging.error(f"Error updating {search_query}: {e}")
        session.rollback()
        return False, f"Error: {str(e)}"

def update_all_celebrities(limit=None, delay=2):
    """
    Update images for all celebrities in the database
    
    Args:
        limit: Maximum number of celebrities to update (None for all)
        delay: Delay in seconds between updates to avoid rate limiting
    """
    
    # Load environment
    load_dotenv()
    
    session = SessionLocal()
    
    try:
        # Get all celebrities
        query = session.query(Celebrity)
        if limit:
            query = query.limit(limit)
        
        celebrities = query.all()
        
        if not celebrities:
            logging.info("No celebrities found in database")
            return
        
        logging.info(f"Found {len(celebrities)} celebrities to update")
        
        updated_count = 0
        failed_count = 0
        
        for i, celebrity in enumerate(celebrities, 1):
            logging.info(f"Processing {i}/{len(celebrities)}: {celebrity.first_name} {celebrity.last_name}")
            
            success, message = update_celebrity_images(celebrity, session)
            
            if success:
                updated_count += 1
            else:
                failed_count += 1
            
            logging.info(f"Result: {message}")
            
            # Add delay to avoid rate limiting (except for the last one)
            if i < len(celebrities):
                logging.info(f"Waiting {delay} seconds before next update...")
                time.sleep(delay)
        
        logging.info(f"Update completed! Updated: {updated_count}, Failed: {failed_count}")
        
    except Exception as e:
        logging.error(f"Error in update process: {e}")
    finally:
        session.close()

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Update image links for celebrities in database")
    parser.add_argument("--limit", type=int, help="Limit number of celebrities to update")
    parser.add_argument("--delay", type=int, default=2, help="Delay between updates in seconds")
    parser.add_argument("--dry-run", action="store_true", help="Preview what would be updated without making changes")
    
    args = parser.parse_args()
    
    if args.dry_run:
        logging.info("DRY RUN MODE - No changes will be made")
        # In dry run, we would show what celebrities exist but not update them
        session = SessionLocal()
        try:
            celebrities = session.query(Celebrity).all()
            logging.info(f"Found {len(celebrities)} celebrities in database:")
            for celebrity in celebrities:
                current_images = len(celebrity.images or [])
                logging.info(f"- {celebrity.first_name} {celebrity.last_name}: {current_images} current images")
        finally:
            session.close()
    else:
        update_all_celebrities(limit=args.limit, delay=args.delay)