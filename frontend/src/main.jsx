import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Debug: Log API URL for verification
console.log('� Frontend starting with API URL:', import.meta.env.VITE_API_URL || 'http://localhost:5000 (default)');

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)