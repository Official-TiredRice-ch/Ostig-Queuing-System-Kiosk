// Network Discovery Utility for Teller Caller App

import { Platform } from 'react-native';

// Specific IP range for scanning (192.168.1.1 to 192.168.1.255)
const TARGET_IP_RANGE = '192.168.1.';
const IP_START = 1;
const IP_END = 255; // Scan full range

// Common ports for the backend
const COMMON_PORTS = [3000, 3001, 8000, 8080, 5000];

// Timeout for network requests (in milliseconds)
const NETWORK_TIMEOUT = 2000; // Increased timeout for production builds

// Concurrent scanning settings
const CONCURRENT_SCANS = 20; // Reduced for better reliability
const BATCH_DELAY = 100; // Minimal delay between batches

interface ServerInfo {
  ip: string;
  port: number;
  baseUrl: string;
  server?: string;
  version?: string;
}

// Test if a specific URL is reachable
export const testConnection = async (url: string, timeout = NETWORK_TIMEOUT): Promise<boolean> => {
  try {
    console.log(`Testing: ${url}/health`);
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log(`✅ Success: ${url}`);
        return true;
      }
      
      console.log(`❌ Failed: ${url} (status: ${response.status})`);
      return false;
    } catch (fetchError) {
      clearTimeout(timeoutId);
      throw fetchError;
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.log(`⏱️ Timeout: ${url}`);
    } else {
      console.log(`❌ Error: ${url} - ${error.message}`);
    }
    return false;
  }
};

// Test multiple IPs concurrently
const testIPsConcurrently = async (ips: string[], ports: number[], onProgress?: (ip: string) => void): Promise<ServerInfo | null> => {
  // Create all combinations of IPs and ports
  const combinations: Array<{ip: string, port: number}> = [];
  for (const ip of ips) {
    for (const port of ports) {
      combinations.push({ ip, port });
    }
  }

  // Process in batches to avoid overwhelming the network
  for (let i = 0; i < combinations.length; i += CONCURRENT_SCANS) {
    const batch = combinations.slice(i, i + CONCURRENT_SCANS);
    
    // Test all combinations in this batch concurrently
    const promises = batch.map(async ({ ip, port }) => {
      if (onProgress) onProgress(ip);
      
      const baseUrl = `http://${ip}:${port}`;
      const isReachable = await testConnection(baseUrl, NETWORK_TIMEOUT);
      
      if (isReachable) {
        return { ip, port, baseUrl };
      }
      return null;
    });

    // Wait for all promises in this batch to complete
    const results = await Promise.all(promises);
    
    // Return the first successful result
    const successfulResult = results.find(result => result !== null);
    if (successfulResult) {
      return successfulResult;
    }

    // Small delay between batches to be network-friendly
    if (i + CONCURRENT_SCANS < combinations.length) {
      await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
    }
  }

  return null;
};

// Generate smart IP list (most likely IPs first)
const generateSmartIPList = (): string[] => {
  const priorityIPs = [
    '192.168.1.100', // Common backend IP
    '192.168.1.1',   // Router IP
    '192.168.1.10',  // Common static IP
    '192.168.1.2',   // Second device
    '192.168.1.50',  // Mid-range IP
    '192.168.1.101', // Just outside our range but common
    '192.168.1.5',   // Common static
    '192.168.1.20',  // Common static
    '192.168.1.254', // High-end router IP
  ];

  // Generate remaining IPs in a smart order
  const remainingIPs: string[] = [];
  
  // Add common ranges first (1-30, 90-110, then fill the middle)
  const ranges = [
    { start: 1, end: 30 },    // Router and common static IPs
    { start: 90, end: 110 },  // High-end static IPs
    { start: 31, end: 89 },   // Fill the middle
    { start: 111, end: 255 }, // Rest of the range
  ];

  for (const range of ranges) {
    for (let i = range.start; i <= range.end; i++) {
      const ip = `${TARGET_IP_RANGE}${i}`;
      if (!priorityIPs.includes(ip)) {
        remainingIPs.push(ip);
      }
    }
  }

  return [...priorityIPs, ...remainingIPs];
};

// Discover backend server on the local network (with concurrent scanning)
export const discoverBackendServer = async (onProgress?: (message: string) => void): Promise<ServerInfo | null> => {
  console.log('🔍 Starting fast concurrent backend discovery...');
  console.log(`� Scanning ${TARGET_IP_RANGE}${IP_START} to ${TARGET_IP_RANGE}${IP_END} with ${CONCURRENT_SCANS} concurrent connections`);

  if (onProgress) onProgress('Starting fast discovery...');

  // First, try the most common IPs with all ports
  const priorityIPs = [
    '192.168.1.100',
    '192.168.1.1',
    '192.168.1.10',
    '192.168.1.2',
  ];

  if (onProgress) onProgress('Testing priority IPs...');
  console.log('🎯 Testing priority IPs concurrently...');
  
  const priorityResult = await testIPsConcurrently(priorityIPs, COMMON_PORTS, (ip) => {
    console.log(`Testing priority: ${ip}`);
    if (onProgress) onProgress(`Testing ${ip}...`);
  });

  if (priorityResult) {
    console.log(`✅ Found backend server at: ${priorityResult.baseUrl}`);
    if (onProgress) onProgress(`Found server at ${priorityResult.ip}!`);
    return priorityResult;
  }

  // If priority IPs don't work, do a smart concurrent scan of all IPs
  if (onProgress) onProgress('Scanning all IPs concurrently...');
  console.log('🔍 Scanning all IPs with concurrent connections...');
  
  const allIPs = generateSmartIPList();
  const remainingIPs = allIPs.filter(ip => !priorityIPs.includes(ip));

  const fullScanResult = await testIPsConcurrently(remainingIPs, COMMON_PORTS, (ip) => {
    console.log(`Scanning: ${ip}`);
    if (onProgress) onProgress(`Scanning ${ip}...`);
  });

  if (fullScanResult) {
    console.log(`✅ Found backend server at: ${fullScanResult.baseUrl}`);
    if (onProgress) onProgress(`Found server at ${fullScanResult.ip}!`);
    return fullScanResult;
  }

  console.log('❌ No backend server found in 192.168.1.x range');
  if (onProgress) onProgress('No server found');
  return null;
};

// Get detailed server information
export const getServerInfo = async (baseUrl: string): Promise<ServerInfo | null> => {
  try {
    const response = await fetch(`${baseUrl}/api/discovery`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        ip: data.ip,
        port: data.port,
        baseUrl: data.baseUrl,
        server: data.server,
        version: data.version,
      };
    }
  } catch (error) {
    console.error('Error getting server info:', error);
  }
  
  return null;
};

// Auto-discover and update API configuration
export const autoDiscoverAPI = async (onProgress?: (message: string) => void): Promise<string | null> => {
  try {
    const serverInfo = await discoverBackendServer(onProgress);
    
    if (serverInfo) {
      const detailedInfo = await getServerInfo(serverInfo.baseUrl);
      return detailedInfo?.baseUrl || serverInfo.baseUrl;
    }
    
    return null;
  } catch (error) {
    console.error('Auto-discovery failed:', error);
    return null;
  }
};

// Manual IP address input validation
export const validateIPAddress = (ip: string): boolean => {
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(ip);
};

// Get device's local IP address (for reference)
export const getDeviceIP = async (): Promise<string | null> => {
  try {
    // Create timeout promise
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 5000);
    });
    
    // Race between fetch and timeout
    const response = await Promise.race([
      fetch('https://api.ipify.org?format=json'),
      timeoutPromise
    ]);
    
    if (response.ok) {
      const data = await response.json();
      return data.ip;
    }
  } catch (error) {
    console.log('Could not get device IP:', error);
  }
  
  return null;
};