// API Configuration for TV Queue Display
import AsyncStorage from '@react-native-async-storage/async-storage';
import { autoDiscoverAPI, testConnection } from '../utils/networkDiscovery';

// Default backend configuration (fallback)
const DEFAULT_IP = '192.168.1.32'; // Your current backend IP
const DEFAULT_PORT = 3000;

// Storage key for saved backend URL
const BACKEND_URL_KEY = '@tv_backend_url';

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
      console.log(`📱 TV: Using saved backend URL: ${savedUrl}`);
      // Verify the saved URL still works
      try {
        const isWorking = await testConnection(savedUrl, 3000);
        if (isWorking) {
          cachedBaseUrl = savedUrl;
          return savedUrl;
        } else {
          console.log('⚠️ TV: Saved URL no longer works, will try discovery');
          await AsyncStorage.removeItem(BACKEND_URL_KEY);
        }
      } catch (error) {
        console.log('⚠️ TV: Saved URL unreachable, will try discovery');
        await AsyncStorage.removeItem(BACKEND_URL_KEY);
      }
    }

    // Try auto-discovery
    console.log('🔍 TV: Attempting to discover backend server...');
    const discoveredUrl = await autoDiscoverAPI();
    
    if (discoveredUrl) {
      cachedBaseUrl = discoveredUrl;
      // Save the discovered URL for future use
      await AsyncStorage.setItem(BACKEND_URL_KEY, discoveredUrl);
      console.log(`✅ TV: Backend discovered and saved: ${discoveredUrl}`);
      return discoveredUrl;
    }
  } catch (error) {
    console.warn('TV: Auto-discovery failed:', error);
  }

  // Fallback to default configuration
  const fallbackUrl = `http://${DEFAULT_IP}:${DEFAULT_PORT}`;
  console.log(`⚠️ TV: Using fallback URL: ${fallbackUrl}`);
  cachedBaseUrl = fallbackUrl;
  return fallbackUrl;
};

// API Configuration with dynamic URL
export const API_CONFIG = {
  // This will be determined dynamically
  BASE_URL: '',
  
  // Refresh intervals (in milliseconds)
  REFRESH_INTERVAL: 2000,  // 2 seconds - check for new tickets frequently
  TIME_UPDATE_INTERVAL: 1000,
};

// Initialize BASE_URL
let isInitialized = false;

export const initializeAPI = async (): Promise<string> => {
  if (!isInitialized) {
    const baseUrl = await getBackendURL();
    API_CONFIG.BASE_URL = baseUrl;
    isInitialized = true;
    console.log(`✅ TV: API initialized with: ${baseUrl}`);
  }
  return API_CONFIG.BASE_URL;
};

// Get current BASE_URL (initialize if needed)
export const getBaseURL = async (): Promise<string> => {
  if (!API_CONFIG.BASE_URL) {
    await initializeAPI();
  }
  return API_CONFIG.BASE_URL;
};

// Reset cached URL (useful for troubleshooting)
export const resetAPICache = async () => {
  cachedBaseUrl = null;
  API_CONFIG.BASE_URL = '';
  isInitialized = false;
  await AsyncStorage.removeItem(BACKEND_URL_KEY);
  console.log('🔄 TV: API cache reset');
};

// Manual backend URL override (for troubleshooting)
export const setManualBackendURL = async (url: string) => {
  cachedBaseUrl = url;
  API_CONFIG.BASE_URL = url;
  await AsyncStorage.setItem(BACKEND_URL_KEY, url);
  console.log(`🔧 TV: Manual backend URL set and saved: ${url}`);
};

// API Endpoints
export const API_ENDPOINTS = {
  QUEUE: '/api/queue',
  SERVING: '/api/serving',
  WAITING: '/api/queue/waiting',
  HEALTH: '/health',
};
