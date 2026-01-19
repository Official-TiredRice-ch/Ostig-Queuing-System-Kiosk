// API Configuration - Simple & Reliable
// 
// Set your server IP here - works immediately without discovery

const FALLBACK_SERVER = 'http://192.168.1.30:3000'; // <-- Change this to your server IP

let DISCOVERED_URL = FALLBACK_SERVER; // Start with fallback
let DISCOVERY_IN_PROGRESS = false;

class APIConfig {
  constructor() {
    this.baseUrl = FALLBACK_SERVER; // Start with fallback immediately
    console.log('🔧 API Config initialized');
    console.log('📍 Using server:', this.baseUrl);
  }

  async getBaseUrl() {
    // Return immediately if we have a URL
    if (this.baseUrl) {
      return this.baseUrl;
    }
    
    // Otherwise try to discover
    await this.discoverServer();
    return this.baseUrl || FALLBACK_SERVER;
  }

  async discoverServer() {
    if (DISCOVERY_IN_PROGRESS) {
      console.log('🔍 Discovery already in progress, waiting...');
      // Wait for existing discovery to complete
      let attempts = 0;
      while (DISCOVERY_IN_PROGRESS && attempts < 30) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }
      if (this.baseUrl) return this.baseUrl;
    }

    DISCOVERY_IN_PROGRESS = true;
    console.log('🔍 Fast auto-discovery starting...');

    try {
      // Strategy 1: Try cached URL first
      if (DISCOVERED_URL) {
        console.log('🔄 Trying cached server:', DISCOVERED_URL);
        if (await this.testServerUrl(DISCOVERED_URL, 2000)) {
          this.baseUrl = DISCOVERED_URL;
          console.log('✅ Cached server works!');
          return DISCOVERED_URL;
        }
      }

      // Strategy 2: Quick scan of most common IPs
      const serverUrl = await this.quickScan();
      
      if (serverUrl) {
        this.baseUrl = serverUrl;
        DISCOVERED_URL = serverUrl;
        console.log('✅ Server discovered:', serverUrl);
        return serverUrl;
      }

      throw new Error('No server found on network');
      
    } catch (error) {
      console.error('❌ Server discovery failed:', error.message);
      throw error;
    } finally {
      DISCOVERY_IN_PROGRESS = false;
    }
  }

  async quickScan() {
    const port = 3000;
    const timeout = 1000; // Fast timeout
    
    // Most common network ranges
    const ranges = ['192.168.1', '192.168.0', '10.0.0', '172.16.0'];
    
    // Most common IPs (router and typical static IPs)
    const commonIPs = [1, 2, 10, 20, 30, 40, 50, 100, 101, 102, 200, 254];
    
    console.log('🔍 Quick scanning common IPs...');
    
    // Test all combinations in parallel for speed
    const tests = [];
    for (const range of ranges) {
      for (const ip of commonIPs) {
        const url = `http://${range}.${ip}:${port}`;
        tests.push(
          this.testServerUrl(url, timeout).then(success => 
            success ? url : null
          )
        );
      }
    }
    
    // Wait for first success or all to complete
    const results = await Promise.all(tests);
    const found = results.find(url => url !== null);
    
    if (found) {
      console.log(`✅ Found server at ${found}`);
      return found;
    }
    
    // If not found in common IPs, do a broader scan (but still limited)
    console.log('🔍 Expanding search...');
    return await this.broadScan();
  }

  async broadScan() {
    const port = 3000;
    const timeout = 800;
    const ranges = ['192.168.1', '192.168.0'];
    
    for (const range of ranges) {
      console.log(`🔍 Scanning ${range}.x...`);
      
      // Scan in batches of 20 for speed
      for (let start = 1; start <= 254; start += 20) {
        const batch = [];
        const end = Math.min(start + 19, 254);
        
        for (let i = start; i <= end; i++) {
          const url = `http://${range}.${i}:${port}`;
          batch.push(
            this.testServerUrl(url, timeout).then(success => 
              success ? url : null
            )
          );
        }
        
        const results = await Promise.all(batch);
        const found = results.find(url => url !== null);
        
        if (found) {
          console.log(`✅ Found server at ${found}`);
          return found;
        }
      }
    }
    
    return null;
  }

  async testServerUrl(url, timeout = 2000) {
    try {
      console.log(`🧪 Testing: ${url}/health`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      console.log(`📡 Response status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📦 Response data:', data);
        
        if (data && data.status === 'OK') {
          console.log('✅ Server test passed!');
          return true;
        }
      }
      
      console.log('❌ Server test failed: Invalid response');
      return false;
    } catch (error) {
      console.log(`❌ Server test error: ${error.message}`);
      console.log('Error details:', error);
      return false;
    }
  }

  async getEndpoint(endpoint) {
    return `${this.baseUrl}${endpoint}`;
  }

  async rediscover() {
    console.log('🔄 Manual rediscovery requested...');
    this.baseUrl = null;
    DISCOVERED_URL = null;
    DISCOVERY_IN_PROGRESS = false;
    return await this.discoverServer();
  }

  // Manual server URL setting (fallback option)
  async setManualUrl(url) {
    console.log('🔧 Setting manual server URL:', url);
    
    // Validate and format the URL
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `http://${url}`;
    }
    
    // Remove trailing slash
    url = url.replace(/\/$/, '');
    
    console.log('🔧 Formatted URL:', url);
    
    // Test it with longer timeout for manual entry
    console.log('🧪 Testing connection...');
    if (await this.testServerUrl(url, 5000)) {
      this.baseUrl = url;
      DISCOVERED_URL = url;
      console.log('✅ Manual URL works!');
      return url;
    } else {
      const errorMsg = `Cannot connect to server at ${url}. Make sure:\n1. Backend is running\n2. You're on the same WiFi\n3. URL is correct (e.g., 192.168.1.30:3000)`;
      console.error('❌', errorMsg);
      throw new Error(errorMsg);
    }
  }

  // Get current connection status
  getStatus() {
    return {
      hasUrl: !!this.baseUrl,
      url: this.baseUrl,
      isDiscovering: DISCOVERY_IN_PROGRESS
    };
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
