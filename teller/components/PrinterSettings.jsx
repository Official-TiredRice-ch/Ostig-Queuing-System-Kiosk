import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import thermalPrinter from '../services/thermalPrinter';

const PrinterSettings = ({ visible, onClose }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [availablePrinters, setAvailablePrinters] = useState([]);

  const scanForPrinters = async () => {
    try {
      setIsScanning(true);
      const printers = await thermalPrinter.scanForPrinters();
      setAvailablePrinters(printers.bluetooth);
      
      if (printers.bluetooth.length === 0) {
        Alert.alert(
          'No Printers Found',
          'Make sure your XP-58H printer is:\n• Powered on\n• In pairing mode\n• Bluetooth enabled'
        );
      }
    } catch (error) {
      Alert.alert('Scan Error', error.message);
    } finally {
      setIsScanning(false);
    }
  };

  const connectToPrinter = async (printer) => {
    try {
      await thermalPrinter.connectToPrinter(printer, 'BLE');
      Alert.alert('Success', `Connected to ${printer.name}`);
      onClose();
    } catch (error) {
      Alert.alert('Connection Failed', error.message);
    }
  };

  const testPrint = async () => {
    try {
      const testTicket = 'TEST-1';
      const testService = 'Test Print';
      const testDate = new Date().toLocaleString();
      
      await thermalPrinter.printTicket(testTicket, testService, testDate);
      Alert.alert('Test Print', 'Test ticket sent to printer!');
    } catch (error) {
      Alert.alert('Test Failed', error.message);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Printer Settings</Text>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>XP-58H Thermal Printer</Text>
            
            <TouchableOpacity 
              style={styles.button} 
              onPress={scanForPrinters}
              disabled={isScanning}
            >
              <Text style={styles.buttonText}>
                {isScanning ? '🔍 Scanning...' : '🔍 Scan for Printers'}
              </Text>
            </TouchableOpacity>

            {availablePrinters.length > 0 && (
              <View style={styles.printerList}>
                <Text style={styles.listTitle}>Available Printers:</Text>
                {availablePrinters.map((printer, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.printerItem}
                    onPress={() => connectToPrinter(printer)}
                  >
                    <Text style={styles.printerName}>{printer.name}</Text>
                    <Text style={styles.printerAddress}>{printer.address}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity style={styles.testButton} onPress={testPrint}>
              <Text style={styles.buttonText}>🖨️ Test Print</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    maxHeight: '80%',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    color: '#555',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  testButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  printerList: {
    marginTop: 15,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  printerItem: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  printerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  printerAddress: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  closeButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default PrinterSettings;