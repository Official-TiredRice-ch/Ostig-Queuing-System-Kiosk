#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Auto-starting Teller Backend...');

// Check if server is already running
const { execSync } = require('child_process');

function isPortInUse(port) {
  try {
    execSync(`netstat -an | findstr :${port}`, { stdio: 'pipe' });
    return true;
  } catch (error) {
    return false;
  }
}

function startServer() {
  if (isPortInUse(3000)) {
    console.log('✅ Server already running on port 3000');
    return;
  }

  console.log('🔄 Starting backend server...');
  
  const serverProcess = spawn('npm', ['run', 'dev'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true,
    detached: true
  });

  // Save process ID for later cleanup
  const pidFile = path.join(__dirname, '.server.pid');
  fs.writeFileSync(pidFile, serverProcess.pid.toString());

  console.log('✅ Backend server started automatically');
  console.log(`📝 Process ID saved to: ${pidFile}`);
}

startServer();