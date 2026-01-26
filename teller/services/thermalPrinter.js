
// Bluetooth Thermal Printer Service
// Using react-native-ble-plx (Expo-compatible with config plugin)

import { Platform, PermissionsAndroid } from 'react-native';
import { BleManager } from 'react-native-ble-plx';
import logger from '../utils/logger';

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
      await logger.printer('Attempting to connect to printer', { address: this.printerAddress });

      if (this._isConnected) {
        console.log('✅ Already connected');
        await logger.printer('Already connected to printer');
        return true;
      }

      const hasPermission = await this.requestBluetoothPermissions();
      if (!hasPermission) {
        const error = new Error('Bluetooth permissions required');
        await logger.error('Bluetooth permissions denied', error);
        throw error;
      }

      // Connect to device
      this.device = await this.manager.connectToDevice(this.printerAddress);
      await this.device.discoverAllServicesAndCharacteristics();
      
      this._isConnected = true;
      console.log('✅ Connected!');
      await logger.printer('Successfully connected to printer', { address: this.printerAddress });
      return true;

    } catch (error) {
      console.error('❌ Connection failed:', error);
      await logger.error('Printer connection failed', error);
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

  let cmd = '';

  // Initialize
  cmd += ESC + '@';

  // Center alignment
  cmd += ESC + 'a' + '\x01';

  // Title
  cmd += '================================\n';
  cmd += GS + '!' + '\x11'; // Double size
  cmd += 'QUEUE TICKET\n';
  cmd += GS + '!' + '\x00';
  cmd += '================================\n\n';

  // Service
  cmd += ESC + 'a' + '\x01'; // Center
  cmd += `Service: ${serviceType}\n\n`;

  // Ticket number (BIG)
  cmd += GS + '!' + '\x22'; // Triple size
  cmd += `${ticketNumber}\n`;
  cmd += GS + '!' + '\x00';
  cmd += `${dateTime}\n\n`;
  cmd += '\n\n\n\n';

  // Date (centered)
  cmd += ESC + 'a' + '\x01';
  // Instructions
  cmd += 'Please wait for your number\n';
  cmd += 'to be called.\n\n';
  cmd += 'Thank you!\n';

  // Footer
  cmd += '================================\n';

  // Feed + cut
  cmd += '\n\n\n';
  cmd += GS + 'V' + '\x00';

  return cmd;
}


  // Print ticket with chunked data (better for thermal printers)
async printTicket(ticketNumber, serviceType, dateTime) {
  try {
    // 1️⃣ Ensure connected
    if (!this._isConnected) {
      await this.autoConnect();
    }

    // 2️⃣ Generate ESC/POS commands
    const commands = this.getESCPOSCommands(
      ticketNumber,
      serviceType,
      dateTime
    );

    // 3️⃣ Get services
    const services = await this.device.services();

    let written = false;

    for (const service of services) {
      const characteristics = await service.characteristics();

      for (const char of characteristics) {
        if (
          char.isWritableWithResponse ||
          char.isWritableWithoutResponse
        ) {
          console.log('🖨️ Using characteristic:', char.uuid);

          // Convert string → bytes
          const bytes = [];
          for (let i = 0; i < commands.length; i++) {
            bytes.push(commands.charCodeAt(i));
          }

          const CHUNK_SIZE = 20;

          // Send chunks
          for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
            const chunk = bytes.slice(i, i + CHUNK_SIZE);
            const base64Chunk = btoa(
              String.fromCharCode(...chunk)
            );

            if (char.isWritableWithResponse) {
              await char.writeWithResponse(base64Chunk);
            } else {
              await char.writeWithoutResponse(base64Chunk);
            }

            await new Promise(r => setTimeout(r, 50));
          }

          written = true;
          break; // ⛔ STOP AFTER FIRST SUCCESS
        }
      }

      if (written) break;
    }

    if (!written) {
      throw new Error('No writable characteristic found');
    }

    console.log('✅ PRINT SUCCESS');

    return true;
  } catch (error) {
    console.error('❌ PRINT FAILED:', error);
    this._isConnected = false;
    throw error;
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