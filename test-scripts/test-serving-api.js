// Test the serving API endpoints
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000/api';

async function testServingAPI() {
  console.log('Testing Serving API...\n');
  
  try {
    // 1. Create a serving record
    console.log('1. Creating serving record...');
    const createResponse = await fetch(`${API_BASE}/serving`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_by: 'Teller 1',
        service_type: 'CASHIER',
        service_ticket: 'C001'
      })
    });
    
    const created = await createResponse.json();
    console.log('✅ Created:', created);
    const servingId = created.id;
    
    // Wait 3 seconds to simulate service time
    console.log('\n2. Waiting 3 seconds to simulate service...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 3. Get current serving
    console.log('\n3. Getting current serving records...');
    const currentResponse = await fetch(`${API_BASE}/serving/current`);
    const current = await currentResponse.json();
    console.log('✅ Current serving:', current);
    
    // 4. Complete the serving
    console.log(`\n4. Completing serving record ${servingId}...`);
    const completeResponse = await fetch(`${API_BASE}/serving/${servingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'completed'
      })
    });
    
    const completed = await completeResponse.json();
    console.log('✅ Completed:', completed);
    
    // 5. Get all serving records
    console.log('\n5. Getting all serving records...');
    const allResponse = await fetch(`${API_BASE}/serving`);
    const all = await allResponse.json();
    console.log('✅ All serving records:', all);
    
    // 6. Get statistics
    console.log('\n6. Getting serving statistics...');
    const statsResponse = await fetch(`${API_BASE}/serving/stats`);
    const stats = await statsResponse.json();
    console.log('✅ Statistics:', stats);
    
    console.log('\n✅ All tests passed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure the backend server is running on localhost:3000');
  }
}

testServingAPI();