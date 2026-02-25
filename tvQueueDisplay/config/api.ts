// API Configuration for TV Queue Display
export const API_CONFIG = {
  // Update this with your backend server IP address
  BASE_URL: 'http://192.168.1.8:3000',
  
  // Refresh intervals (in milliseconds)
  REFRESH_INTERVAL: 3000,  // 3 seconds - faster refresh
  TIME_UPDATE_INTERVAL: 1000,
};

// API Endpoints
export const API_ENDPOINTS = {
  QUEUE: '/api/queue',
  SERVING: '/api/serving',
  WAITING: '/api/queue/waiting',
};
