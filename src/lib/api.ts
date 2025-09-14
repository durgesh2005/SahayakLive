import { auth } from './firebase';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    // Use production Firebase Functions for both development and production
    // This ensures consistent behavior and avoids emulator connection issues
    this.baseUrl = 'https://us-central1-personal-assistant-670ab.cloudfunctions.net/api';
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Get ID token for authentication
    if (auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken();
        headers['Authorization'] = `Bearer ${idToken}`;
      } catch (error) {
        console.error('Failed to get ID token:', error);
      }
    }

    // Get App Check token (optional for now)
    if (typeof window !== 'undefined') {
      try {
        // App Check token will be added when properly configured
        // For now, we'll skip it to avoid errors
      } catch (error) {
        console.log('App Check token not available:', error);
      }
    }

    return headers;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async createSession(idToken: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/session', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  }

  async logout(): Promise<ApiResponse> {
    return this.makeRequest('/auth/logout', {
      method: 'POST',
    });
  }

  async createUserProfile(userData: any): Promise<ApiResponse> {
    return this.makeRequest('/auth/profile', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUserProfile(): Promise<ApiResponse> {
    return this.makeRequest('/auth/profile', {
      method: 'GET',
    });
  }

  // Student endpoints
  async getStudentTasks(studentId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/students/${studentId}/tasks${queryString ? `?${queryString}` : ''}`);
  }

  async getStudentSchedule(studentId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/students/${studentId}/schedule${queryString ? `?${queryString}` : ''}`);
  }

  async getStudentFees(studentId: string, params?: { page?: number; limit?: number; status?: string }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/students/${studentId}/fees${queryString ? `?${queryString}` : ''}`);
  }

  async getStudentPayments(studentId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/students/${studentId}/payments${queryString ? `?${queryString}` : ''}`);
  }

  // Ticket endpoints
  async createTicket(ticketData: {
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    category?: string;
  }): Promise<ApiResponse> {
    return this.makeRequest('/tickets', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
  }

  async getTickets(params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.priority) queryParams.append('priority', params.priority);
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/tickets${queryString ? `?${queryString}` : ''}`);
  }

  async getTicket(ticketId: string): Promise<ApiResponse> {
    return this.makeRequest(`/tickets/${ticketId}`);
  }

  async updateTicketStatus(ticketId: string, status: string, assignedTo?: string): Promise<ApiResponse> {
    return this.makeRequest(`/tickets/${ticketId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, assignedTo }),
    });
  }

  // Knowledge base endpoints
  async searchKnowledge(params: {
    q: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append('q', params.q);
    if (params.category) queryParams.append('category', params.category);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    
    return this.makeRequest(`/kb/search?${queryParams.toString()}`);
  }

  async getKnowledgeCategories(): Promise<ApiResponse> {
    return this.makeRequest('/kb/categories');
  }

  async getRecentKnowledge(limit?: number): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (limit) queryParams.append('limit', limit.toString());
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/kb/recent${queryString ? `?${queryString}` : ''}`);
  }

  async getKnowledgeArticle(articleId: string): Promise<ApiResponse> {
    return this.makeRequest(`/kb/${articleId}`);
  }

  // Chat endpoints
  async sendChatMessage(message: string): Promise<ApiResponse> {
    return this.makeRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  async getChatHistory(params?: { page?: number; limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/chat${queryString ? `?${queryString}` : ''}`);
  }

  // AI Chat endpoints
  async sendAIChatMessage(data: {
    message: string;
    intent?: 'academic' | 'administrative' | 'support' | 'general';
    language?: string;
  }): Promise<ApiResponse> {
    return this.makeRequest('/ai-chat', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAIChatHistory(params?: { limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return this.makeRequest(`/ai-chat/history${queryString ? `?${queryString}` : ''}`);
  }

  async getAIAnalytics(): Promise<ApiResponse> {
    return this.makeRequest('/ai-chat/analytics', {
      method: 'GET',
    });
  }

  // Voice Chat endpoints
  async sendVoiceMessage(data: {
    message: string;
    language?: string;
    intent?: string;
  }): Promise<ApiResponse> {
    return this.makeRequest('/voice/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getVoiceConfig(language: string): Promise<ApiResponse> {
    return this.makeRequest(`/voice/voices/${language}`);
  }

  async getSupportedLanguages(): Promise<ApiResponse> {
    return this.makeRequest('/voice/languages');
  }
}

export const apiClient = new ApiClient();
