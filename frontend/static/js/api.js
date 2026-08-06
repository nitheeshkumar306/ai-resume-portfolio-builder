/* AI Resume & Portfolio Builder - API Service Layer */

const API_BASE_URL = "https://ai-resume-backend-1lisp.onrender.com";

const API = {
  // Helper for fetch requests
  async request(url, options = {}) {
    // Default headers
    options.headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    // Credentials (include cookies for sessions)
    options.credentials = 'include';
    
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, options);
      const data = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API Request failed for ${url}:`, error);
      throw error;
    }
  },

  // --- Authentication ---
  async register(username, email, password) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    });
  },

  async login(usernameOrEmail, password) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: usernameOrEmail, password })
    });
  },

  async logout() {
    return this.request('/api/auth/logout', {
      method: 'POST'
    });
  },

  async getCurrentUser() {
    return this.request('/api/auth/user', {
      method: 'GET'
    });
  },

  // --- API Status ---
  async getStatus() {
    return this.request('/api/status', {
      method: 'GET'
    });
  },

  // --- Profile ---
  async getProfile() {
    return this.request('/api/profile', {
      method: 'GET'
    });
  },

  async updateProfile(profileData) {
    return this.request('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  },

  // --- Resume ---
  async generateResume(templateStyle, profilePreview = null) {
    return this.request('/api/resume/generate', {
      method: 'POST',
      body: JSON.stringify({
        template_style: templateStyle,
        profile_preview: profilePreview
      })
    });
  },

  async getResumeHistory() {
    return this.request('/api/resume/history', {
      method: 'GET'
    });
  },

  async getResume(id) {
    return this.request(`/api/resume/history/${id}`, {
      method: 'GET'
    });
  },

  async deleteResume(id) {
    return this.request(`/api/resume/history/${id}`, {
      method: 'DELETE'
    });
  },

  // --- Cover Letter ---
  async generateCoverLetter(companyName, jobTitle, recipientName = '', jobDescription = '', profilePreview = null) {
    return this.request('/api/cover-letter/generate', {
      method: 'POST',
      body: JSON.stringify({
        company_name: companyName,
        job_title: jobTitle,
        recipient_name: recipientName,
        job_description: jobDescription,
        profile_preview: profilePreview
      })
    });
  },

  async getCoverLetterHistory() {
    return this.request('/api/cover-letter/history', {
      method: 'GET'
    });
  },

  async getCoverLetter(id) {
    return this.request(`/api/cover-letter/history/${id}`, {
      method: 'GET'
    });
  },

  async deleteCoverLetter(id) {
    return this.request(`/api/cover-letter/history/${id}`, {
      method: 'DELETE'
    });
  },

  // --- Portfolio ---
  async generatePortfolio(theme, profilePreview = null) {
    return this.request('/api/portfolio/generate', {
      method: 'POST',
      body: JSON.stringify({
        theme,
        profile_preview: profilePreview
      })
    });
  },

  async getMyPortfolio() {
    return this.request('/api/portfolio/my', {
      method: 'GET'
    });
  },

  async deletePortfolio() {
    return this.request('/api/portfolio/my', {
      method: 'DELETE'
    });
  }
};

