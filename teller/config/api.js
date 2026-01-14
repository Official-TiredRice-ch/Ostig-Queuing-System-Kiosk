// Smart API Configuration with Auto-Discovery
import { Platform } from 'react-native';

// Fallback for when Platform is not available (like in Node.js testing)
const getPlatform = () => {
  try {
    return Platform.OS;
  } catch (error) {
    return 'unknown';
  }
};

const isDev = () => {
  try {
    return __DEV__;
  } catch (error) {
    return true; // assume dev if not available
  }
};

class APIConfig {
  constructor() {
    this.baseUrl = null;
    this.isDiscovered = false;
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.11';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.fallbackIP = '192.168.1.19';
    this.currentIP = null;
  }

  // Get current device's network IP (for development)
  async getCurrentNetworkIP() {
    try {
      // This works by making a request to a known external service
      // and checking what IP it sees us from
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      return null;
    }
  }

  // Try common local IP patterns based on current network
  getCommonLocalIPs() {
    // Most common private IP ranges - current network first
    const ranges = [
      '192.168.1.',    // Current network (prioritized)
      '192.168.101.',  // Previous network
      '192.168.0.',    // Some home routers  
      '10.0.0.',       // Some corporate networks
      '172.16.0.',     // Some corporate networks
      '192.168.2.',    // Alternative home networks
      '192.168.10.',   // Alternative home networks
    ];

    const ips = [];
    ranges.forEach(range => {
      // Try common host numbers, prioritizing likely server IPs
      const commonHosts = [
        // Likely server IPs first
        19, 15, 100, 101, 102, 10, 11, 12,
        // Then scan range
        ...Array.from({length: 20}, (_, i) => i + 1),
        ...Array.from({length: 25}, (_, i) => i + 100)
      ];
      
      // Remove duplicates and add to list
      [...new Set(commonHosts)].forEach(host => {
        ips.push(`${range}${host}`);
      });
    });

    return ips;
  }

  // Test if a server is reachable and is our teller backend
  async testConnection(url, timeout = 1500) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      // Test with our specific API endpoint
      const response = await fetch(`${url}/api/queue`, {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      // Check if it's responding correctly and has CORS headers (our backend)
      if (response.ok && response.headers.get('access-control-allow-origin')) {
        console.log(`✅ Validated teller backend at: ${url}`);
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  // Auto-discover the backend server
  async discoverServer() {
    console.log('🔍 Auto-discovering backend server...');
    
    // First check if we have network connectivity
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const networkTest = await fetch('https://www.google.com/favicon.ico', {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!networkTest.ok) {
        throw new Error('No internet connection');
      }
    } catch (networkError) {
      console.log('❌ No internet connectivity, skipping server discovery');
      throw new Error('No internet connection available');
    }
    
    const port = 3000;
    
    // First try localhost (for web/simulator)
    if (getPlatform() === 'web' || isDev()) {
      const localhostUrl = `http://localhost:${port}`;
      console.log('Testing localhost...');
      if (await this.testConnection(localhostUrl)) {
        this.baseUrl = localhostUrl;
        this.isDiscovered = true;
        console.log('✅ Found server at localhost');
        return this.baseUrl;
      }
    }

    // Try common local IPs
    const commonIPs = this.getCommonLocalIPs();
    console.log(`🔍 Scanning ${commonIPs.length} common IP addresses...`);
    
    // Test IPs in parallel for faster discovery
    const testPromises = commonIPs.map(async (ip) => {
      const url = `http://${ip}:${port}`;
      const isReachable = await this.testConnection(url);
      return isReachable ? url : null;
    });

    const results = await Promise.all(testPromises);
    const foundUrl = results.find(url => url !== null);

    if (foundUrl) {
      this.baseUrl = foundUrl;
      this.isDiscovered = true;
      const ip = foundUrl.replace(`http://`, '').replace(`:${port}`, '');
      console.log(`✅ Found server at: ${ip}`);
      return this.baseUrl;
    }

    // If nothing found, throw error instead of using fallback
    console.log('❌ No server found on network');
    throw new Error('No server found on network');
  }

  // Get the base URL (discover if not already done)
  async getBaseUrl() {
    if (!this.baseUrl || !this.isDiscovered) {
      await this.discoverServer();
    }
    return this.baseUrl;
  }

  // Get full endpoint URL
  async getEndpoint(endpoint) {
    const baseUrl = await this.getBaseUrl();
    return `${baseUrl}${endpoint}`;
  }

  // Force rediscovery (useful when network changes)
  async rediscover() {
    console.log('🔄 Rediscovering server...');
    this.baseUrl = null;
    this.isDiscovered = false;
    return await this.discoverServer();
  }
}

// Create singleton instance
const apiConfig = new APIConfig();

// Export the instance and helper functions
export default apiConfig;

export const ENDPOINTS = {
  QUEUE: '/api/queue',
  QUEUE_STATS: '/api/queue/stats',
  HEALTH: '/health'
};

// Helper functions
export const getEndpoint = async (endpoint) => {
  return await apiConfig.getEndpoint(endpoint);
};

export const getBaseUrl = async () => {
  return await apiConfig.getBaseUrl();
};

export const rediscoverServer = async () => {
  return await apiConfig.rediscover();
};

// Legacy function names for compatibility
export const getAPIEndpoints = async () => {
  try {
    const baseUrl = await apiConfig.getBaseUrl();
    return {
      QUEUE: `${baseUrl}${ENDPOINTS.QUEUE}`,
      QUEUE_STATS: `${baseUrl}${ENDPOINTS.QUEUE_STATS}`,
      HEALTH: `${baseUrl}${ENDPOINTS.HEALTH}`,
      BASE_URL: baseUrl
    };
  } catch (error) {
    console.error('❌ Error getting API endpoints:', error);
    // Return fallback endpoints
    const fallbackUrl = 'http://192.168.101.15:3000';
    return {
      QUEUE: `${fallbackUrl}${ENDPOINTS.QUEUE}`,
      QUEUE_STATS: `${fallbackUrl}${ENDPOINTS.QUEUE_STATS}`,
      HEALTH: `${fallbackUrl}${ENDPOINTS.HEALTH}`,
      BASE_URL: fallbackUrl
    };
  }
};

export const refreshServerConnection = async () => {
  try {
    return await apiConfig.rediscover();
  } catch (error) {
    console.error('❌ Error refreshing server connection:', error);
    return 'http://192.168.101.15:3000'; // fallback
  }
};

// Auto-discover on import (but don't block)
apiConfig.discoverServer().catch(console.error);