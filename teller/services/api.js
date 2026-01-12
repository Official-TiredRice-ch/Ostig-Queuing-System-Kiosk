import apiConfig, { ENDPOINTS, getEndpoint } from '../config/api';
import networkMonitor from '../utils/networkMonitor';

class APIService {
  constructor() {
    this.isRetrying = false;
    this.retryQueue = [];
  }

  // Enhanced fetch with automatic network handling
  async fetch(endpoint, options = {}) {
    const maxAttempts = 3;
    let lastError = null;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const url = await getEndpoint(endpoint);
        console.log(`📡 API Call (attempt ${attempt}): ${options.method || 'GET'} ${url}`);
        
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
          timeout: 8000, // 8 second timeout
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
        
        // If it's a network error, trigger automatic server rediscovery
        if (this.isNetworkError(error) && attempt < maxAttempts) {
          console.log('🔄 Network error detected, auto-rediscovering server...');
          
          try {
            await networkMonitor.checkServerConnection();
            // Wait a bit before retry
            await this.delay(1000 * attempt);
          } catch (rediscoveryError) {
            console.error('❌ Auto-rediscovery failed:', rediscoveryError.message);
          }
        }
      }
    }
    
    // If all attempts failed, throw the last error
    throw new Error(`API call failed after ${maxAttempts} attempts: ${lastError.message}`);
  }

  // Check if error is network-related
  isNetworkError(error) {
    const networkErrorMessages = [
      'Network request failed',
      'Failed to fetch',
      'TypeError: fetch',
      'Connection refused',
      'ECONNREFUSED',
      'timeout',
      'Network Error'
    ];
    
    return networkErrorMessages.some(msg => 
      error.message.toLowerCase().includes(msg.toLowerCase())
    );
  }

  // Utility delay function
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Queue API methods with automatic retry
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

  // Health check with automatic recovery
  async checkHealth() {
    try {
      return await this.fetch(ENDPOINTS.HEALTH);
    } catch (error) {
      console.log('🔄 Health check failed, triggering auto-recovery...');
      await networkMonitor.checkServerConnection();
      throw error;
    }
  }

  // Manual server rediscovery
  async rediscoverServer() {
    return await networkMonitor.checkServerConnection();
  }

  // Get current server info
  async getServerInfo() {
    return await this.fetch('/api/discovery');
  }
}

// Export singleton instance
export default new APIService();