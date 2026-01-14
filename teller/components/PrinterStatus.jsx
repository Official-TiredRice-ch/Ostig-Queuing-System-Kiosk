import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import thermalPrinter from '../services/thermalPrinter';
import PrinterSettings from './PrinterSettings';

const PrinterStatus = () => {
  const [printerStatus, setPrinterStatus] = useState({
    isConnected: false,
    printerType: null,
    printerName: 'None',
    isScanning: false
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Auto-connect on component mount
    autoConnectPrinter();
    
    // Check status every 30 seconds
    const interval = setInterval(checkPrinterStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const autoConnectPrinter = async () => {
    try {
      setPrinterStatus(prev => ({ ...prev, isScanning: true }));
      await thermalPrinter.autoConnect();
      updatePrinterStatus();
    } catch (error) {
      console.log('⚠️ Auto-connect failed:', error.message);
      updatePrinterStatus();
    } finally {
      setPrinterStatus(prev => ({ ...prev, isScanning: false }));
    }
  };

  const checkPrinterStatus = () => {
    updatePrinterStatus();
  };

  const updatePrinterStatus = () => {
    const status = thermalPrinter.getStatus();
    setPrinterStatus(prev => ({
      ...prev,
      ...status
    }));
  };

  const handleManualConnect = async () => {
    try {
      setPrinterStatus(prev => ({ ...prev, isScanning: true }));
      
      await thermalPrinter.scanAndConnect();
      updatePrinterStatus();
      
      const status = thermalPrinter.getStatus();
      if (status.isConnected && !status.mockMode) {
        Alert.alert('Success', 'POS58D9168 printer connected successfully!');
      } else if (status.isConnected && status.mockMode) {
        Alert.alert(
          'Mock Connection', 
          'Connected in mock mode. To print to your POS58D9168:\n\n1. Enable Location and Bluetooth permissions in Settings\n2. Make sure POS58D9168 is paired\n3. Try connecting again',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('❌ Manual connect failed:', error);
      
      // Always update status even if there's an error
      updatePrinterStatus();
      
      // Show simple error message
      Alert.alert(
        'Connection Issue', 
        'Could not connect to POS58D9168. Please check:\n\n1. Bluetooth is enabled\n2. POS58D9168 is paired\n3. Permissions are granted\n\nTry again or check the setup guide.',
        [{ text: 'OK' }]
      );
    } finally {
      setPrinterStatus(prev => ({ ...prev, isScanning: false }));
    }
  };

  const getStatusColor = () => {
    if (printerStatus.isScanning) return '#FF9800';
    return printerStatus.isConnected ? '#4CAF50' : '#F44336';
  };

  const getStatusText = () => {
    if (printerStatus.isScanning) return 'Scanning...';
    return printerStatus.isConnected ? 'Connected' : 'Disconnected';
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
          <Text style={styles.statusText}>
            Printer: {getStatusText()}
          </Text>
          
          <TouchableOpacity 
            style={styles.settingsButton} 
            onPress={() => setShowSettings(true)}
          >
            <Text style={styles.settingsText}>⚙️</Text>
          </TouchableOpacity>
          
          {!printerStatus.isConnected && !printerStatus.isScanning && (
            <TouchableOpacity style={styles.connectButton} onPress={handleManualConnect}>
              <Text style={styles.connectText}>Connect</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {printerStatus.isConnected && (
          <Text style={styles.printerInfo}>
            {printerStatus.printerName} ({printerStatus.printerType})
            {printerStatus.mockMode && ' - Mock Mode'}
          </Text>
        )}
        
        {!printerStatus.isConnected && !printerStatus.isScanning && (
          <Text style={styles.helpText}>
            Make sure POS58D9168 is paired and Bluetooth permissions are granted
          </Text>
        )}
      </View>

      <PrinterSettings 
        visible={showSettings} 
        onClose={() => setShowSettings(false)} 
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    margin: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    color: '#fff',
  },
  settingsButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  settingsText: {
    fontSize: 16,
  },
  connectButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  connectText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  printerInfo: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  helpText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
    fontStyle: 'italic',
  },
});

export default PrinterStatus;