import fetch from 'node-fetch';

async function testServerUrl(url, timeout = 2000) {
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
        return true;
      }
    }
    
    return false;
  } catch (error) {
    return false;
  }
}

async function quickScan() {
  const port = 3000;
  const timeout = 1000;
  
  const ranges = ['192.168.1', '192.168.0', '10.0.0', '172.16.0'];
  const commonIPs = [1, 2, 10, 20, 30, 40, 50, 100, 101, 102, 200, 254];
  
  console.log('🔍 Quick scanning common IPs...');
  console.time('Quick Scan');
  
  const tests = [];
  for (const range of ranges) {
    for (const ip of commonIPs) {
      const url = `http://${range}.${ip}:${port}`;
      tests.push(
        testServerUrl(url, timeout).then(success => 
          success ? url : null
        )
      );
    }
  }
  
  const results = await Promise.all(tests);
  const found = results.find(url => url !== null);
  
  console.timeEnd('Quick Scan');
  
  if (found) {
    console.log(`✅ Found server at ${found}`);
    
    // Test the API
    console.log('\n🧪 Testing API endpoints...');
    const healthResponse = await fetch(`${found}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ /health:', healthData);
    
    const queueResponse = await fetch(`${found}/api/queue`);
    const queueData = await queueResponse.json();
    console.log(`✅ /api/queue: Found ${queueData.length} items`);
    
    console.log('\n🎉 Fast discovery test PASSED!');
  } else {
    console.log('❌ No server found in common IPs');
  }
  
  return found;
}

console.log('🚀 Testing FAST auto-discovery...\n');
quickScan().catch(console.error);