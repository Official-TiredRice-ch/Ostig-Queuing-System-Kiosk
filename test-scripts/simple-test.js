const fetch = require('node-fetch');

async function testServer() {
  try {
    console.log('Testing server at http://192.168.1.30:3000/health...');
    const response = await fetch('http://192.168.1.30:3000/health');
    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Response data:', data);
      console.log('✅ Server is reachable!');
    } else {
      console.log('❌ Server returned error status');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testServer();