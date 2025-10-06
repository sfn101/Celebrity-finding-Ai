// Simple connection test for Celebrity Chatbot
// This file can be used to test if frontend can connect to backend

import { healthCheck, getApiInfo } from './apiService.js';

export const testConnection = async () => {
  try {
    console.log('🔗 Testing connection to Celebrity Chatbot Backend...');

    // Test health endpoint only - most reliable test
    const health = await healthCheck();
    console.log('✅ Health check passed:', health);

    // If health check passes, connection is good
    return {
      success: true,
      message: 'Backend connection successful!',
      health,
    };
  } catch (error) {
    console.error('❌ Backend connection failed:', error);
    return {
      success: false,
      message:
        'Failed to connect to backend. Make sure the Flask server is running on http://localhost:5000',
      error: error.message,
    };
  }
};

// Connection test function is available for manual testing
// To test: import { testConnection } from './connectionTest.js'; testConnection();
