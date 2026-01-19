// Test Auto-Discovery Functionality
// This simulates what the mobile app will do to find the server

import fetch from 'node-fetch';

class ServerDiscovery {
  async getNetworkInfo() {
    return {
      commonRanges: [
        '192.168.1',   // Most common home router range
        '192.168.0',   // Alternative home router range  
        '10.0.0',      // Some routers use this
        '172.16.0',    // Corporate networks sometimes
      ]
    };
  }

  async testServerUrl(url, timeout = 2000) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data && data.status === 'OK') {
          console.log(`✅ Found backend server at ${url}`);
          return true;
        }
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  async scanForServer(networkInfo) {
    const { commonRanges } = networkInfo;
    const port = 3000;
    const timeout = 1500;

    console.log('🔍 Scanning network ranges for backend server...');

    // Try most common IPs first (router, common static IPs)
    const priorityIPs = [1, 2, 10, 20, 30, 40, 50, 100, 101, 102, 254];
    
    for (const range of commonRanges) {
      console.log(`🔍 Scanning ${range}.x:${port} (priority IPs first)...`);
      
      // First try priority IPs
      for (const ip of priorityIPs) {
        const url = `http://${range}.${ip}:${port}`;
        if (await this.testServerUrl(url, timeout)) {
          return url;
        }
      }
      
      // Then scan remaining IPs in smaller batches
      const batchSize = 10;
      for (let start = 1; start <= 254; start += batchSize) {
        const batch = [];
        const end = Math.min(start + batchSize - 1, 254);
        
        for (let i = start; i <= end; i++) {
          // Skip priority IPs we already tested
          if (priorityIPs.includes(i)) continue;
          
          const ip = `${range}.${i}`;
          const url = `http://${ip}:${port}`;
          batch.push(this.testServerUrl(url, timeout));
        }

        const results = await Promise.allSettled(batch);
        
        for (let i = 0; i < results.length; i++) {
          if (results[i].status === 'fulfilled' && results[i].value) {
            // Find the actual IP (accounting for skipped priority IPs)
            let actualIndex = 0;
            for (let j = start; j <= end; j++) {
              if (!priorityIPs.includes(j)) {
                if (actualIndex === i) {
                  const serverUrl = `http://${range}.${j}:${port}`;
                  return serverUrl;
                }
                actualIndex++;
              }
            }
          }
        }
        
        // Show progress
        process.stdout.write('.');
      }
      console.log(''); // New line after each range
    }

    return null;
  }

  async discoverServer() {
    console.log('🚀 Starting automatic server discovery...');
    console.log('This simulates what your mobile app will do.\n');
    
    const networkInfo = await this.getNetworkInfo();
    const serverUrl = await this.scanForServer(networkInfo);
    
    if (serverUrl) {
      console.log(`\n✅ SUCCESS! Server discovered at: ${serverUrl}`);
      
      // Test the API endpoints
      console.log('\n🧪 Testing API endpoints...');
      try {
        const healthResponse = await fetch(`${serverUrl}/health`);
        const healthData = await healthResponse.json();
        console.log('✅ /health:', healthData);
        
        const queueResponse = await fetch(`${serverUrl}/api/queue`);
        const queueData = await queueResponse.json();
        console.log(`✅ /api/queue: Found ${queueData.length} items in queue`);
        
        console.log('\n🎉 Auto-discovery test PASSED!');
        console.log('Your mobile app will automatically connect to this server.');
        
      } catch (error) {
        console.log('❌ API test failed:', error.message);
      }
    } else {
      console.log('\n❌ No server found on the network.');
      console.log('Make sure your backend is running with: npm run dev');
    }
  }
}

// Run the test
const discovery = new ServerDiscovery();
discovery.discoverServer().catch(console.error);