// Test Philippine Timezone (UTC+8) for serving records
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000/api';

async function testPhilippineTimezone() {
  console.log('Testing Philippine Timezone (UTC+8)...\n');
  
  try {
    // Get current time
    const now = new Date();
    console.log('Current UTC time:', now.toISOString());
    console.log('Current local time:', now.toLocaleString());
    
    // Calculate Philippine time (UTC+8)
    const philippineTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
    console.log('Expected Philippine time:', philippineTime.toISOString());
    console.log('');
    
    // Create a serving record
    console.log('Creating serving record...');
    const response = await fetch(`${API_BASE}/serving`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_by: 'Test Teller',
        service_type: 'CASHIER',
        service_ticket: 'TEST-001'
      })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Serving record created:');
      console.log('   ID:', result.id);
      console.log('   Created at:', result.created_at);
      console.log('');
      
      // Verify the time is Philippine time
      const createdTime = new Date(result.created_at + 'Z'); // Add Z to treat as UTC
      const expectedTime = new Date(philippineTime.toISOString().replace('T', ' ').substring(0, 19) + 'Z');
      
      const timeDiff = Math.abs(createdTime.getTime() - expectedTime.getTime());
      
      if (timeDiff < 2000) { // Within 2 seconds
        console.log('✅ Timezone is correct! (UTC+8 Philippine Time)');
      } else {
        console.log('❌ Timezone mismatch!');
        console.log('   Expected:', expectedTime.toISOString());
        console.log('   Got:', createdTime.toISOString());
      }
      
      // Get the record to verify
      console.log('\nFetching record from database...');
      const getResponse = await fetch(`${API_BASE}/serving`);
      const records = await getResponse.json();
      const latestRecord = records[0];
      
      console.log('Latest record:');
      console.log('   Created at:', latestRecord.created_at);
      console.log('   Status:', latestRecord.status);
      
    } else {
      console.error('❌ Error:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Connection error:', error.message);
    console.log('\n💡 Make sure the backend server is running on localhost:3000');
  }
}

testPhilippineTimezone();