import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { autoDiscoverAPI, testConnection, validateIPAddress } from '../utils/networkDiscovery';
import { setManualBackendURL, resetAPICache, tellerAPI } from '../config/api';

const { width } = Dimensions.get('window');
const wp = (percentage: number) => (width * percentage) / 100;

interface ConnectionTroubleshootProps {
  onConnectionFixed: () => void;
  onCancel: () => void;
}

export default function ConnectionTroubleshoot({ onConnectionFixed, onCancel }: ConnectionTroubleshootProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [manualIP, setManualIP] = useState('192.168.1.20');
  const [manualPort, setManualPort] = useState('3000');
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isTestingManual, setIsTestingManual] = useState(false);
  const [scanProgress, setScanProgress] = useState('');

  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const handleAutoDiscover = async () => {
    setIsScanning(true);
    setTestResults([]);
    setScanProgress('');
    addTestResult('Starting fast concurrent discovery...');
    addTestResult('🚀 Using parallel scanning for speed');

    try {
      resetAPICache();
      
      // Use the progress callback to update UI
      const discoveredUrl = await autoDiscoverAPI((message) => {
        setScanProgress(message);
        addTestResult(`📡 ${message}`);
      });
      
      if (discoveredUrl) {
        setScanProgress('Server found! Testing connection...');
        addTestResult(`✅ Found backend server at: ${discoveredUrl}`);
        
        // Test the connection
        const isWorking = await tellerAPI.testConnection();
        if (isWorking) {
          setScanProgress('Connection successful!');
          addTestResult('✅ Connection test successful!');
          Alert.alert(
            'Success!',
            `Backend server found at: ${discoveredUrl}`,
            [
              {
                text: 'Use This Server',
                onPress: onConnectionFixed,
              },
            ]
          );
        } else {
          setScanProgress('Server found but not responding');
          addTestResult('❌ Server found but connection test failed');
        }
      } else {
        setScanProgress('No server found');
        addTestResult('❌ No backend server found in 192.168.1.1-100 range');
        addTestResult('💡 Try manual configuration below');
        addTestResult('💡 Make sure backend server is running');
      }
    } catch (error) {
      setScanProgress('Discovery failed');
      addTestResult(`❌ Discovery failed: ${error}`);
    } finally {
      setIsScanning(false);
      setScanProgress('');
    }
  };

  const handleManualTest = async () => {
    if (!validateIPAddress(manualIP)) {
      Alert.alert('Invalid IP', 'Please enter a valid IP address');
      return;
    }

    setIsTestingManual(true);
    setTestResults([]);
    
    const manualUrl = `http://${manualIP}:${manualPort}`;
    addTestResult(`Testing manual configuration: ${manualUrl}`);

    try {
      const isReachable = await testConnection(manualUrl);
      
      if (isReachable) {
        addTestResult('✅ Manual server connection successful!');
        
        // Set the manual URL and test login API
        setManualBackendURL(manualUrl);
        const isAPIWorking = await tellerAPI.testConnection();
        
        if (isAPIWorking) {
          addTestResult('✅ API endpoints are working!');
          Alert.alert(
            'Success!',
            `Connected to backend server at: ${manualUrl}`,
            [
              {
                text: 'Use This Server',
                onPress: onConnectionFixed,
              },
            ]
          );
        } else {
          addTestResult('❌ Server reachable but API not responding');
        }
      } else {
        addTestResult('❌ Cannot connect to manual server');
        addTestResult('💡 Check if the IP address and port are correct');
        addTestResult('💡 Make sure the backend server is running');
      }
    } catch (error) {
      addTestResult(`❌ Manual test failed: ${error}`);
    } finally {
      setIsTestingManual(false);
    }
  };

  const commonIPs = [
    '192.168.1.20',  // Your actual computer IP
    '192.168.1.100',
    '192.168.1.1',
    '192.168.1.10',
    '192.168.1.50',
    '192.168.1.2',
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#666" />
        </TouchableOpacity>
        <Text style={styles.title}>Connection Troubleshoot</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Auto Discovery Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Fast Concurrent Discovery</Text>
          <Text style={styles.sectionDescription}>
            Scan 192.168.1.1 to 192.168.1.255 using parallel connections for maximum speed
          </Text>
          
          {scanProgress && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>{scanProgress}</Text>
            </View>
          )}
          
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleAutoDiscover}
            disabled={isScanning}
          >
            {isScanning ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="flash" size={20} color="#fff" />
            )}
            <Text style={styles.buttonText}>
              {isScanning ? 'Fast Scanning...' : 'Start Fast Discovery'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Manual Configuration Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Manual Configuration</Text>
          <Text style={styles.sectionDescription}>
            Enter your backend server details manually
          </Text>

          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>IP Address</Text>
              <TextInput
                style={styles.input}
                value={manualIP}
                onChangeText={setManualIP}
                placeholder="192.168.1.100"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Port</Text>
              <TextInput
                style={[styles.input, styles.portInput]}
                value={manualPort}
                onChangeText={setManualPort}
                placeholder="3000"
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Common IPs */}
          <Text style={styles.commonIPsTitle}>Common 192.168.1.x addresses:</Text>
          <View style={styles.commonIPs}>
            {commonIPs.map((ip) => (
              <TouchableOpacity
                key={ip}
                style={styles.ipChip}
                onPress={() => setManualIP(ip)}
              >
                <Text style={styles.ipChipText}>{ip}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleManualTest}
            disabled={isTestingManual}
          >
            {isTestingManual ? (
              <ActivityIndicator color="#3b82f6" size="small" />
            ) : (
              <Ionicons name="checkmark-circle" size={20} color="#3b82f6" />
            )}
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              {isTestingManual ? 'Testing...' : 'Test Connection'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Test Results */}
        {testResults.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📋 Test Results</Text>
            <View style={styles.resultsContainer}>
              {testResults.map((result, index) => (
                <Text key={index} style={styles.resultText}>
                  {result}
                </Text>
              ))}
            </View>
          </View>
        )}

        {/* Help Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Troubleshooting Tips</Text>
          <View style={styles.tipsList}>
            <Text style={styles.tip}>• Make sure the backend server is running</Text>
            <Text style={styles.tip}>• Fast discovery uses 20 concurrent connections</Text>
            <Text style={styles.tip}>• Scans 192.168.1.1 to 192.168.1.255 in parallel</Text>
            <Text style={styles.tip}>• Your computer IP is likely 192.168.1.20</Text>
            <Text style={styles.tip}>• Try disabling firewall temporarily</Text>
            <Text style={styles.tip}>• Default backend port is usually 3000</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  closeButton: {
    padding: 8,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  progressContainer: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#3b82f6',
  },
  progressText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
  },
  secondaryButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButtonText: {
    color: '#3b82f6',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  inputContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  portInput: {
    flex: 0.4,
  },
  commonIPsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  commonIPs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  ipChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  ipChipText: {
    fontSize: 12,
    color: '#374151',
  },
  resultsContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    maxHeight: 200,
  },
  resultText: {
    fontSize: 12,
    color: '#374151',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  tipsList: {
    gap: 4,
  },
  tip: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
});