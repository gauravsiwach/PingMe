// API service to connect React frontend to .NET backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5085';

class ApiService {
  constructor() {
    this.baseURL = `${API_BASE_URL}/api`;
    this.token = localStorage.getItem('pingme_token');
  }

  // Set auth token for authenticated requests
  setAuthToken(token) {
    this.token = token;
    localStorage.setItem('pingme_token', token);
  }

  // Remove auth token
  clearAuthToken() {
    this.token = null;
    localStorage.removeItem('pingme_token');
  }

  // Generic fetch wrapper with auth headers
  async fetch(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { 'Authorization': `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return await response.text();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Authentication endpoints
  async googleAuth(idToken) {
    const response = await this.fetch('/auth/google', {
      method: 'POST',
      body: { idToken }
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async guestAuth(displayName) {
    const response = await this.fetch('/auth/guest', {
      method: 'POST',
      body: { displayName }
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async refreshToken() {
    const response = await this.fetch('/auth/refresh', {
      method: 'POST'
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async logout() {
    try {
      await this.fetch('/auth/logout', {
        method: 'POST'
      });
    } finally {
      this.clearAuthToken();
    }
  }

  // User endpoints
  async getCurrentUser() {
    return await this.fetch('/users/me');
  }

  async searchUsers(searchTerm) {
    return await this.fetch(`/users/search?searchTerm=${encodeURIComponent(searchTerm)}`);
  }

  async getAllUsers(page = 1, pageSize = 50, excludeUserId = null) {
    let url = `/users?page=${page}&pageSize=${pageSize}`;
    if (excludeUserId) {
      url += `&excludeUserId=${encodeURIComponent(excludeUserId)}`;
    }
    return await this.fetch(url);
  }

  async getOnlineUsers() {
    return await this.fetch('/users/online');
  }

  // Chat endpoints
  async getConversations() {
    return await this.fetch('/chat/conversations');
  }

  async createConversation(participantIds, name = null, isGroup = false) {
    return await this.fetch('/chat/conversations', {
      method: 'POST',
      body: {
        participantIds,
        name,
        isGroup
      }
    });
  }

  async getConversationMessages(conversationId, page = 1, pageSize = 50) {
    return await this.fetch(`/chat/conversations/${conversationId}/messages?page=${page}&pageSize=${pageSize}`);
  }

  async sendMessage(conversationId, content, type = 0) {
    // MessageType enum: Text = 0, Image = 1, File = 2, Audio = 3, Video = 4, System = 5
    return await this.fetch('/chat/messages', {
      method: 'POST',
      body: {
        conversationId: conversationId,
        content: content,
        type: type
      }
    });
  }

  async addReaction(messageId, emoji) {
    return await this.fetch(`/chat/messages/${messageId}/reactions`, {
      method: 'POST',
      body: { emoji }
    });
  }

  async removeReaction(messageId, emoji) {
    return await this.fetch(`/chat/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`, {
      method: 'DELETE'
    });
  }

  async createDirectConversation(participantIds) {
    return await this.fetch('/chat/conversations', {
      method: 'POST',
      body: { 
        name: null,
        isGroup: false,
        participantIds 
      }
    });
  }

  // Health check
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      if (response.ok) {
        return await response.json();
      }
      return { status: 'unhealthy', error: 'HTTP ' + response.status };
    } catch (error) {
      return { status: 'unreachable', error: error.message };
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default ApiService;