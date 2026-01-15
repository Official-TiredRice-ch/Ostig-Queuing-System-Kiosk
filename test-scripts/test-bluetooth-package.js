// Test if Bluetooth Package is Working
console.log('📱 BLUETOOTH PACKAGE TEST');
console.log('=========================\n');

// Test the same import logic as our app
let BluetoothManager, BluetoothEscposPrinter;
let hasBluetoothPackage = false;

try {
  console.log('🔄 Attempting to load Bluetooth package...');
  const bluetoothPackage = require('react-native-bluetooth-escpos-printer');
  BluetoothManager = bluetoothPackage.BluetoothManager;
  BluetoothEscposPrinter = bluetoothPackage.BluetoothEscposPrinter;
  hasBluetoothPackage = true;
  console.log('✅ SUCCESS: Bluetooth package loaded successfully!');
  console.log('📦 Package contents:', Object.keys(bluetoothPackage));
} catch (error) {
  console.log('❌ FAILED: Bluetooth package not available');
  console.log('📝 Error:', error.message);
  hasBluetoothPackage = false;
}

console.log('\n📊 RESULTS:');
console.log('==========');
console.log('Package Available:', hasBluetoothPackage ? '✅ YES' : '❌ NO');
console.log('BluetoothManager:', BluetoothManager ? '✅ Loaded' : '❌ Missing');
console.log('BluetoothEscposPrinter:', BluetoothEscposPrinter ? '✅ Loaded' : '❌ Missing');

if (hasBluetoothPackage) {
  console.log('\n🎉 GOOD NEWS:');
  console.log('• Bluetooth package is working');
  console.log('• Your app should use REAL printing mode');
  console.log('• Check app console for "✅ Bluetooth package loaded successfully"');
  console.log('• Printer status should NOT show "Mock Mode"');
  console.log('\n🔧 IF STILL NOT PRINTING:');
  console.log('• Check printer pairing and connection');
  console.log('• Verify printer permissions');
  console.log('• Try the printer settings ⚙️ button');
  console.log('• Use "Scan for Printers" and "Test Print"');
} else {
  console.log('\n⚠️ ISSUE FOUND:');
  console.log('• Bluetooth package is not working');
  console.log('• Your app is running in MOCK MODE');
  console.log('• This is why nothing prints to physical printer');
  console.log('\n🔧 SOLUTIONS:');
  console.log('1. Rebuild the React Native app:');
  console.log('   cd teller && npx react-native run-android');
  console.log('2. Clear Metro cache:');
  console.log('   cd teller && npx react-native start --reset-cache');
  console.log('3. Check if running on device (not simulator)');
  console.log('4. Verify Android/iOS Bluetooth permissions');
}

console.log('\n📱 NEXT STEPS:');
if (hasBluetoothPackage) {
  console.log('1. Open your app');
  console.log('2. Check if printer status shows "Mock Mode"');
  console.log('3. If no "Mock Mode" → Bluetooth connection issue');
  console.log('4. If shows "Mock Mode" → Package loading issue in app');
} else {
  console.log('1. Rebuild your React Native app');
  console.log('2. Run on physical device (not simulator)');
  console.log('3. Check Metro bundler logs for errors');
  console.log('4. Verify package installation');
}

console.log('\n🎯 This test helps identify if the issue is:');
console.log('• Package loading (Mock Mode)');
console.log('• Bluetooth connection (Real Mode but no print)');
console.log('\nRun this and let me know the results! 🚀');