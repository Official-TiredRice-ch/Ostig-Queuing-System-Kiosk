// Test if backend is accessible from network
const { getLocalIPAddress } = require('./utils/network');

const localIP = getLocalIPAddress();
const port = 3000;

console.log('=================================');
console.log('Backend Connection Test');
console.log('=================================');
console.log('');
console.log(`Your computer's IP: ${localIP}`);
console.log(`Backend should be at: http://${localIP}:${port}`);
console.log('');
console.log('To test from your phone:');
console.log(`1. Open browser on your phone`);
console.log(`2. Go to: http://${localIP}:${port}`);
console.log(`3. You should see: "Teller Backend API is running!"`);
console.log('');
console.log('If it doesn\'t work:');
console.log('- Make sure backend is running (npm run dev)');
console.log('- Check Windows Firewall settings');
console.log('- Make sure both devices are on same WiFi');
console.log('=================================');
