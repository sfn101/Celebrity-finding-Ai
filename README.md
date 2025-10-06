# Celebrity Chatbot - Complete Full-Stack Application

A modern, AI-powered celebrity information chatbot with React frontend and Python Flask backend.

## 🌟 Features

- **AI-Powered Search**: Uses advanced language models to find celebrity information
- **Web Search Integration**: Leverages Tavily API for real-time information
- **Database Storage**: PostgreSQL with SQLAlchemy for data persistence
- **Auto-Update System**: Automatically updates celebrity images and information when new data is found
- **Modern UI**: Responsive React frontend with dark mode support
- **REST API**: Clean, well-documented backend API
- **Real & Fictional**: Supports both real celebrities and fictional characters

## 🏗️ Architecture

```
┌─────────────────┐    HTTP/REST    ┌──────────────────┐    SQL    ┌──────────────┐
│   React         │ ──────────────> │   Flask          │ ────────> │ PostgreSQL   │
│   Frontend      │                 │   Backend        │           │ Database     │
│                 │                 │                  │           │              │
│ • Modern UI     │                 │ • AI Agent       │           │ • Celebrity  │
│ • Dark Mode     │                 │ • Web Search     │           │   Data       │
│ • Celebrity     │                 │ • Data Storage   │           │ • Images     │
│   Cards         │                 │ • REST API       │           │ • Metadata   │
└─────────────────┘                 └──────────────────┘           └──────────────┘
```

## 🚀 Quick Start

### 1. Backend Setup

```bash
# Clone and navigate to project
cd openai_pj

# Copy environment template
cp .env.example .env

# Edit .env with your API keys:
# - DATABASE_URL (PostgreSQL connection string)
# - LLM_API_KEY (Your LLM provider key)
# - LLM_API_BASE_URL (Your LLM provider URL)
# - TAVILY_API_KEY (Tavily search API key)

# Install dependencies
uv sync

# Start the backend
./start_backend.sh
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Access the Application

- **Frontend**: http://localhost:5173 (React dev server)
- **Backend API**: http://localhost:5000 (Flask server)
- **API Documentation**: See `app/docs/BACKEND_README.md`

## 📁 Project Structure

```
openai_pj/
├── app.py                    # 🚀 Backend entry point
├── run_tests.py             # 🧪 Test runner
├── start_backend.sh         # 🚀 Backend startup script
├── PROJECT_STRUCTURE.md     # 📚 Structure documentation
│
├── app/                     # 📁 Backend application
│   ├── main.py             # 🌐 Flask app & routes
│   ├── models/             # 🗄️ Database models
│   ├── services/           # 🤖 AI agent & business logic
│   ├── tests/              # 🧪 Backend tests
│   └── docs/               # 📚 Backend documentation
│
└── frontend/               # ⚛️ React frontend
    ├── src/                # React components
    ├── public/             # Static assets
    └── package.json        # Frontend dependencies
```

## 🧪 Testing

### Backend Tests

```bash
# Run all backend tests
uv run python run_tests.py

# Individual tests
uv run python app/tests/test_setup.py    # Setup verification
uv run python app/tests/test_api.py      # API endpoint tests
```

### Manual API Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Search for celebrity
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Tell me about Albert Einstein"}'
```

## 🔧 Development

### Backend Development

- **Main App**: Edit `app/main.py` for routes and application logic
- **Database**: Modify `app/models/models.py` for schema changes
- **AI Logic**: Update `app/services/agent.py` for AI functionality
- **Tests**: Add tests in `app/tests/`

### Frontend Development

- **Components**: React components in `frontend/src/`
- **Styling**: Modern CSS with utility classes
- **State**: Context API for theme and app state

## 📖 API Documentation

### Key Endpoints

| Method | Endpoint                | Description            |
| ------ | ----------------------- | ---------------------- |
| `POST` | `/api/chat`             | AI celebrity search    |
| `GET`  | `/api/celebrities`      | Get all celebrities    |
| `GET`  | `/api/celebrities/<id>` | Get specific celebrity |
| `GET`  | `/api/search?q=<query>` | Database search        |

**Full API documentation**: See `app/docs/BACKEND_README.md`

## 🛠️ Technology Stack

### Backend

- **Flask** - Web framework
- **SQLAlchemy** - Database ORM
- **PostgreSQL** - Database
- **OpenAI API** - Language model integration
- **Tavily API** - Web search capabilities
- **Pydantic** - Data validation

### Frontend

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Modern CSS** - Styling with utility classes
- **Lucide React** - Icon library

## 🌟 Key Features

### AI-Powered Search

- Natural language celebrity queries
- Web search integration for latest information
- Support for both real and fictional celebrities
- Structured data extraction and storage

### Modern Frontend

- Responsive design for all screen sizes
- Dark/light theme toggle with persistence
- Beautiful celebrity cards with images
- Gallery view of all discovered celebrities
- Smooth animations and loading states

### Robust Backend

- RESTful API design
- Comprehensive error handling
- Database persistence
- CORS support for frontend integration
- Detailed logging for monitoring

## 🔒 Environment Variables

Create a `.env` file with the following variables:

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/celebrity_db

# AI Model API
LLM_API_KEY=your_llm_api_key
LLM_API_BASE_URL=https://your-llm-provider.com/v1

# Search API
TAVILY_API_KEY=your_tavily_api_key

# Optional
FLASK_ENV=development
PORT=5000
```

## 📈 Production Deployment

### Backend Deployment

1. Set up PostgreSQL database
2. Configure production environment variables
3. Use a WSGI server (e.g., Gunicorn)
4. Set up reverse proxy (e.g., Nginx)
5. Configure SSL/HTTPS

### Frontend Deployment

1. Build production bundle: `npm run build`
2. Deploy to static hosting (e.g., Vercel, Netlify)
3. Configure API base URL for production backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Add tests for new functionality
5. Run the test suite: `uv run python run_tests.py`
6. Commit your changes: `git commit -am 'Add feature'`
7. Push to the branch: `git push origin feature-name`
8. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenAI for language model capabilities
- Tavily for web search API
- React team for the amazing frontend framework
- Flask team for the lightweight backend framework

---

**Built with ❤️ for celebrity information discovery**
