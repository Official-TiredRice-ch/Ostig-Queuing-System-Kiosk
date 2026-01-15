// Quick test to verify database connection and API
const fetch = require('node-fetch');

async function testAPI() {
  try {
    // Test adding a ticket
    console.log('Testing API...');
    
    const response = await fetch('http://localhost:3000/api/queue', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer_name: 'Test Customer',
        service_type: 'Teller',
        service_number: 'T-1',
        priority: 'regular'
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Ticket saved successfully:', result);
      
      // Test getting all tickets
      const getResponse = await fetch('http://localhost:3000/api/queue');
      const tickets = await getResponse.json();
      console.log('✅ Retrieved tickets:', tickets);
    } else {
      console.log('❌ Failed to save ticket:', response.status);
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

testAPI();