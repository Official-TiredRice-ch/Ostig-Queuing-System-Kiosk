#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Teller App for new device...\n');

// Step 1: Install backend dependencies
console.log('📦 Installing backend dependencies...');
try {
  process.chdir(path.join(__dirname, 'backend'));
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed\n');
} catch (error) {
  console.error('❌ Failed to install backend dependencies:', error.message);
  process.exit(1);
}

// Step 2: Install frontend dependencies
console.log('📦 Installing frontend dependencies...');
try {
  process.chdir(path.join(__dirname, 'teller'));
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Frontend dependencies installed\n');
} catch (error) {
  console.error('❌ Failed to install frontend dependencies:', error.message);
  process.exit(1);
}

// Step 3: Go back to root and update IP
process.chdir(__dirname);

// Get network IP
const { getLocalIPAddress } = require('./backend/utils/network');
const currentIP = getLocalIPAddress();
console.log(`🌐 Detected IP address: ${currentIP}`);

// Step 4: Update React Native config
console.log('⚙️ Updating React Native configuration...');
const configPath = path.join(__dirname, 'teller', 'config', 'api.js');

try {
  let configContent = fs.readFileSync(configPath, 'utf8');
  
  // Update the fallback IP in the getCommonLocalIPs function
  const currentNetworkRange = currentIP.substring(0, currentIP.lastIndexOf('.') + 1);
  
  // Add current network range to the ranges array if not present
  const rangesRegex = /(const ranges = \[[\s\S]*?\];)/;
  const rangesMatch = configContent.match(rangesRegex);
  
  if (rangesMatch) {
    let rangesContent = rangesMatch[1];
    const currentRange = `'${currentNetworkRange}',`;
    
    if (!rangesContent.includes(currentRange)) {
      // Add current range at the beginning
      rangesContent = rangesContent.replace(
        'const ranges = [',
        `const ranges = [\n      ${currentRange}   // Current network`
      );
      configContent = configContent.replace(rangesRegex, rangesContent);
    }
  }
  
  fs.writeFileSync(configPath, configContent);
  console.log('✅ React Native config updated\n');
  
} catch (error) {
  console.error('❌ Error updating config:', error.message);
}

// Step 5: Create database directory
console.log('🗄️ Setting up database...');
const dbDir = path.join(__dirname, 'backend', 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
console.log('✅ Database directory ready\n');

// Step 6: Create .env file if it doesn't exist
const envPath = path.join(__dirname, 'backend', '.env');
if (!fs.existsSync(envPath)) {
  console.log('⚙️ Creating .env file...');
  fs.writeFileSync(envPath, `PORT=3000\nNODE_ENV=development\n`);
  console.log('✅ .env file created\n');
}

// Step 7: Test backend startup
console.log('🧪 Testing backend startup...');
try {
  process.chdir(path.join(__dirname, 'backend'));
  
  // Start server in background for testing
  const { spawn } = require('child_process');
  const serverProcess = spawn('node', ['server.js'], { 
    stdio: 'pipe',
    detached: false 
  });
  
  // Wait for server to start
  await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => {
      serverProcess.kill();
      reject(new Error('Server startup timeout'));
    }, 10000);
    
    serverProcess.stdout.on('data', (data) => {
      output += data.toString();
      if (output.includes('Server running on port')) {
        clearTimeout(timeout);
        serverProcess.kill();
        resolve();
      }
    });
    
    serverProcess.stderr.on('data', (data) => {
      console.error('Server error:', data.toString());
    });
  });
  
  console.log('✅ Backend startup test passed\n');
  
} catch (error) {
  console.error('❌ Backend startup test failed:', error.message);
}

// Final instructions
console.log('🎉 Setup Complete!\n');
console.log('=================================');
console.log('Your Teller App is ready to use!');
console.log('=================================');
console.log(`📱 Backend will run on: http://${currentIP}:3000`);
console.log(`🌐 Local access: http://localhost:3000`);
console.log('');
console.log('🚀 To start development:');
console.log('  1. Backend: cd backend && npm run dev');
console.log('  2. Frontend: cd teller && npm start');
console.log('');
console.log('🔄 If you change WiFi networks:');
console.log('  Run: node update-ip.js');
console.log('');
console.log('📋 Available commands:');
console.log('  npm run update-ip    - Update IP for new network');
console.log('  npm run start-backend - Start backend server');
console.log('  npm run setup        - Update IP and start backend');
console.log('=================================');

// Go back to root
process.chdir(__dirname);