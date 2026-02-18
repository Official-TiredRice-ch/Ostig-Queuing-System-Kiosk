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
    console.log('🔍 Detecting hostname:', hostname);
    
    // If accessing via IP address (e.g., 192.168.1.13), use that IP for backend
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      const url = `http://${hostname}:3000`;
      console.log('✅ Using network URL:', url);
      return url;
    }
  }
  
  // Default to localhost for local development
  console.log('✅ Using localhost URL');
  return 'http://localhost:3000';
}

// Export common API endpoints - use getter functions to ensure fresh URL
export const API_ENDPOINTS = {
  get ADMIN_LOGIN() { 
    const url = `${getApiBaseUrl()}/api/admin/login`;
    console.log('📍 ADMIN_LOGIN:', url);
    return url;
  },
  get ADMIN_LIST() { 
    const url = `${getApiBaseUrl()}/api/admin`;
    console.log('📍 ADMIN_LIST:', url);
    return url;
  },
  get ADMIN_CREATE() { 
    const url = `${getApiBaseUrl()}/api/admin`;
    console.log('📍 ADMIN_CREATE:', url);
    return url;
  },
  ADMIN_UPDATE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/admin/${id}`;
    console.log('📍 ADMIN_UPDATE:', url);
    return url;
  },
  ADMIN_DELETE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/admin/${id}`;
    console.log('📍 ADMIN_DELETE:', url);
    return url;
  },
  get AUDIT_LOGS() { 
    const url = `${getApiBaseUrl()}/api/audit-logs`;
    console.log('📍 AUDIT_LOGS:', url);
    return url;
  },
  get TELLER_LIST() { 
    const url = `${getApiBaseUrl()}/api/teller`;
    console.log('📍 TELLER_LIST:', url);
    return url;
  },
  get TELLER_CREATE() { 
    const url = `${getApiBaseUrl()}/api/teller`;
    console.log('📍 TELLER_CREATE:', url);
    return url;
  },
  TELLER_UPDATE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/teller/${id}`;
    console.log('📍 TELLER_UPDATE:', url);
    return url;
  },
  TELLER_DELETE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/teller/${id}`;
    console.log('📍 TELLER_DELETE:', url);
    return url;
  },
  get SERVICES_LIST() { 
    const url = `${getApiBaseUrl()}/api/services`;
    console.log('📍 SERVICES_LIST:', url);
    return url;
  },
  get SERVICES_CREATE() { 
    const url = `${getApiBaseUrl()}/api/services`;
    console.log('📍 SERVICES_CREATE:', url);
    return url;
  },
  SERVICES_UPDATE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/services/${id}`;
    console.log('📍 SERVICES_UPDATE:', url);
    return url;
  },
  SERVICES_DELETE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/services/${id}`;
    console.log('📍 SERVICES_DELETE:', url);
    return url;
  },
  SERVICES_TOGGLE: (id: string) => {
    const url = `${getApiBaseUrl()}/api/services/${id}/toggle`;
    console.log('📍 SERVICES_TOGGLE:', url);
    return url;
  },
};

// Log on module load
console.log('🚀 API Config loaded');
console.log('🌐 API Base URL:', getApiBaseUrl());
