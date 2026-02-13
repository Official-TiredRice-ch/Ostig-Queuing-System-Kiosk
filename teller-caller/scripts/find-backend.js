#!/usr/bin/env node

// Simple script to help find the backend server IP address
const { exec } = require('child_process');
const os = require('os');

console.log('🔍 Finding Backend Server...\n');

// Get local network interfaces
function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        ips.push(interface.address);
      }
    }
  }
  
  return ips;
}

// Test if a URL is reachable
async function testURL(url) {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(false), 3000);
    
    exec(`curl -s --connect-timeout 3 "${url}/health" || wget -q --timeout=3 -O- "${url}/health" 2>/dev/null`, (error, stdout) => {
      clearTimeout(timeout);
      resolve(!error && stdout.includes('OK'));
    });
  });
}

async function findBackend() {
  const localIPs = getLocalIPs();
  const commonPorts = [3000, 3001, 8000, 8080];
  
  console.log('Local network IPs found:');
  localIPs.forEach(ip => console.log(`  - ${ip}`));
  console.log('');
  
  console.log('Testing common backend locations...\n');
  
  // Test localhost first
  for (const port of commonPorts) {
    const url = `http://localhost:${port}`;
    process.stdout.write(`Testing ${url}... `);
    
    if (await testURL(url)) {
      console.log('✅ FOUND!');
      console.log(`\n🎉 Backend server found at: ${url}`);
      console.log(`\nUpdate your teller-caller/config/api.ts:`);
      console.log(`const DEFAULT_IP = 'localhost';`);
      console.log(`const DEFAULT_PORT = ${port};`);
      return;
    } else {
      console.log('❌');
    }
  }
  
  // Test local network IPs
  for (const ip of localIPs) {
    for (const port of commonPorts) {
      const url = `http://${ip}:${port}`;
      process.stdout.write(`Testing ${url}... `);
      
      if (await testURL(url)) {
        console.log('✅ FOUND!');
        console.log(`\n🎉 Backend server found at: ${url}`);
        console.log(`\nUpdate your teller-caller/config/api.ts:`);
        console.log(`const DEFAULT_IP = '${ip}';`);
        console.log(`const DEFAULT_PORT = ${port};`);
        return;
      } else {
        console.log('❌');
      }
    }
  }
  
  console.log('\n❌ No backend server found.');
  console.log('\n💡 Make sure your backend server is running:');
  console.log('   cd backend');
  console.log('   npm start');
  console.log('\n💡 Or check if it\'s running on a different port.');
}

findBackend().catch(console.error);