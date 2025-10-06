#!/usr/bin/env bash

# Celebrity Chatbot Backend Startup Script

# Set colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Celebrity Chatbot Backend...${NC}"
echo

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating from template...${NC}"
    cp .env.example .env
    echo -e "${RED}❌ Please configure your environment variables in .env file before running the application.${NC}"
    echo "Required variables:"
    echo "  - DATABASE_URL"
    echo "  - LLM_API_KEY" 
    echo "  - LLM_API_BASE_URL"
    echo "  - TAVILY_API_KEY"
    exit 1
fi

# Check if uv is installed
if ! command -v uv &> /dev/null; then
    echo -e "${RED}❌ uv is not installed. Please install it first: https://github.com/astral-sh/uv${NC}"
    exit 1
fi

# Sync dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
uv sync

# Test setup
echo -e "${YELLOW}🧪 Testing setup...${NC}"
if uv run python app/tests/test_setup.py; then
    echo -e "${GREEN}✅ Setup test passed!${NC}"
else
    echo -e "${RED}❌ Setup test failed. Please check your configuration.${NC}"
    exit 1
fi

echo
echo -e "${GREEN}🎉 Starting Flask application...${NC}"
echo -e "${YELLOW}📍 API will be available at: http://localhost:5000${NC}"
echo -e "${YELLOW}📋 API documentation: see BACKEND_README.md${NC}"
echo -e "${YELLOW}🛑 Press Ctrl+C to stop${NC}"
echo

# Start the application
uv run python app.py