// Test if backend is accessible from network
const http = require('http');
const os = require('os');

function getLocalIPAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const localIP = getLocalIPAddress();
const port = 3000;

console.log('\n========================================');
console.log('🔍 NETWORK ACCESS TEST');
console.log('========================================\n');

console.log(`Your computer IP: ${localIP}`);
console.log(`Backend should be at: http://${localIP}:${port}\n`);

// Test 1: Localhost
console.log('Test 1: Testing localhost...');
testConnection('localhost', port, (success) => {
  if (success) {
    console.log('✅ Localhost works!\n');
    
    // Test 2: Local IP
    console.log('Test 2: Testing local IP...');
    testConnection(localIP, port, (success) => {
      if (success) {
        console.log('✅ Local IP works!\n');
        console.log('========================================');
        console.log('✅ BACKEND IS ACCESSIBLE');
        console.log('========================================\n');
        console.log('Your phone should connect to:');
        console.log(`http://${localIP}:${port}\n`);
        console.log('Try this URL in your phone browser first!');
        console.log(`http://${localIP}:${port}/health\n`);
        console.log('If phone browser works but app doesn\'t:');
        console.log('- Make sure you rebuilt the app after the fix');
        console.log('- Try manual setup in app with IP: ' + localIP);
        console.log('- Port: 3000\n');
      } else {
        console.log('❌ Local IP failed!\n');
        console.log('========================================');
        console.log('⚠️  FIREWALL ISSUE DETECTED');
        console.log('========================================\n');
        console.log('Your backend is running but not accessible from network.');
        console.log('This is likely a Windows Firewall issue.\n');
        console.log('FIX:');
        console.log('1. Open Windows Defender Firewall');
        console.log('2. Click "Allow an app through firewall"');
        console.log('3. Click "Change settings"');
        console.log('4. Find "Node.js" and check BOTH Private and Public');
        console.log('5. Click OK');
        console.log('6. Restart backend server\n');
        console.log('OR run this command as Administrator:');
        console.log('netsh advfirewall firewall add rule name="Node.js Server" dir=in action=allow protocol=TCP localport=3000\n');
      }
    });
  } else {
    console.log('❌ Localhost failed!\n');
    console.log('Backend server is not running!');
    console.log('Start it with: node backend/server.js\n');
  }
});

function testConnection(host, port, callback) {
  const options = {
    host: host,
    port: port,
    path: '/health',
    method: 'GET',
    timeout: 3000
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      callback(res.statusCode === 200);
    });
  });

  req.on('error', (err) => {
    callback(false);
  });

  req.on('timeout', () => {
    req.destroy();
    callback(false);
  });

  req.end();
}
