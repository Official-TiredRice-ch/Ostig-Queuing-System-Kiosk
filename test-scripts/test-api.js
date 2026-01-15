// Test the API directly
async function testAPI() {
  try {
    console.log('Testing API at http://192.168.101.12:3000/api/queue');
    
    const response = await fetch('http://192.168.101.12:3000/api/queue', {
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

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Success:', result);
    } else {
      const errorText = await response.text();
      console.log('❌ Error response:', errorText);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
}

testAPI();