#!/usr/bin/env node

// Set environment variable to allow network access
process.env.EXPO_DEVTOOLS_LISTEN_ADDRESS = '0.0.0.0';

// Start Expo web
const { spawn } = require('child_process');

const expo = spawn('npx', ['expo', 'start', '--web'], {
  stdio: 'inherit',
  shell: true,
  env: process.env
});

expo.on('error', (err) => {
  console.error('Failed to start Expo:', err);
  process.exit(1);
});

expo.on('exit', (code) => {
  process.exit(code);
});
