import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

const ConnectionDebug = () => {
  const [logs, setLogs] = useState([]);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    // Capture console.log
    const originalLog = console.log;
    console.log = (...args) => {
      originalLog(...args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' ');
      setLogs(prev => [...prev.slice(-20), `${new Date().toLocaleTimeString()}: ${message}`]);
    };

    return () => {
      console.log = originalLog;
    };
  }, []);

  const testDirectFetch = async () => {
    setTesting(true);
    setLogs([]);
    
    try {
      console.log('🧪 Starting direct fetch test...');
      console.log('Testing URL: http://192.168.1.30:3000/health');
      
      const response = await fetch('http://192.168.1.30:3000/health', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      const data = await response.json();
      console.log('Response data:', JSON.stringify(data));
      
      console.log('✅ Direct fetch test PASSED!');
      
    } catch (error) {
      console.log('❌ Direct fetch test FAILED');
      console.log('Error name:', error.name);
      console.log('Error message:', error.message);
      console.log('Error stack:', error.stack);
    } finally {
      setTesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connection Debug</Text>
      
      <TouchableOpacity 
        style={[styles.button, testing && styles.buttonDisabled]}
        onPress={testDirectFetch}
        disabled={testing}
      >
        <Text style={styles.buttonText}>
          {testing ? 'Testing...' : 'Test Direct Connection'}
        </Text>
      </TouchableOpacity>
      
      <ScrollView style={styles.logContainer}>
        {logs.map((log, index) => (
          <Text key={index} style={styles.logText}>{log}</Text>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 20,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    maxHeight: 400,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  logContainer: {
    maxHeight: 250,
  },
  logText: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#333',
    marginBottom: 4,
  },
});

export default ConnectionDebug;