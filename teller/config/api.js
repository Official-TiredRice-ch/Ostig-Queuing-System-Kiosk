// API Configuration
// 
// Using ngrok HTTPS tunnel (works without rebuild!)
// Run: ngrok http 3000
// Then paste your ngrok URL here:
const BASE_URL = 'https://abc123.ngrok-free.app'; // <-- Your ngrok URL here


// After you get your ngrok URL, replace the line above with something like:
// const BASE_URL = 'https://abc123.ngrok-free.app';

class APIConfig {
  constructor() {
    this.baseUrl = BASE_URL;
    console.log('🔧 API Config initialized');
    console.log(`📍 Backend URL: ${this.baseUrl}`);
    
    if (this.baseUrl.includes('YOUR-NGROK-URL')) {
      console.warn('⚠️ WARNING: You need to update the ngrok URL in config/api.js!');
      console.warn('⚠️ Run: ngrok http 3000');
      console.warn('⚠️ Then update BASE_URL with your ngrok URL');
    }
  }

  async getBaseUrl() {
    return this.baseUrl;
  }

  async getEndpoint(endpoint) {
    return `${this.baseUrl}${endpoint}`;
  }

  async rediscover() {
    console.log(`🔄 Testing connection to ${this.baseUrl}...`);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${this.baseUrl}/api/queue`, {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log('✅ Backend is reachable!');
        return this.baseUrl;
      } else {
        throw new Error(`Server returned ${response.status}`);
      }
    } catch (error) {
      console.log('❌ Connection failed:', error.message);
      throw error;
    }
  }
}

const apiConfig = new APIConfig();

export default apiConfig;

export const ENDPOINTS = {
  QUEUE: '/api/queue',
  QUEUE_STATS: '/api/queue/stats',
  TICKETS_NEXT: '/api/tickets/next',
  TICKETS_STATS: '/api/tickets/stats/today',
  HEALTH: '/health'
};

export const getEndpoint = async (endpoint) => {
  return await apiConfig.getEndpoint(endpoint);
};

export const getBaseUrl = async () => {
  return await apiConfig.getBaseUrl();
};

export const rediscoverServer = async () => {
  return await apiConfig.rediscover();
};

export const getAPIEndpoints = async () => {
  const baseUrl = await apiConfig.getBaseUrl();
  return {
    QUEUE: `${baseUrl}${ENDPOINTS.QUEUE}`,
    QUEUE_STATS: `${baseUrl}${ENDPOINTS.QUEUE_STATS}`,
    HEALTH: `${baseUrl}${ENDPOINTS.HEALTH}`,
    BASE_URL: baseUrl
  };
};

export const refreshServerConnection = async () => {
  return await apiConfig.rediscover();
};
