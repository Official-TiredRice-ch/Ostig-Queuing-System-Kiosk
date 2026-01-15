#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');

console.log('🔧 Installing Auto-Start for Teller Backend...\n');

const currentDir = __dirname;
const startupFolder = path.join(os.homedir(), 'AppData', 'Roaming', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');

// Create a batch file in startup folder
const batchContent = `@echo off
cd /d "${currentDir}\\backend"
node auto-start.js
`;

const startupBatchFile = path.join(startupFolder, 'TellerBackend.bat');

try {
  fs.writeFileSync(startupBatchFile, batchContent);
  console.log('✅ Auto-start installed successfully!');
  console.log(`📁 Startup file created: ${startupBatchFile}`);
  console.log('\n🎉 Your Teller backend will now start automatically when Windows starts!');
  console.log('\n📋 To remove auto-start:');
  console.log(`   Delete: ${startupBatchFile}`);
} catch (error) {
  console.error('❌ Failed to install auto-start:', error.message);
  console.log('\n📝 Manual setup:');
  console.log('1. Copy start-teller-backend.bat to your Windows Startup folder');
  console.log(`2. Startup folder: ${startupFolder}`);
}

console.log('\n=================================');
console.log('🚀 Complete Automatic Setup:');
console.log('=================================');
console.log('✅ Backend auto-starts with Windows');
console.log('✅ React Native app auto-discovers server');
console.log('✅ Automatic network change detection');
console.log('✅ Auto-retry on API failures');
console.log('✅ No manual setup needed anymore!');
console.log('=================================');