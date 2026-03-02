// Network Discovery Utility for TV Queue Display

// Specific IP range for scanning (192.168.1.1 to 192.168.1.255)
const TARGET_IP_RANGE = '192.168.1.';
const IP_START = 1;
const IP_END = 255;

// Common ports for the backend
const COMMON_PORTS = [3000, 3001, 8000];

// Timeout for network requests (in milliseconds)
const NETWORK_TIMEOUT = 3000; // Increased for TV

// Concurrent scanning settings
const CONCURRENT_SCANS = 5; // Reduced for TV (less powerful than phones)
const BATCH_DELAY = 300; // Longer delay between batches

interface ServerInfo {
  ip: string;
  port: number;
  baseUrl: string;
}

// Test if a specific URL is reachable
export const testConnection = async (url: string, timeout = NETWORK_TIMEOUT): Promise<boolean> => {
  try {
    console.log(`Testing: ${url}/health`);
    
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
    }
    return false;
  }
};

// Test multiple IPs concurrently
const testIPsConcurrently = async (ips: string[], ports: number[]): Promise<ServerInfo | null> => {
  const combinations: Array<{ip: string, port: number}> = [];
  for (const ip of ips) {
    for (const port of ports) {
      combinations.push({ ip, port });
    }
  }

  for (let i = 0; i < combinations.length; i += CONCURRENT_SCANS) {
    const batch = combinations.slice(i, i + CONCURRENT_SCANS);
    
    const promises = batch.map(async ({ ip, port }) => {
      const baseUrl = `http://${ip}:${port}`;
      const isReachable = await testConnection(baseUrl, NETWORK_TIMEOUT);
      
      if (isReachable) {
        return { ip, port, baseUrl };
      }
      return null;
    });

    const results = await Promise.all(promises);
    const successfulResult = results.find(result => result !== null);
    if (successfulResult) {
      return successfulResult;
    }

    if (i + CONCURRENT_SCANS < combinations.length) {
      await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
    }
  }

  return null;
};

// Generate smart IP list (most likely IPs first)
const generateSmartIPList = (): string[] => {
  const priorityIPs = [
    '192.168.1.30',  // Your current backend IP
    '192.168.1.20',  // Previous backend IP
    '192.168.1.100',
    '192.168.1.1',
    '192.168.1.10',
    '192.168.1.2',
    '192.168.1.50',
    '192.168.1.5',
    '192.168.1.254',
  ];

  const remainingIPs: string[] = [];
  
  const ranges = [
    { start: 1, end: 30 },
    { start: 90, end: 110 },
    { start: 31, end: 89 },
    { start: 111, end: 255 },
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

// Discover backend server on the local network
export const discoverBackendServer = async (): Promise<ServerInfo | null> => {
  console.log('🔍 TV Display: Starting backend discovery...');
  console.log(`📡 Scanning ${TARGET_IP_RANGE}${IP_START} to ${TARGET_IP_RANGE}${IP_END}`);

  // First, try priority IPs
  const priorityIPs = [
    '192.168.1.30',  // Your current backend IP
    '192.168.1.20',
    '192.168.1.100',
    '192.168.1.1',
    '192.168.1.10',
  ];

  console.log('🎯 Testing priority IPs...');
  const priorityResult = await testIPsConcurrently(priorityIPs, COMMON_PORTS);

  if (priorityResult) {
    console.log(`✅ Found backend server at: ${priorityResult.baseUrl}`);
    return priorityResult;
  }

  // If priority IPs don't work, scan full range
  console.log('🔍 Scanning full IP range...');
  const allIPs = generateSmartIPList();
  const remainingIPs = allIPs.filter(ip => !priorityIPs.includes(ip));

  const fullScanResult = await testIPsConcurrently(remainingIPs, COMMON_PORTS);

  if (fullScanResult) {
    console.log(`✅ Found backend server at: ${fullScanResult.baseUrl}`);
    return fullScanResult;
  }

  console.log('❌ No backend server found');
  return null;
};

// Auto-discover and return base URL
export const autoDiscoverAPI = async (): Promise<string | null> => {
  try {
    const serverInfo = await discoverBackendServer();
    return serverInfo?.baseUrl || null;
  } catch (error) {
    console.error('Auto-discovery failed:', error);
    return null;
  }
};
