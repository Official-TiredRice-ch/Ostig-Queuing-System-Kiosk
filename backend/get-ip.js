const { getLocalIPAddress } = require('./utils/network');

console.log('=================================');
console.log('Your Current Network Information:');
console.log('=================================');
console.log(`Local IP Address: ${getLocalIPAddress()}`);
console.log(`Backend URL: http://${getLocalIPAddress()}:3000`);
console.log('');
console.log('Update your React Native config with this IP:');
console.log(`DEV_SERVER_IP = '${getLocalIPAddress()}'`);
console.log('=================================');