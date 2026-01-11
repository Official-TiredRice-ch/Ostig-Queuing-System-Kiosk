// Smart API Configuration with Auto IP Detection
import { Platform } from 'react-native';

class APIConfig {
  constructor() {
    this.baseURL = null;
    this.serverPort = 3000;
    this.lastWorkingIP = null;
  }

  // Get common IP patterns for your network
  getCommonIPs() {
    return [
      'http://192.168.101.12:3000', // Your current IP
      'http://192.168.1.12:3000',   // Common router range
      'http://192.168.0.12:3000',   // Alternative router range
      'http://10.0.0.12:3000',      // Corporate network
      'http://localhost:3000',      // For web testing
    ];
  }

  // Test if a server is reachable
  async testServer(url) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

      const response = await fetch(`${url}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // Quick discovery using common IPs
  async discoverServer() {
    console.log('🔍 Auto-discovering server...');
    
    // First try cached IP
    const cachedIP = await this.getCachedIP();
    if (cachedIP) {
      console.log('📱 Trying cached IP:', cachedIP);
      if (await this.testServer(cachedIP)) {
        this.baseURL = cachedIP;
        console.log('✅ Server found at cached IP:', cachedIP);
        return cachedIP;
      }
    }

    // Try common IPs
    const commonIPs = this.getCommonIPs();
    
    for (const ip of commonIPs) {
      console.log('� Testing:', ip);
      if (await this.testServer(ip)) {
        this.baseURL = ip;
        await this.cacheIP(ip);
        console.log('✅ Server found at:', ip);
        return ip;
      }
    }

    console.log('❌ No server found in common locations');
    throw new Error('Could not find server. Make sure your backend is running and both devices are on the same WiFi network.');
  }

  // Cache the working IP
  async cacheIP(ip) {
    try {
      if (Platform.OS !== 'web') {
        // For React Native, use global storage
        global.cachedServerIP = ip;
      } else {
        localStorage.setItem('serverIP', ip);
      }
      this.lastWorkingIP = ip;
    } catch (error) {
      console.log('Could not cache IP:', error);
    }
  }

  // Get cached IP
  async getCachedIP() {
    try {
      if (this.lastWorkingIP) return this.lastWorkingIP;
      
      if (Platform.OS !== 'web') {
        return global.cachedServerIP || null;
      } else {
        return localStorage.getItem('serverIP');
      }
    } catch (error) {
      return null;
    }
  }

  // Get the base URL (auto-discover if needed)
  async getBaseURL() {
    if (!this.baseURL) {
      await this.discoverServer();
    }
    return this.baseURL;
  }

  // Force refresh (useful when network changes)
  async refresh() {
    this.baseURL = null;
    this.lastWorkingIP = null;
    return await this.discoverServer();
  }

  // Manual IP setting (for advanced users)
  setManualIP(ip) {
    const url = `http://${ip}:${this.serverPort}`;
    this.baseURL = url;
    this.cacheIP(url);
    console.log('📝 Manual IP set:', url);
    return url;
  }
}

// Create singleton instance
const apiConfig = new APIConfig();

// Export functions for easy use
export const getAPIEndpoints = async () => {
  const baseURL = await apiConfig.getBaseURL();
  return {
    QUEUE: `${baseURL}/api/queue`,
    QUEUE_STATS: `${baseURL}/api/queue/stats`,
    HEALTH: `${baseURL}/health`,
  };
};

export const refreshServerConnection = async () => {
  return await apiConfig.refresh();
};

export const setManualServerIP = (ip) => {
  return apiConfig.setManualIP(ip);
};

export default apiConfig;