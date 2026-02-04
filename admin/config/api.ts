// API Configuration
// This file manages the backend API URL based on the environment

/**
 * Get the backend API base URL
 * - In development on localhost: uses localhost:3000
 * - In development on network: uses the current host's IP with port 3000
 * - In production: uses the production API URL
 */
export function getApiBaseUrl(): string {
  // Check if we're running in a browser
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // If accessing via IP address (e.g., 192.168.1.13), use that IP for backend
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `http://${hostname}:3000`;
    }
  }
  
  // Default to localhost for local development
  return 'http://localhost:3000';
}

// Export the base URL
export const API_BASE_URL = getApiBaseUrl();

// Export common API endpoints
export const API_ENDPOINTS = {
  ADMIN_LOGIN: `${API_BASE_URL}/api/admin/login`,
  ADMIN_LIST: `${API_BASE_URL}/api/admin`,
  ADMIN_CREATE: `${API_BASE_URL}/api/admin`,
  ADMIN_UPDATE: (id: string) => `${API_BASE_URL}/api/admin/${id}`,
  ADMIN_DELETE: (id: string) => `${API_BASE_URL}/api/admin/${id}`,

  AUDIT_LOGS: `${API_BASE_URL}/api/audit-logs`,

  TELLER_LIST: `${API_BASE_URL}/api/teller`,
  TELLER_CREATE: `${API_BASE_URL}/api/teller`,
  TELLER_UPDATE: (id: string) => `${API_BASE_URL}/api/teller/${id}`,
  TELLER_DELETE: (id: string) => `${API_BASE_URL}/api/teller/${id}`,

  SERVICES_LIST: `${API_BASE_URL}/api/services`,
  SERVICES_CREATE: `${API_BASE_URL}/api/services`,
  SERVICES_UPDATE: (id: string) => `${API_BASE_URL}/api/services/${id}`,
  SERVICES_DELETE: (id: string) => `${API_BASE_URL}/api/services/${id}`,
  SERVICES_TOGGLE: (id: string) => `${API_BASE_URL}/api/services/${id}/toggle`,
};

console.log('API Base URL:', API_BASE_URL);
