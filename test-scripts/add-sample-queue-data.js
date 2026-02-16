// Add sample queue data for testing
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000/api';

const sampleData = [
  {
    customer_name: 'John Doe',
    service_type: 'CASHIER',
    service_number: 'C001',
    priority: 'regular'
  },
  {
    customer_name: 'Jane Smith',
    service_type: 'CASHIER',
    service_number: 'C002',
    priority: 'priority'
  },
  {
    customer_name: 'Bob Johnson',
    service_type: 'LABORATORY',
    service_number: 'L001',
    priority: 'regular'
  },
  {
    customer_name: 'Alice Brown',
    service_type: 'OPD',
    service_number: 'O001',
    priority: 'regular'
  },
  {
    customer_name: 'Charlie Wilson',
    service_type: 'OPD',
    service_number: 'O002',
    priority: 'priority'
  }
];

async function addSampleData() {
  console.log('Adding sample queue data...');
  
  for (const data of sampleData) {
    try {
      const response = await fetch(`${API_BASE}/queue`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        console.log(`✅ Added: ${data.customer_name} - ${data.service_type} (${data.priority})`);
      } else {
        console.error(`❌ Failed to add ${data.customer_name}:`, result.error);
      }
    } catch (error) {
      console.error(`❌ Error adding ${data.customer_name}:`, error.message);
    }
  }
  
  console.log('\nSample data addition complete!');
  console.log('You can now test the teller-caller app with real queue data.');
}

addSampleData();