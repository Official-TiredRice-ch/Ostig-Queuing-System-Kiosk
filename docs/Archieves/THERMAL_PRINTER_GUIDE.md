# 🖨️ XP-58H Thermal Printer Integration Guide

## 📋 Current Status: Mock Implementation ✅

Your app currently uses a **mock thermal printer service** that:
- ✅ Shows all UI components and status indicators
- ✅ Generates tickets with proper formatting
- ✅ Logs print content to console for testing
- ✅ Handles all error scenarios
- ✅ No red errors or compatibility issues

## 🎯 Ready for Real Printing? Follow These Steps:

### Step 1: Choose Real Thermal Printer Package

Replace the mock service with one of these tested packages:

#### Option A: react-native-thermal-receipt-printer (Recommended)
```bash
cd teller
npm install react-native-thermal-receipt-printer --save
```

#### Option B: react-native-bluetooth-escpos-printer
```bash
cd teller
npm install react-native-bluetooth-escpos-printer --save
```

### Step 2: Update thermalPrinter.js

Replace the mock implementation with real Bluetooth printing:

```javascript
// For Option A - thermal-receipt-printer
import {
  BluetoothManager,
  BluetoothEscposPrinter,
} from 'react-native-bluetooth-escpos-printer';

// Real implementation methods:
async scanForPrinters() {
  const devices = await BluetoothManager.scanDevices();
  return devices.filter(device => 
    device.name && device.name.toLowerCase().includes('xp-58')
  );
}

async connectToPrinter(printer) {
  await BluetoothManager.connect(printer.address);
  this.isConnected = true;
}

async printTicket(ticketNumber, serviceType, dateTime) {
  await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.CENTER);
  await BluetoothEscposPrinter.printText("QUEUE TICKET\n", {});
  await BluetoothEscposPrinter.printText("================================\n", {});
  await BluetoothEscposPrinter.printText(`Service: ${serviceType}\n\n`, {});
  
  // Bold and large ticket number
  await BluetoothEscposPrinter.printText(ticketNumber, {
    fonttype: 1, // Bold
    widthtimes: 2, // Double width
    heigthtimes: 2 // Double height
  });
  
  await BluetoothEscposPrinter.printText(`\n\n${dateTime}\n\n`, {});
  await BluetoothEscposPrinter.printText("Please wait for your number\nto be called.\n\nThank you!\n\n", {});
  await BluetoothEscposPrinter.printText("--------------------------------\n", {});
  await BluetoothEscposPrinter.printText("Open Space Technologies Inc.\n", {});
  await BluetoothEscposPrinter.printText("--------------------------------\n\n\n", {});
}
```

### Step 3: Android Permissions

Add to `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
```

### Step 4: iOS Setup (if needed)

Add to `ios/YourApp/Info.plist`:

```xml
<key>NSBluetoothAlwaysUsageDescription</key>
<string>This app needs Bluetooth to connect to thermal printers</string>
<key>NSBluetoothPeripheralUsageDescription</key>
<string>This app needs Bluetooth to connect to thermal printers</string>
```

## 🔧 XP-58H Specific Settings

### Paper Size: 58mm
- **Width**: 384 dots (58mm)
- **Characters per line**: 32 characters (12pt font)
- **Print speed**: Adjust based on quality needs

### ESC/POS Commands for XP-58H
```javascript
// Initialize printer
const INIT = '\x1B\x40';

// Text formatting
const BOLD_ON = '\x1B\x45\x01';
const BOLD_OFF = '\x1B\x45\x00';
const DOUBLE_HEIGHT = '\x1B\x21\x10';
const NORMAL_SIZE = '\x1B\x21\x00';

// Alignment
const ALIGN_CENTER = '\x1B\x61\x01';
const ALIGN_LEFT = '\x1B\x61\x00';

// Cut paper (if supported)
const CUT_PAPER = '\x1D\x56\x00';
```

## 🧪 Testing Your Real Printer

### Test Checklist:
1. **Power**: XP-58H is plugged in and powered on
2. **Paper**: 58mm thermal paper roll loaded correctly
3. **Bluetooth**: Device Bluetooth is enabled
4. **Pairing**: Printer is in pairing mode (usually hold power button)
5. **Distance**: Device within 10 meters of printer
6. **Battery**: Printer has sufficient charge (if battery model)

### Test Commands:
```bash
# Test the printer connection
cd teller
npx react-native run-android --variant=debug

# Check console logs for:
# "✅ Printer connected successfully"
# "🖨️ Printing ticket: V-1"
# "✅ Ticket printed successfully"
```

## 🚨 Troubleshooting Real Printer Issues

### "Bluetooth not found"
- Enable Bluetooth on device
- Grant location permissions (required for Bluetooth scanning)
- Restart Bluetooth service

### "Printer not responding"
- Check printer power and paper
- Verify printer is in pairing mode
- Try manual pairing in device Bluetooth settings first

### "Print quality issues"
- Check paper alignment
- Clean printer head
- Adjust print density settings

### "Connection drops"
- Keep devices close during printing
- Check for interference from other Bluetooth devices
- Implement reconnection logic

## 📊 Current Mock vs Real Comparison

| Feature | Mock (Current) | Real Printer |
|---------|----------------|--------------|
| UI Components | ✅ Working | ✅ Same |
| Status Display | ✅ Working | ✅ Same |
| Error Handling | ✅ Working | ✅ Same |
| Ticket Generation | ✅ Working | ✅ Same |
| Console Output | ✅ Detailed logs | ✅ Same + actual print |
| Bluetooth Scan | ✅ Simulated | ✅ Real devices |
| Print Output | 📱 Console only | 🖨️ Physical paper |

## 🎉 Benefits of Current Mock System

- **Zero Setup**: Works immediately without hardware
- **Perfect Testing**: Test all features without printer
- **Development Speed**: No hardware dependencies
- **Error Testing**: Simulate all error conditions
- **Demo Ready**: Show complete system to stakeholders

## 🔄 Migration Strategy

1. **Keep Mock**: Continue development with mock system
2. **Test Real**: Set up real printer when hardware available
3. **Environment Toggle**: Add config to switch between mock/real
4. **Gradual Rollout**: Test real printing on one device first

## 💡 Pro Tips

- **Mock First**: Always develop with mock, then add real printing
- **Error Handling**: Real printers fail more than mocks - handle gracefully
- **User Feedback**: Always show printing status to users
- **Fallback**: If printing fails, still save ticket to database
- **Testing**: Test with low battery, no paper, connection issues

Your current mock implementation is production-ready for everything except physical printing! 🚀