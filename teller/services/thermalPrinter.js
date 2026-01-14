import { PermissionsAndroid, Platform, NativeModules } from 'react-native';

// Import the ESC/POS Bluetooth printer library
let BluetoothManager, BluetoothEscposPrinter;
let hasLibrary = false;

try {
  const BluetoothLib = require('react-native-bluetooth-escpos-printer');
  BluetoothManager = BluetoothLib.BluetoothManager;
  BluetoothEscposPrinter = BluetoothLib.BluetoothEscposPrinter;
  hasLibrary = true;
  console.log('✅ Bluetooth printer library loaded');
} catch (error) {
  console.log('❌ Bluetooth printer library not found');
  hasLibrary = false;
}

// Check for imin built-in printer
let IminPrinter = null;
let hasIminPrinter = false;

try {
  // Try to access imin's native printer module
  IminPrinter = NativeModules.IminPrinter || NativeModules.PrinterModule;
  if (IminPrinter) {
    hasIminPrinter = true;
    console.log('✅ Imin built-in printer detected');
  }
} catch (error) {
  console.log('ℹ️ Not an imin device or imin printer not available');
  hasIminPrinter = false;
}

class SimplePrinterService {
  constructor() {
    this.connectedPrinter = null;
    this.isConnected = false;
    this.printerType = 'none';
    
    // Check what printer types are available
    if (hasIminPrinter) {
      this.printerType = 'imin';
      this.isConnected = true; // imin printer is always "connected"
      console.log('🖨️ Using imin built-in printer');
    } else if (hasLibrary) {
      this.printerType = 'bluetooth';
      console.log('🖨️ Using Bluetooth printer');
    } else {
      console.log('⚠️ No printer available');
    }
  }

  // Request Bluetooth permissions
  async requestPermissions() {
    if (Platform.OS !== 'android') return true;
    
    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ];

      if (Platform.Version >= 31) {
        permissions.push('android.permission.BLUETOOTH_SCAN');
        permissions.push('android.permission.BLUETOOTH_CONNECT');
      }
      
      const granted = await PermissionsAndroid.requestMultiple(permissions);
      console.log('📱 Permissions:', granted);
      return true;
    } catch (err) {
      console.error('❌ Permission error:', err);
      return false;
    }
  }

  // Scan for ALL paired Bluetooth devices (any printer)
  async scanForPrinters() {
    console.log('🔍 Scanning for ALL paired Bluetooth devices...');
    
    if (!hasLibrary) {
      console.log('❌ No printer library');
      return { bluetooth: [] };
    }

    try {
      await this.requestPermissions();
      
      const devices = await BluetoothManager.pairedDevices();
      console.log('📱 ALL Paired devices:', devices);
      
      // Return ALL paired devices - no filtering!
      // User can use ANY Bluetooth device as printer
      console.log(`🖨️ Found ${devices.length} paired device(s) - will use first one`);
      return { bluetooth: devices };
    } catch (error) {
      console.error('❌ Scan error:', error);
      return { bluetooth: [] };
    }
  }

  // Connect to printer
  async connectToPrinter(printer) {
    if (!hasLibrary) {
      console.log('❌ No printer library - cannot connect');
      return false;
    }

    try {
      console.log('🔌 Connecting to:', printer.name);
      
      const address = printer.address.replace(/-/g, ':');
      await BluetoothManager.connect(address);
      
      this.connectedPrinter = printer;
      this.isConnected = true;
      
      console.log('✅ Connected to printer');
      return true;
    } catch (error) {
      console.error('❌ Connection failed:', error);
      this.isConnected = false;
      return false;
    }
  }

  // Auto-connect to first available paired device
  async autoConnect() {
    console.log('🔄 Auto-connecting to first paired Bluetooth device...');
    
    const result = await this.scanForPrinters();
    
    if (result.bluetooth.length > 0) {
      console.log(`📱 Using: ${result.bluetooth[0].name || 'Unknown device'}`);
      return await this.connectToPrinter(result.bluetooth[0]);
    }
    
    console.log('⚠️ No paired Bluetooth devices found');
    console.log('💡 Pair your printer in Bluetooth settings first');
    return false;
  }

  // Print simple ticket - Works with imin built-in printer OR Bluetooth printer
  async printTicket(ticketNumber, serviceType, dateTime) {
    console.log('🖨️ Printing ticket:', ticketNumber);
    console.log('📱 Printer type:', this.printerType);
    
    // Try imin built-in printer first (if available)
    if (hasIminPrinter && IminPrinter) {
      console.log('🖨️ Using imin built-in printer...');
      return await this.printToImin(ticketNumber, serviceType, dateTime);
    }
    
    // Fall back to Bluetooth printer
    if (!hasLibrary) {
      console.log('❌ Cannot print - no printer available');
      console.log('🎫 Would print:', ticketNumber, serviceType, dateTime);
      return false;
    }

    return await this.printToBluetooth(ticketNumber, serviceType, dateTime);
  }

  // Print to imin built-in printer
  async printToImin(ticketNumber, serviceType, dateTime) {
    try {
      console.log('📄 Printing to imin built-in printer...');
      
      // Simple text printing for imin
      const text = `
================================
      QUEUE TICKET
================================

Service: ${serviceType}

${ticketNumber}

${dateTime}

Please wait for your number
to be called.

Thank you!


`;
      
      // Try different imin printer methods
      if (IminPrinter.printText) {
        await IminPrinter.printText(text);
      } else if (IminPrinter.print) {
        await IminPrinter.print(text);
      } else if (IminPrinter.printString) {
        await IminPrinter.printString(text);
      } else {
        console.log('⚠️ Imin printer method not found, trying raw print...');
        // Try to print line by line
        const lines = text.split('\n');
        for (const line of lines) {
          if (IminPrinter.printLine) {
            await IminPrinter.printLine(line);
          }
        }
      }
      
      console.log('✅ TICKET PRINTED TO IMIN PRINTER!');
      return true;
      
    } catch (error) {
      console.error('❌ Imin print failed:', error);
      console.log('🎫 Failed to print:', ticketNumber, serviceType, dateTime);
      return false;
    }
  }

  // Print to Bluetooth printer
  async printToBluetooth(ticketNumber, serviceType, dateTime) {
    try {
      // Auto-connect if not connected
      if (!this.isConnected) {
        console.log('🔗 Not connected, connecting now...');
        const connected = await this.autoConnect();
        if (!connected) {
          console.log('❌ Could not connect to Bluetooth printer');
          return false;
        }
      }

      console.log('📄 Sending to Bluetooth printer...');
      
      // Simple text printing - exactly like your console.log format
      await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.CENTER);
      await BluetoothEscposPrinter.printText("================================\n", {});
      await BluetoothEscposPrinter.printText("      QUEUE TICKET\n", {});
      await BluetoothEscposPrinter.printText("================================\n", {});
      await BluetoothEscposPrinter.printText("\n", {});
      
      await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.LEFT);
      await BluetoothEscposPrinter.printText(`Service: ${serviceType}\n`, {});
      await BluetoothEscposPrinter.printText("\n", {});
      
      await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.CENTER);
      await BluetoothEscposPrinter.printText(`${ticketNumber}\n`, {});
      await BluetoothEscposPrinter.printText("\n", {});
      
      await BluetoothEscposPrinter.printText(`${dateTime}\n`, {});
      await BluetoothEscposPrinter.printText("\n", {});
      
      await BluetoothEscposPrinter.printText("Please wait for your number\n", {});
      await BluetoothEscposPrinter.printText("to be called.\n", {});
      await BluetoothEscposPrinter.printText("\n", {});
      
      await BluetoothEscposPrinter.printText("Thank you!\n", {});
      await BluetoothEscposPrinter.printText("\n", {});
      await BluetoothEscposPrinter.printText("\n", {});
      
      console.log('✅ TICKET PRINTED TO BLUETOOTH PRINTER!');
      return true;

    } catch (error) {
      console.error('❌ Bluetooth print failed:', error);
      console.log('🎫 Failed to print:', ticketNumber, serviceType, dateTime);
      return false;
    }
  }

  // Get status
  getStatus() {
    return {
      isConnected: this.isConnected,
      printerType: this.printerType === 'imin' ? 'Imin Built-in' : 
                   this.printerType === 'bluetooth' ? 'Bluetooth' : 'None',
      printerName: this.printerType === 'imin' ? 'Imin Printer' : 
                   (this.connectedPrinter?.name || 'Not connected'),
      hasLibrary: hasLibrary || hasIminPrinter
    };
  }

  // Disconnect
  async disconnect() {
    if (this.isConnected && hasLibrary) {
      try {
        await BluetoothManager.disconnect();
        console.log('📱 Disconnected');
      } catch (error) {
        console.error('❌ Disconnect error:', error);
      }
    }
    this.isConnected = false;
    this.connectedPrinter = null;
  }

  // Alias for compatibility
  async scanAndConnect() {
    return await this.autoConnect();
  }
}

export default new SimplePrinterService();
