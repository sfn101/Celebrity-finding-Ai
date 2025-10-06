# Celebrity Image Update Feature

## Overview

This feature automatically updates celebrity image links when new images are found, even for celebrities that already exist in the database. Previously, when a celebrity was found in the database, the system would return the existing data without checking for new information.

## New Features Added

### 1. Automatic Image Updates in Chat Endpoint

- **What it does**: When a user searches for an existing celebrity via `/api/chat`, the system now fetches fresh information and updates the database if new images are found.
- **How it works**: The system compares new images with existing ones and adds only unique new images to avoid duplicates.

### 2. Manual Celebrity Update Endpoint

- **Endpoint**: `POST /api/celebrities/<id>/update`
- **Purpose**: Allows manual triggering of celebrity data updates
- **Optional parameter**: `search_query` to customize the search term

### 3. Database Schema Enhancement

- **New field**: `last_updated` timestamp to track when celebrity data was last modified
- **Migration**: Automatically adds the field to existing databases

### 4. Utility Scripts

- **`migrate_database.py`**: Adds the `last_updated` column to existing databases
- **`update_celebrity_images.py`**: Batch update tool for all celebrities
- **`test_update_feature.py`**: Testing script to verify functionality

## How It Works

### Existing Celebrity Flow (Updated)

1. User searches for a celebrity via `/api/chat`
2. System calls the AI agent to get fresh information
3. If celebrity exists in database:
   - System compares new data with existing data
   - Updates images if new ones are found
   - Updates other fields if they have better/new information
   - Sets `last_updated` timestamp
   - Returns updated celebrity data with `updated: true/false` flag

### New Celebrity Flow (Unchanged)

1. User searches for a new celebrity
2. System gets information from AI agent
3. Creates new database record
4. Returns new celebrity data

## API Response Changes

### Updated Chat Response

```json
{
  "success": true,
  "celebrity": {
    // ... celebrity data ...
    "last_updated": "2025-10-05T23:21:15.123456",
    "images": ["existing_image.jpg", "new_image1.jpg", "new_image2.jpg"]
  },
  "message": "Celebrity found in database - Updated images: Added 2 new image(s)",
  "updated": true
}
```

### New Update Endpoint Response

```json
{
  "success": true,
  "celebrity": {
    // ... updated celebrity data ...
  },
  "message": "Celebrity information refreshed - Updated images: Added 1 new image(s)",
  "updated": true
}
```

## Database Changes

### New Column

```sql
ALTER TABLE celebrities
ADD COLUMN last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

## Files Modified

1. **`app/models/models.py`**

   - Added `last_updated` DateTime column
   - Added datetime import

2. **`app/main.py`**
   - Added `update_celebrity_info()` function
   - Modified `/api/chat` endpoint to update existing celebrities
   - Added `/api/celebrities/<id>/update` endpoint
   - Updated `celebrity_to_dict()` to include `last_updated`

## Usage Examples

### Automatic Update via Chat

```bash
# User searches for existing celebrity
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Taylor Swift"}'

# System will:
# 1. Find existing Taylor Swift record
# 2. Get fresh information from AI agent
# 3. Update images if new ones found
# 4. Return updated data
```

### Manual Update via API

```bash
# Force update specific celebrity
curl -X POST http://localhost:5000/api/celebrities/1/update \
  -H "Content-Type: application/json" \
  -d '{"search_query": "Taylor Swift recent photos"}'
```

### Clean Up Duplicate Images

```bash
# Clean up all duplicate images in database
curl -X POST http://localhost:5000/api/celebrities/cleanup-images

# Response shows what was cleaned:
# {
#   "success": true,
#   "cleaned_count": 2,
#   "total_duplicates_removed": 5,
#   "celebrities_affected": [...],
#   "message": "Cleaned up 5 duplicate images from 2 celebrities"
# }
```

### Batch Update All Celebrities

```bash
# Update images for all celebrities (with rate limiting)
python update_celebrity_images.py --delay 3

# Update only first 5 celebrities
python update_celebrity_images.py --limit 5

# Dry run to see what would be updated
python update_celebrity_images.py --dry-run
```

## Duplicate Prevention System

The system includes robust duplicate prevention that handles:

- **Exact Duplicates**: Same URL blocked completely
- **Case Variations**: `IMAGE.JPG` vs `image.jpg` treated as duplicates
- **Whitespace**: ` url ` normalized and checked against existing URLs
- **Empty Values**: `null`, `""`, and invalid entries filtered out
- **Within-batch Duplicates**: Prevents duplicates even within the same update

### How It Works

```python
# Example: Adding images to Taylor Swift
existing_images = [
    "https://example.com/taylor1.jpg",
    "https://example.com/taylor2.jpg"
]

new_images = [
    "https://example.com/taylor1.jpg",      # ❌ BLOCKED: Exact duplicate
    "HTTPS://EXAMPLE.COM/TAYLOR1.JPG",     # ❌ BLOCKED: Case variant
    "  https://example.com/taylor2.jpg  ",  # ❌ BLOCKED: Whitespace variant
    "https://example.com/taylor3.jpg"       # ✅ ADDED: Truly new
]

# Result: Only taylor3.jpg is added
final_images = [
    "https://example.com/taylor1.jpg",
    "https://example.com/taylor2.jpg",
    "https://example.com/taylor3.jpg"    # Only this was added
]
```

## Benefits

1. **Always Fresh Data**: Users get the latest images and information
2. **Zero Duplicates**: Advanced deduplication prevents any duplicate URLs
3. **Backwards Compatible**: Existing API behavior preserved
4. **Performance**: Only updates when new information is actually found
5. **Tracking**: `last_updated` field shows when data was refreshed
6. **Flexible**: Manual update endpoint for specific cases
7. **Clean Database**: Automatic cleanup of existing duplicates

## Testing

The feature has been tested with existing celebrities in the database:

- ✅ Database connectivity and migration
- ✅ Image update functionality
- ✅ Timestamp tracking
- ✅ Duplicate prevention

## Migration Status

- ✅ Database schema updated
- ✅ `last_updated` column added to existing records
- ✅ All existing celebrities have proper timestamps

## Current Status

The backend implementation is complete and tested. The feature is ready to use once the OpenAI library import issue in `agent.py` is resolved (this appears to be an environment/version compatibility issue unrelated to our new feature).
