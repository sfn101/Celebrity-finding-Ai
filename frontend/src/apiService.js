// API Service for Celebrity Chatbot Backend
// Handles all communication with the Flask backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiService {
  constructor() {
    this.baseUrl = API_BASE_URL;
    console.log('🔗 ApiService initialized with baseUrl:', this.baseUrl);
  }

  // Generic fetch wrapper with error handling
  async fetchWithErrorHandling(url, options = {}) {
    console.log('🌐 API Request:', options.method || 'GET', url);
    try {
      const response = await fetch(url, {
        credentials: 'include', // Include cookies for session management
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/health`);
  }

  // Chat with AI agent to search for celebrities
  async searchCelebrity(message) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  // Get all celebrities from database (public)
  async getAllCelebrities() {
    return this.fetchWithErrorHandling(
      `${this.baseUrl}/api/celebrities/public`
    );
  }

  // Get all celebrities from database (admin only)
  async getAllCelebritiesAdmin() {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/celebrities`);
  }

  // Get specific celebrity by ID
  async getCelebrity(id) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/celebrities/${id}`);
  }

  // Search celebrities in database
  async searchCelebritiesInDatabase(query) {
    const params = new URLSearchParams({ q: query });
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/search?${params}`);
  }

  // Get API information
  async getApiInfo() {
    return this.fetchWithErrorHandling(`${this.baseUrl}/`);
  }

  // Admin authentication methods
  async adminLogin(username, password) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/login`, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async adminLogout() {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/logout`, {
      method: 'POST',
    });
  }

  async checkAuth() {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/check-auth`);
  }

  // Admin celebrity management methods
  async updateCelebrity(id, celebrityData) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/celebrity/${id}`, {
      method: 'PUT',
      body: JSON.stringify(celebrityData),
    });
  }

  async deleteCelebrity(id) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/celebrity/${id}`, {
      method: 'DELETE',
    });
  }

  // Public celebrity search (non-admin)
  async searchCelebrityByName(name) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/api/celebrity`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }
}

// Create and export a singleton instance
const apiService = new ApiService();

// Export individual methods with proper binding to maintain 'this' context
export const healthCheck = (...args) => apiService.healthCheck(...args);
export const searchCelebrity = (...args) => apiService.searchCelebrity(...args);
export const searchCelebrityByName = (...args) =>
  apiService.searchCelebrityByName(...args);
export const getAllCelebrities = (...args) =>
  apiService.getAllCelebrities(...args);
export const getAllCelebritiesAdmin = (...args) =>
  apiService.getAllCelebritiesAdmin(...args);
export const getCelebrity = (...args) => apiService.getCelebrity(...args);
export const searchCelebritiesInDatabase = (...args) =>
  apiService.searchCelebritiesInDatabase(...args);
export const getApiInfo = (...args) => apiService.getApiInfo(...args);

// Admin methods
export const adminLogin = (...args) => apiService.adminLogin(...args);
export const adminLogout = (...args) => apiService.adminLogout(...args);
export const checkAuth = (...args) => apiService.checkAuth(...args);
export const updateCelebrity = (...args) => apiService.updateCelebrity(...args);
export const deleteCelebrity = (...args) => apiService.deleteCelebrity(...args);

export default apiService;
