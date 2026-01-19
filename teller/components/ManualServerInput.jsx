import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import apiConfig from '../config/api';

const ManualServerInput = ({ onSuccess }) => {
  const [serverUrl, setServerUrl] = useState('192.168.1.30:3000');
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');

  const testConnection = async () => {
    if (!serverUrl.trim()) {
      Alert.alert('Error', 'Please enter a server URL');
      return;
    }

    setTesting(true);
    setError('');
    
    try {
      console.log('🧪 Testing manual server URL:', serverUrl);
      await apiConfig.setManualUrl(serverUrl);
      Alert.alert('Success!', 'Connected to server successfully');
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('❌ Manual connection failed:', error);
      const errorMsg = error.message || 'Connection failed';
      setError(errorMsg);
      
      Alert.alert(
        'Connection Failed', 
        `${errorMsg}\n\nTroubleshooting:\n1. Check if backend is running\n2. Verify you're on same WiFi\n3. Try disabling Windows Firewall\n4. Test in phone browser first`,
        [{ text: 'OK' }]
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manual Server Setup</Text>
      <Text style={styles.subtitle}>
        Enter your server IP and port (e.g., 192.168.1.30:3000)
      </Text>
      
      <TextInput
        style={styles.input}
        value={serverUrl}
        onChangeText={setServerUrl}
        placeholder="192.168.1.30:3000"
        placeholderTextColor="#999"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
      
      <TouchableOpacity 
        style={[styles.button, testing && styles.buttonDisabled]}
        onPress={testConnection}
        disabled={testing}
      >
        <Text style={styles.buttonText}>
          {testing ? 'Testing...' : 'Connect'}
        </Text>
      </TouchableOpacity>
      
      <Text style={styles.hint}>
        ⚠️ If connection fails, run fix-firewall.bat as Administrator on your PC
      </Text>
      
      <Text style={styles.hint2}>
        Or test in phone browser: http://192.168.1.30:3000/health
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    margin: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    color: '#333',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    fontSize: 12,
    color: '#d9534f',
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  hint2: {
    fontSize: 11,
    color: '#888',
    marginTop: 6,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 12,
    color: '#d9534f',
    marginBottom: 8,
    textAlign: 'center',
  },
});

export default ManualServerInput;