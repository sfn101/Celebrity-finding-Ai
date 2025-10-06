# Celebrity Chatbot Backend API

A Flask-based REST API for a celebrity information chatbot that uses AI to search for and store celebrity information.

## Features

- **AI-Powered Celebrity Search**: Uses the `starfinder` agent with web search capabilities to find celebrity information
- **Database Storage**: Stores celebrity information in PostgreSQL with SQLAlchemy
- **REST API**: Provides clean REST endpoints for frontend integration
- **CORS Support**: Configured for cross-origin requests
- **Error Handling**: Comprehensive error handling with JSON responses

## API Endpoints

### `POST /api/chat`
Chat with the AI agent to search for celebrity information.

**Request:**
```json
{
  "message": "Tell me about Leonardo DiCaprio"
}
```

**Response:**
```json
{
  "success": true,
  "celebrity": {
    "id": 1,
    "nickname": "Leo",
    "first_name": "Leonardo",
    "last_name": "DiCaprio",
    "age": "49",
    "date_of_birth": "1974-11-11",
    "description": "Academy Award-winning American actor and film producer...",
    "images": ["https://example.com/image1.jpg"],
    "known_for": ["Titanic", "Inception", "The Revenant"],
    "fictional_character": false,
    "actor_name": null,
    "from_work": null,
    "instagram": "https://instagram.com/leonardodicaprio",
    "twitter": null,
    "facebook": null
  },
  "message": "Celebrity information retrieved and saved"
}
```

### `GET /api/celebrities`
Get all celebrities from the database.

**Response:**
```json
{
  "success": true,
  "celebrities": [...]
}
```

### `GET /api/celebrities/<id>`
Get a specific celebrity by ID.

**Response:**
```json
{
  "success": true,
  "celebrity": {...}
}
```

### `GET /api/search?q=<query>`
Search celebrities in the database by name.

**Response:**
```json
{
  "success": true,
  "celebrities": [...],
  "query": "search term"
}
```

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "message": "Celebrity Chatbot API is running"
}
```

## Setup

1. **Install Dependencies**
   ```bash
   uv sync
   ```

2. **Environment Configuration**
   Copy `.env.example` to `.env` and configure your environment variables:
   ```bash
   cp .env.example .env
   ```
   
   Required environment variables:
   - `DATABASE_URL`: PostgreSQL connection string
   - `LLM_API_KEY`: API key for your LLM provider
   - `LLM_API_BASE_URL`: Base URL for your LLM API
   - `TAVILY_API_KEY`: API key for Tavily search service

3. **Database Setup**
   The application will automatically create the required database tables when it starts.

4. **Run the Application**
   ```bash
   uv run python app.py
   ```
   
   The API will be available at `http://localhost:5000`

## Project Structure

```
openai_pj/
├── app.py                 # Main Flask application
├── app/
│   ├── models/
│   │   └── models.py     # Database models (Celebrity, SessionLocal)
│   ├── services/
│   │   └── agent.py      # AI agent functionality (starfinder, parse_celebrity_info)
│   └── routes/           # Route blueprints (optional modular approach)
├── test_setup.py         # Setup verification script
└── .env.example          # Environment configuration template
```

## Testing

Run the setup test to verify everything is configured correctly:
```bash
uv run python test_setup.py
```

## Dependencies

- **Flask**: Web framework
- **SQLAlchemy**: Database ORM
- **PostgreSQL**: Database (via psycopg2-binary)
- **OpenAI**: LLM integration
- **Pydantic**: Data validation
- **Tavily**: Web search API
- **python-dotenv**: Environment variable management

## Error Handling

All endpoints return consistent JSON error responses:
```json
{
  "success": false,
  "error": "Error description"
}
```

HTTP status codes are used appropriately:
- `200`: Success
- `400`: Bad Request (missing parameters, validation errors)
- `404`: Not Found (celebrity not found)
- `500`: Internal Server Error (database errors, AI service errors)

## AI Agent Integration

The backend integrates with the existing `agent.py` module which provides:
- `starfinder()`: Main AI agent function that processes user queries
- `parse_celebrity_info()`: Parses AI responses into structured celebrity data
- Web search capabilities via Tavily API
- Support for both real and fictional celebrities