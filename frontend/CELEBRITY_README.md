# Celebrity Chat Frontend

A modern React application for interacting with celebrities through an AI-powered chatbot interface.

## Features

- 🎨 **Modern Design**: Clean, responsive UI with Tailwind CSS
- 🌙 **Dark Mode**: Toggle between light and dark themes
- 💬 **Chat Interface**: Interactive chat to discover celebrity information
- 🖼️ **Celebrity Gallery**: Browse all discovered celebrities
- 📱 **Responsive**: Works perfectly on desktop, tablet, and mobile
- ⚡ **Fast**: Built with Vite for optimal performance
- 🔌 **Offline Detection**: Shows connection status
- 🎯 **Accessible**: Keyboard navigation and screen reader friendly

## Technology Stack

- **React 18**: Modern React with hooks and functional components
- **Vite**: Lightning-fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Beautiful, customizable icons
- **Context API**: State management for theme and app data

## Getting Started

### Prerequisites

- Node.js 16.0 or higher
- npm package manager

### Installation

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173`

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.jsx      # Navigation and theme toggle
│   ├── ChatInterface.jsx    # Chat input and messaging
│   ├── CelebrityCard.jsx    # Celebrity profile modal
│   ├── CelebrityGrid.jsx    # Gallery view of celebrities
│   └── LoadingSpinner.jsx   # Loading component
├── contexts/           # React contexts
│   └── ThemeContext.jsx     # Dark mode theme management
├── services/           # API and external services
│   └── api.js          # Backend API communication
├── utils/              # Utility functions
│   └── helpers.js      # Common helper functions
├── App.jsx             # Main application component
└── main.jsx            # Application entry point
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Environment Variables

Create a `.env` file with:

```
VITE_API_URL=http://localhost:5000
VITE_APP_NAME=Celebrity Chat
VITE_APP_VERSION=1.0.0
```

## API Integration

The frontend communicates with the Flask backend through the `ApiService` class:

- `POST /chat` - Send chat message and receive celebrity data
- `GET /celebrity` - Fetch all celebrities
- `GET /celebrity/:id` - Get specific celebrity
- `GET /celebrity/search` - Search celebrities

## Building for Production

1. Build the application:

   ```bash
   npm run build
   ```

2. The built files will be in the `dist` directory

3. Serve with any static file server or deploy to Vercel, Netlify, etc.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
