const fs = require('fs');
const path = require('path');
const { getLocalIPAddress } = require('./backend/utils/network');

// Get current IP
const currentIP = getLocalIPAddress();
console.log(`Current IP: ${currentIP}`);

// Update the React Native config file
const configPath = path.join(__dirname, 'teller', 'config', 'api.js');

try {
  let configContent = fs.readFileSync(configPath, 'utf8');
  
  // Find and replace the fallback IP
  const ipRegex = /const fallbackIP = '[^']+'/;
  const newFallbackLine = `const fallbackIP = '${currentIP}'`;
  
  if (configContent.match(ipRegex)) {
    configContent = configContent.replace(ipRegex, newFallbackLine);
  } else {
    // If pattern not found, add it after the class constructor
    const constructorRegex = /(constructor\(\) \{[\s\S]*?this\.isDiscovered = false;)/;
    configContent = configContent.replace(constructorRegex, `$1\n    this.fallbackIP = '${currentIP}';`);
  }
  
  fs.writeFileSync(configPath, configContent);
  console.log('✅ Updated React Native config with current IP');
  console.log(`📱 Your app will now try to connect to: http://${currentIP}:3000`);
  
} catch (error) {
  console.error('❌ Error updating config:', error.message);
}

console.log('\n=================================');
console.log('Quick Setup Instructions:');
console.log('=================================');
console.log('1. Start your backend: cd backend && npm run dev');
console.log(`2. Your backend will be available at: http://${currentIP}:3000`);
console.log('3. Your React Native app will automatically find it!');
console.log('4. If you change WiFi, just run: node update-ip.js');
console.log('=================================');