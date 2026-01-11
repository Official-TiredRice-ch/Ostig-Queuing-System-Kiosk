// API Configuration
// Change this IP address to match your computer's IP address
// You can find your IP by running 'ipconfig' on Windows or 'ifconfig' on Mac/Linux

import { Platform } from 'react-native';

const getBaseURL = () => {
  if (__DEV__) {
    // Development mode - use your computer's IP
    if (Platform.OS === 'android') {
      return 'http://192.168.101.12:3000'; // Your computer's IP
    } else if (Platform.OS === 'ios') {
      return 'http://192.168.101.12:3000'; // Your computer's IP
    } else {
      return 'http://localhost:3000'; // Web browser
    }
  } else {
    // Production mode
    return 'https://your-production-server.com';
  }
};

const API_CONFIG = {
  BASE_URL: getBaseURL(),
};

export const API_ENDPOINTS = {
  QUEUE: `${API_CONFIG.BASE_URL}/api/queue`,
  QUEUE_STATS: `${API_CONFIG.BASE_URL}/api/queue/stats`,
};

export default API_CONFIG;