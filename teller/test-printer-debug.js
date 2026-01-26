// Simple printer debug script
// Run this to test if the printer is receiving data

import thermalPrinter from './services/thermalPrinter';

async function debugPrinter() {
  console.log('🔧 PRINTER DEBUG TOOL');
  console.log('====================\n');

  try {
    // Step 1: Check Bluetooth
    console.log('1️⃣ Checking Bluetooth...');
    const btEnabled = await thermalPrinter.isBluetoothEnabled();
    console.log(`   Bluetooth: ${btEnabled ? '✅ ON' : '❌ OFF'}\n`);

    if (!btEnabled) {
      console.log('❌ Please turn on Bluetooth and try again');
      return;
    }

    // Step 2: Connect
    console.log('2️⃣ Connecting to printer...');
    console.log(`   Address: ${thermalPrinter.printerAddress}`);
    await thermalPrinter.autoConnect();
    console.log('   ✅ Connected!\n');

    // Step 3: Test print
    console.log('3️⃣ Sending test print...');
    await thermalPrinter.testPrint();
    console.log('   ✅ Test print sent!\n');

    // Step 4: Full ticket print
    console.log('4️⃣ Printing full ticket...');
    await thermalPrinter.printTicket('TEST-123', 'Debug Test', new Date().toLocaleString());
    console.log('   ✅ Full ticket sent!\n');

    console.log('====================');
    console.log('✅ ALL TESTS PASSED');
    console.log('====================');

  } catch (error) {
    console.error('\n❌ DEBUG FAILED');
    console.error('Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure printer is ON');
    console.error('2. Check printer is paired in Bluetooth settings');
    console.error('3. Verify printer address is correct: 10:22:33:D9:91:68');
    console.error('4. Try turning printer OFF and ON again');
  }
}

// Run the debug
debugPrinter();
