import apiConfig, { ENDPOINTS, getEndpoint } from '../config/api';
import simpleNetworkMonitor from '../utils/simpleNetworkMonitor';

class APIService {
  constructor() {
    this.isRetrying = false;
    this.retryQueue = [];
  }

  // Enhanced fetch with smarter error handling
  async fetch(endpoint, options = {}) {
    const maxAttempts = 2;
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
          timeout: 6000,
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
        
        // Check if it's a network connectivity issue
        if (this.isNetworkError(error)) {
          const hasNetwork = await this.testNetworkConnectivity();
          if (!hasNetwork) {
            throw new Error('No internet connection. Please check your WiFi or mobile data.');
          }
        }
        
        // Only trigger rediscovery on the last attempt
        if (this.isNetworkError(error) && attempt === maxAttempts) {
          console.log('🔄 Final attempt failed, triggering gentle rediscovery...');
          
          try {
            simpleNetworkMonitor.checkServerConnection().catch(err => {
              console.log('Background rediscovery failed:', err.message);
            });
          } catch (rediscoveryError) {
            console.error('❌ Rediscovery trigger failed:', rediscoveryError.message);
          }
        } else if (attempt < maxAttempts) {
          await this.delay(1500);
        }
      }
    }
    
    // Check network connectivity before final error
    const hasNetwork = await this.testNetworkConnectivity();
    if (!hasNetwork) {
      throw new Error('No internet connection. Please check your WiFi or mobile data.');
    }
    
    throw new Error(`Unable to connect to server. Please check your connection.`);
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
      'Network Error',
      'AbortError',
      'The operation was aborted'
    ];
    
    return networkErrorMessages.some(msg => 
      error.message.toLowerCase().includes(msg.toLowerCase())
    );
  }

  // Test if we have basic network connectivity
  async testNetworkConnectivity() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch('https://www.google.com/favicon.ico', {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      return false;
    }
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

  // Health check with better error handling
  async checkHealth() {
    try {
      // Try a simple endpoint that we know exists
      const url = await getEndpoint('/api/queue');
      console.log('🧪 Health check URL:', url);
      
      const response = await fetch(url, {
        method: 'HEAD',
        timeout: 5000,
      });
      
      if (response.ok) {
        console.log('✅ Health check passed');
        return { status: 'OK', timestamp: new Date().toISOString() };
      } else {
        throw new Error(`Health check failed: ${response.status}`);
      }
    } catch (error) {
      console.log('❌ Health check failed:', error.message);
      throw error;
    }
  }

  // Manual server rediscovery
  async rediscoverServer() {
    return await simpleNetworkMonitor.checkServerConnection();
  }

  // Get current server info
  async getServerInfo() {
    return await this.fetch('/api/discovery');
  }

  // Ticket management methods
  async getNextTicketNumber(serviceCode) {
    return await this.fetch(`/api/tickets/next/${serviceCode}`);
  }

  async getTodayTicketStats() {
    return await this.fetch('/api/tickets/stats/today');
  }
}

// Export singleton instance
export default new APIService();