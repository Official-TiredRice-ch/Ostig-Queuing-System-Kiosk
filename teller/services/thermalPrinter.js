// Bluetooth Thermal Printer Service
// Using react-native-ble-plx (Expo-compatible with config plugin)

import { Platform, PermissionsAndroid } from 'react-native';
import { BleManager } from 'react-native-ble-plx';

class ThermalPrinterService {
  constructor() {
    this.printerName = 'POS58D9168';
    this.printerAddress = '10:22:33:D9:91:68';
    this._isConnected = false;
    this.device = null;
    this.manager = new BleManager();
    this._isPrinting = false; // Prevent concurrent prints
  }

  // Request Bluetooth permissions
  async requestBluetoothPermissions() {
    if (Platform.OS === 'android') {
      try {
        if (Platform.Version >= 31) {
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);
          return Object.values(granted).every(val => val === PermissionsAndroid.RESULTS.GRANTED);
        }
      } catch (err) {
        console.warn('Permission error:', err);
      }
    }
    return true;
  }

  // Get status
  getStatus() {
    return {
      isConnected: this._isConnected,
      printerName: this.printerName,
      printerAddress: this.printerAddress,
      isAvailable: true
    };
  }

  // Check if connected
  isConnected() {
    return this._isConnected;
  }

  // Scan for devices
  async scanForPrinters() {
    try {
      console.log('🔍 Scanning for Bluetooth devices...');
      
      const hasPermission = await this.requestBluetoothPermissions();
      if (!hasPermission) {
        throw new Error('Bluetooth permissions required');
      }

      return new Promise((resolve, reject) => {
        const devices = [];
        const timeout = setTimeout(() => {
          this.manager.stopDeviceScan();
          console.log('Scan stopped. Found', devices.length, 'devices');
          resolve(devices);
        }, 5000);

        this.manager.startDeviceScan(null, null, (error, device) => {
          if (error) {
            console.error('Scan error:', error);
            clearTimeout(timeout);
            this.manager.stopDeviceScan();
            reject(error);
            return;
          }
          
          if (device && device.name && !devices.find(d => d.id === device.id)) {
            console.log('Found device:', device.name, device.id);
            devices.push({
              id: device.id,
              name: device.name,
              address: device.id
            });
          }
        });
      });
    } catch (error) {
      console.error('❌ Scan error:', error);
      throw error;
    }
  }

  // Connect to printer
  async autoConnect() {
    try {
      console.log('🔄 Connecting to printer...');
      console.log('📡 Address:', this.printerAddress);

      if (this._isConnected) {
        console.log('✅ Already connected');
        return true;
      }

      const hasPermission = await this.requestBluetoothPermissions();
      if (!hasPermission) {
        throw new Error('Bluetooth permissions required');
      }

      // Connect to device
      this.device = await this.manager.connectToDevice(this.printerAddress);
      await this.device.discoverAllServicesAndCharacteristics();
      
      this._isConnected = true;
      console.log('✅ Connected!');
      return true;

    } catch (error) {
      console.error('❌ Connection failed:', error);
      this._isConnected = false;
      throw new Error('Could not connect. Please:\n1. Turn printer ON\n2. Pair in Bluetooth settings\n3. Make sure address is correct');
    }
  }

  // Disconnect
  async disconnect() {
    try {
      if (this._isConnected && this.device) {
        await this.device.cancelConnection();
        this._isConnected = false;
        this.device = null;
        console.log('🔌 Disconnected');
      }
    } catch (error) {
      console.error('❌ Disconnect error:', error);
      this._isConnected = false;
    }
  }

  // ESC/POS command helpers
  getESCPOSCommands(ticketNumber, serviceType, dateTime) {
    const ESC = '\x1B';
    const GS = '\x1D';
    
    let commands = '';
    
    // Initialize printer
    commands += ESC + '@';
    
    // Center align
    commands += ESC + 'a' + '\x01';
    
    // Line feed
    commands += '\n';
    
    // Header
    commands += '================================\n';
    
    // Title (double size)
    commands += GS + '!' + '\x11'; // Double width and height
    commands += 'QUEUE TICKET\n';
    commands += GS + '!' + '\x00'; // Normal size
    
    commands += '================================\n';
    commands += '\n';
    
    // Service type
    commands += `Service: ${serviceType}\n`;
    commands += '\n';
    
    // Ticket number (triple size)
    commands += GS + '!' + '\x22'; // Triple width and height
    commands += `${ticketNumber}\n`;
    commands += GS + '!' + '\x00'; // Normal size
    
    commands += '\n';
    
    // Date/time
    commands += `${dateTime}\n`;
    commands += '\n';
    
    // Instructions
    commands += 'Please wait for your number\n';
    commands += 'to be called.\n';
    commands += '\n';
    commands += 'Thank you!\n';
    commands += '================================\n';
    
    // Feed and cut
    commands += '\n\n\n';
    commands += GS + 'V' + '\x00'; // Cut paper
    
    return commands;
  }

  // Print ticket with chunked data (better for thermal printers)
  async printTicket(ticketNumber, serviceType, dateTime) {
    // Prevent concurrent printing
    if (this._isPrinting) {
      console.log('⚠️ Already printing, skipping duplicate request');
      return false;
    }

    this._isPrinting = true;

    try {
      console.log('========================================');
      console.log('🖨️ PRINT TICKET DEBUG START');
      console.log('========================================');
      console.log('Ticket Number:', ticketNumber);
      console.log('Service Type:', serviceType);
      console.log('Date/Time:', dateTime);
      console.log('Current connection status:', this._isConnected);

      // Connect if not connected
      if (!this._isConnected) {
        console.log('🔄 Not connected, attempting connection...');
        await this.autoConnect();
        console.log('✅ Connection established');
      } else {
        console.log('✅ Already connected');
      }

      // Generate ESC/POS commands
      console.log('📝 Generating ESC/POS commands...');
      const commands = this.getESCPOSCommands(ticketNumber, serviceType, dateTime);
      console.log('Command string length:', commands.length);
      console.log('First 50 chars:', commands.substring(0, 50));
      
      // Get services and characteristics
      console.log('� Getting device services...');
      const services = await this.device.services();
      
      if (!services || services.length === 0) {
        console.error('❌ No services found!');
        throw new Error('No services found on device');
      }

      console.log(`✅ Found ${services.length} services`);
      services.forEach((service, index) => {
        console.log(`  Service ${index + 1}: ${service.uuid}`);
      });

      // Try to find a writable characteristic
      let printed = false;
      let attemptCount = 0;
      const CHUNK_SIZE = 20; // Send 20 bytes at a time (safer for BLE)
      
      for (let i = 0; i < services.length && !printed; i++) {
        const service = services[i];
        console.log(`\n📋 Checking service ${i + 1}/${services.length}: ${service.uuid}`);
        
        try {
          const characteristics = await service.characteristics();
          
          if (!characteristics || characteristics.length === 0) {
            console.log('  ⚠️ No characteristics in this service');
            continue;
          }

          console.log(`  Found ${characteristics.length} characteristics`);
          
          for (let j = 0; j < characteristics.length && !printed; j++) {
            const char = characteristics[j];
            console.log(`\n  � Characteristic ${j + 1}/${characteristics.length}:`);
            console.log(`     UUID: ${char.uuid}`);
            console.log(`     Writable with response: ${char.isWritableWithResponse}`);
            console.log(`     Writable without response: ${char.isWritableWithoutResponse}`);
            
            // Check if characteristic is writable
            if (char.isWritableWithResponse || char.isWritableWithoutResponse) {
              attemptCount++;
              console.log(`\n  🖨️ ATTEMPT ${attemptCount}: Writing to ${char.uuid}`);
              
              try {
                // Convert to bytes
                const bytes = [];
                for (let k = 0; k < commands.length; k++) {
                  bytes.push(commands.charCodeAt(k));
                }
                console.log(`     Total bytes to send: ${bytes.length}`);
                
                // Send in chunks
                const numChunks = Math.ceil(bytes.length / CHUNK_SIZE);
                console.log(`     Sending in ${numChunks} chunks of ${CHUNK_SIZE} bytes`);
                
                for (let chunkIndex = 0; chunkIndex < numChunks; chunkIndex++) {
                  const start = chunkIndex * CHUNK_SIZE;
                  const end = Math.min(start + CHUNK_SIZE, bytes.length);
                  const chunk = bytes.slice(start, end);
                  
                  // Convert chunk to base64
                  const base64Chunk = btoa(String.fromCharCode.apply(null, chunk));
                  
                  console.log(`     Chunk ${chunkIndex + 1}/${numChunks}: ${chunk.length} bytes`);
                  
                  if (char.isWritableWithResponse) {
                    await char.writeWithResponse(base64Chunk);
                  } else {
                    await char.writeWithoutResponse(base64Chunk);
                  }
                  
                  // Small delay between chunks to prevent buffer overflow
                  await new Promise(resolve => setTimeout(resolve, 100));
                }
                
                console.log('     ✅ All chunks sent successfully!');
                console.log('========================================');
                console.log('🎉 PRINT COMPLETED SUCCESSFULLY');
                console.log('========================================');
                printed = true;
                break;
              } catch (writeError) {
                console.error(`     ❌ Write failed: ${writeError.message}`);
                console.error(`     Error code: ${writeError.errorCode || 'N/A'}`);
                console.error(`     Error name: ${writeError.name || 'N/A'}`);
                // Continue to try next characteristic
              }
            } else {
              console.log('     ⏭️ Skipping (not writable)');
            }
          }
        } catch (charError) {
          console.error(`  ❌ Error getting characteristics: ${charError.message}`);
          // Continue to next service
        }
      }

      console.log('\n========================================');
      if (!printed) {
        console.error('❌ PRINT FAILED - No successful write');
        console.error(`Tried ${attemptCount} writable characteristics`);
        console.error('========================================');
        this._isPrinting = false;
        throw new Error(`Failed to print. Tried ${attemptCount} characteristics but none worked. Check console logs for details.`);
      }

      this._isPrinting = false;
      return true;

    } catch (error) {
      console.error('\n========================================');
      console.error('❌ PRINT ERROR');
      console.error('========================================');
      console.error('Error message:', error.message);
      console.error('Error name:', error.name);
      console.error('Error stack:', error.stack);
      console.error('========================================');
      
      this._isConnected = false;
      this._isPrinting = false;
      
      // Return detailed error
      throw new Error(`Print failed: ${error.message}\n\nCheck console logs for details. Make sure:\n1. Printer is ON\n2. Printer has paper\n3. Printer is ready (not in error state)`);
    }
  }

  // Connect with custom address
  async connectWithAddress(address) {
    try {
      console.log('🔗 Connecting to:', address);
      this.printerAddress = address;
      this.device = await this.manager.connectToDevice(address);
      await this.device.discoverAllServicesAndCharacteristics();
      this._isConnected = true;
      console.log('✅ Connected!');
      return true;
    } catch (error) {
      console.error('❌ Connection failed:', error);
      this._isConnected = false;
      throw error;
    }
  }
}

export default new ThermalPrinterService();
