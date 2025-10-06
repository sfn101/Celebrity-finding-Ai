# Celebrity Chatbot

AI-powered celebrity information chatbot with React frontend and Python Flask backend.

## Features

- AI-powered celebrity search and information retrieval
- Real-time web search integration
- PostgreSQL database with auto-update system
- Modern React frontend with dark mode
- Admin panel for content management
- Support for real celebrities and fictional characters

## Quick Start

### Backend

```bash
# Install dependencies
uv sync

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Initialize database
uv run python init_database.py

# Start backend
./start_backend.sh
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Access

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Admin Credentials

- Username: admin
- Password: supersecretpassword

## Environment Variables Required

- DATABASE_URL
- LLM_API_KEY
- LLM_API_BASE_URL
- TAVILY_API_KEY
