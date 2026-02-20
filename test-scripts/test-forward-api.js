import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api';

async function testForwardAPI() {
  console.log('Testing Forward API...\n');

  try {
    // Test 1: Get all forward records
    console.log('1. Testing GET /api/forward');
    const getResponse = await fetch(`${BASE_URL}/forward`);
    console.log('Status:', getResponse.status);
    console.log('Content-Type:', getResponse.headers.get('content-type'));
    
    if (getResponse.headers.get('content-type')?.includes('application/json')) {
      const getData = await getResponse.json();
      console.log('Response:', JSON.stringify(getData, null, 2));
    } else {
      const text = await getResponse.text();
      console.log('Response (text):', text.substring(0, 200));
    }
    console.log('');

    // Test 2: Create forward record
    console.log('2. Testing POST /api/forward');
    const createData = {
      forward_by: 'Test Teller',
      service_id: 1,
      service_ticket: 'T-999',
      service_type: 'Teller',
      message: 'Test forward message',
      group_by: 'TELLER 2',
      waiting_time: '5m 30s'
    };
    
    const postResponse = await fetch(`${BASE_URL}/forward`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(createData),
    });
    
    console.log('Status:', postResponse.status);
    console.log('Content-Type:', postResponse.headers.get('content-type'));
    
    if (postResponse.headers.get('content-type')?.includes('application/json')) {
      const postData = await postResponse.json();
      console.log('Response:', JSON.stringify(postData, null, 2));
    } else {
      const text = await postResponse.text();
      console.log('Response (text):', text.substring(0, 200));
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testForwardAPI();
