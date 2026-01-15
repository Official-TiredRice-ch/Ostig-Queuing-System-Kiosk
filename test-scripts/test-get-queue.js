// Test getting queue data
async function testGetQueue() {
  try {
    console.log('Getting queue data...');
    
    const response = await fetch('http://192.168.101.12:3000/api/queue');
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Queue data:', JSON.stringify(data, null, 2));
    } else {
      console.log('❌ Error getting queue data:', response.status);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
}

testGetQueue();