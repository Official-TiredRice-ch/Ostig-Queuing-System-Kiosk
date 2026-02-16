// Test the new queue stats by service endpoint
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000/api';

async function testQueueByService() {
  console.log('Testing queue stats by service endpoint...\n');
  
  try {
    // Test the new endpoint
    const response = await fetch(`${API_BASE}/queue/stats/by-service`);
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Queue stats by service:');
      console.log(JSON.stringify(data, null, 2));
      
      // Transform to services format
      console.log('\n📊 Transformed for teller-caller:');
      const servicesData = data.map(stat => ({
        name: stat.service_type,
        last: stat.last_served_number || 'None',
        regCount: stat.regular_waiting,
        priCount: stat.priority_waiting,
      }));
      
      console.log(JSON.stringify(servicesData, null, 2));
    } else {
      console.error('❌ Error:', data.error);
    }
  } catch (error) {
    console.error('❌ Connection error:', error.message);
    console.log('\n💡 Make sure the backend server is running on localhost:3000');
  }
}

testQueueByService();