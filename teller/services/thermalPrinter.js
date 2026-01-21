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

  // Print ticket
  async printTicket(ticketNumber, serviceType, dateTime) {
    try {
      console.log('🖨️ Starting print...');
      console.log('Ticket:', ticketNumber);

      // Connect if not connected
      if (!this._isConnected) {
        console.log('🔄 Connecting...');
        await this.autoConnect();
      }

      // Generate ESC/POS commands
      const commands = this.getESCPOSCommands(ticketNumber, serviceType, dateTime);
      
      // Convert string to byte array
      const bytes = [];
      for (let i = 0; i < commands.length; i++) {
        bytes.push(commands.charCodeAt(i));
      }
      
      // Convert to base64
      const base64Data = btoa(String.fromCharCode.apply(null, bytes));

      // Get services and characteristics
      const services = await this.device.services();
      
      if (!services || services.length === 0) {
        throw new Error('No services found on device');
      }

      console.log(`Found ${services.length} services`);

      // Try to find a writable characteristic
      let printed = false;
      
      for (const service of services) {
        try {
          const characteristics = await service.characteristics();
          
          if (!characteristics || characteristics.length === 0) {
            continue;
          }

          for (const char of characteristics) {
            // Check if characteristic is writable
            if (char.isWritableWithResponse || char.isWritableWithoutResponse) {
              console.log(`Writing to characteristic: ${char.uuid}`);
              
              try {
                if (char.isWritableWithResponse) {
                  await char.writeWithResponse(base64Data);
                } else {
                  await char.writeWithoutResponse(base64Data);
                }
                
                console.log('✅ Print successful!');
                printed = true;
                return true;
              } catch (writeError) {
                console.log(`Failed to write to ${char.uuid}:`, writeError.message);
                // Continue to try next characteristic
              }
            }
          }
        } catch (charError) {
          console.log('Error getting characteristics:', charError.message);
          // Continue to next service
        }
      }

      if (!printed) {
        throw new Error('No writable characteristic found. Make sure printer is in pairing mode.');
      }

      return true;

    } catch (error) {
      console.error('❌ Print failed:', error);
      this._isConnected = false;
      
      let errorMsg = 'Print failed. ';
      if (error.message && error.message.includes('characteristic')) {
        errorMsg += 'Could not communicate with printer. Try:\n1. Turn printer off and on\n2. Unpair and pair again\n3. Make sure printer is ready';
      } else if (error.message && error.message.includes('services')) {
        errorMsg += 'Could not find printer services. Make sure printer is on and connected.';
      } else {
        errorMsg += error.message;
      }
      
      throw new Error(errorMsg);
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
