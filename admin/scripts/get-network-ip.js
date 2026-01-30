const os = require('os');

function getLocalIPAddress() {
  const interfaces = os.networkInterfaces();
  
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }
  
  return 'localhost';
}

const ip = getLocalIPAddress();
const port = process.env.PORT || 8081;

console.log('\n=================================');
console.log('Admin Dashboard Network Access');
console.log('=================================\n');
console.log(`Local Access:   http://localhost:${port}`);
console.log(`Network Access: http://${ip}:${port}`);
console.log('\nShare the Network Access URL with other devices on your network!\n');

module.exports = { getLocalIPAddress };
