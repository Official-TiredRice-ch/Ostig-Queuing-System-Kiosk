import apiConfig, { ENDPOINTS, getEndpoint } from '../config/api';

class APIService {
  // Generic fetch with auto-discovery and better error handling
  async fetch(endpoint, options = {}) {
    let lastError = null;
    
    // Try up to 3 times with rediscovery
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const url = await getEndpoint(endpoint);
        console.log(`📡 API Call (attempt ${attempt}): ${options.method || 'GET'} ${url}`);
        
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
          timeout: 10000, // 10 second timeout
          ...options,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log(`✅ API Success: ${options.method || 'GET'} ${endpoint}`);
        return data;
        
      } catch (error) {
        console.error(`❌ API Error (attempt ${attempt}):`, error.message);
        lastError = error;
        
        // If network error and not the last attempt, try to rediscover server
        if (attempt < 3 && (
          error.message.includes('Network') || 
          error.message.includes('fetch') ||
          error.message.includes('Failed to fetch') ||
          error.message.includes('TypeError')
        )) {
          console.log('🔄 Network error detected, rediscovering server...');
          await apiConfig.rediscover();
          
          // Wait a bit before retry
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    }
    
    // If all attempts failed, throw the last error
    throw new Error(`API call failed after 3 attempts: ${lastError.message}`);
  }

  // Queue API methods
  async getQueue() {
    return await this.fetch(ENDPOINTS.QUEUE);
  }

  async addToQueue(customerData) {
    return await this.fetch(ENDPOINTS.QUEUE, {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  async updateQueueItem(id, updateData) {
    return await this.fetch(`${ENDPOINTS.QUEUE}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteQueueItem(id) {
    return await this.fetch(`${ENDPOINTS.QUEUE}/${id}`, {
      method: 'DELETE',
    });
  }

  async getQueueStats() {
    return await this.fetch(ENDPOINTS.QUEUE_STATS);
  }

  // Health check
  async checkHealth() {
    return await this.fetch(ENDPOINTS.HEALTH);
  }

  // Manual server rediscovery
  async rediscoverServer() {
    return await apiConfig.rediscover();
  }

  // Get current server info
  async getServerInfo() {
    return await this.fetch(ENDPOINTS.DISCOVERY);
  }
}

// Export singleton instance
export default new APIService();