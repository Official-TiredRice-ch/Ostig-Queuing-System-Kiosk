// API Configuration for Teller Caller App

import { autoDiscoverAPI } from '../utils/networkDiscovery';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Default backend configuration (fallback)
const DEFAULT_IP = '192.168.1.20'; // Your actual computer IP
const DEFAULT_PORT = 3000;

// Storage key for saved backend URL
const BACKEND_URL_KEY = '@backend_url';

// Get the backend URL (with auto-discovery and persistence)
let cachedBaseUrl: string | null = null;

const getBackendURL = async (): Promise<string> => {
  // Return cached URL if available
  if (cachedBaseUrl) {
    return cachedBaseUrl;
  }

  try {
    // First, check if we have a saved URL from previous successful connection
    const savedUrl = await AsyncStorage.getItem(BACKEND_URL_KEY);
    if (savedUrl) {
      console.log(`📱 Using saved backend URL: ${savedUrl}`);
      // Verify the saved URL still works
      try {
        const response = await fetch(`${savedUrl}/health`, { 
          method: 'GET',
          signal: AbortSignal.timeout(3000)
        });
        if (response.ok) {
          cachedBaseUrl = savedUrl;
          return savedUrl;
        } else {
          console.log('⚠️ Saved URL no longer works, will try discovery');
          await AsyncStorage.removeItem(BACKEND_URL_KEY);
        }
      } catch (error) {
        console.log('⚠️ Saved URL unreachable, will try discovery');
        await AsyncStorage.removeItem(BACKEND_URL_KEY);
      }
    }

    // Try auto-discovery
    console.log('🔍 Attempting to discover backend server...');
    const discoveredUrl = await autoDiscoverAPI();
    
    if (discoveredUrl) {
      cachedBaseUrl = discoveredUrl;
      // Save the discovered URL for future use
      await AsyncStorage.setItem(BACKEND_URL_KEY, discoveredUrl);
      console.log(`✅ Backend discovered and saved: ${discoveredUrl}`);
      return discoveredUrl;
    }
  } catch (error) {
    console.warn('Auto-discovery failed:', error);
  }

  // Fallback to default configuration
  const fallbackUrl = `http://${DEFAULT_IP}:${DEFAULT_PORT}`;
  console.log(`⚠️ Using fallback URL: ${fallbackUrl}`);
  cachedBaseUrl = fallbackUrl;
  return fallbackUrl;
};

// API Base URL (will be determined dynamically)
export const getAPIBaseURL = async (): Promise<string> => {
  const backendUrl = await getBackendURL();
  return `${backendUrl}/api`;
};

// API Endpoints (dynamic)
export const getAPIEndpoints = async () => {
  const baseUrl = await getAPIBaseURL();
  return {
    TELLER_LOGIN: `${baseUrl}/teller/login`,
    TELLER_ACCOUNTS: `${baseUrl}/teller`,
    SERVICES: `${baseUrl}/services`,
    QUEUE: `${baseUrl}/queue`,
    QUEUE_STATS: `${baseUrl}/queue/stats`,
    QUEUE_STATS_BY_SERVICE: `${baseUrl}/queue/stats/by-service`,
    SERVING: `${baseUrl}/serving`,
    HELD: `${baseUrl}/held`,
    FORWARD: `${baseUrl}/forward`,
    HISTORY: `${baseUrl}/history`,
    AUDIT_LOGS: `${baseUrl}/audit-logs`,
    HEALTH: `${await getBackendURL()}/health`,
    DISCOVERY: `${await getBackendURL()}/api/discovery`,
  };
};

// API Helper Functions
export const apiRequest = async (url: string, options: RequestInit = {}) => {
  const timeoutMs = 10000; // 10 second timeout
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
    console.log(`📱 Request headers:`, defaultOptions.headers);
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.log(`⏱️ Request timeout after ${timeoutMs}ms`);
      controller.abort();
    }, timeoutMs);
    
    try {
      const response = await fetch(url, {
        ...defaultOptions,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      console.log(`📡 Response status: ${response.status}`);
      console.log(`📡 Response headers:`, response.headers);
      
      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      console.log(`📄 Content-Type: ${contentType}`);
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error(`❌ API Error: Expected JSON but got ${contentType}`);
        console.error(`Response preview: ${text.substring(0, 200)}`);
        throw new Error(`Server returned ${contentType} instead of JSON. The endpoint may not exist or there's a server error.`);
      }
      
      const data = await response.json();

      if (!response.ok) {
        console.error(`❌ API Error: ${response.status} - ${data.error || 'Unknown error'}`);
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      console.log(`✅ API Success: ${options.method || 'GET'} ${url}`);
      return data;
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      
      if (fetchError.name === 'AbortError') {
        console.error(`⏱️ Request aborted due to timeout`);
        throw new Error(`Request timeout after ${timeoutMs}ms. Server may be slow or unreachable.`);
      }
      
      throw fetchError;
    }
  } catch (error: any) {
    console.error('❌ API Request Error:', error);
    console.error('❌ Error name:', error.name);
    console.error('❌ Error message:', error.message);
    
    // Provide more specific error messages
    if (error.message.includes('Network request failed') || error.message.includes('Failed to fetch')) {
      throw new Error(`Unable to connect to server at ${url}. Please check:\n1. Backend server is running\n2. Both devices on same WiFi\n3. IP address is correct (${url.split(':')[1].replace('//', '')})\n4. Firewall allows connections`);
    }
    
    throw error;
  }
};

// Teller Authentication API
export const tellerAPI = {
  login: async (username: string, password: string) => {
    const endpoints = await getAPIEndpoints();
    return apiRequest(endpoints.TELLER_LOGIN, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  // Test connection to backend
  testConnection: async (): Promise<boolean> => {
    try {
      const endpoints = await getAPIEndpoints();
      
      // Create timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 5000);
      });
      
      // Race between fetch and timeout
      const response = await Promise.race([
        fetch(endpoints.HEALTH, { method: 'GET' }),
        timeoutPromise
      ]);
      
      return response.ok;
    } catch (error) {
      return false;
    }
  },
};

// Reset cached URL (useful for troubleshooting)
export const resetAPICache = async () => {
  cachedBaseUrl = null;
  await AsyncStorage.removeItem(BACKEND_URL_KEY);
  console.log('🔄 API cache reset');
};

// Manual backend URL override (for troubleshooting)
export const setManualBackendURL = async (url: string) => {
  cachedBaseUrl = url;
  await AsyncStorage.setItem(BACKEND_URL_KEY, url);
  console.log(`🔧 Manual backend URL set and saved: ${url}`);
};