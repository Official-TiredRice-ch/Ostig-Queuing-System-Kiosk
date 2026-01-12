import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useServerConnection } from '../hooks/useServerConnection';

const ServerStatus = () => {
  const { serverStatus, serverUrl, error, reconnect, isConnected, isConnecting } = useServerConnection();

  const getStatusColor = () => {
    switch (serverStatus) {
      case 'connected': return '#4CAF50';
      case 'connecting': 
      case 'reconnecting': return '#FF9800';
      case 'disconnected': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = () => {
    switch (serverStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'reconnecting': return 'Reconnecting...';
      case 'disconnected': return 'Disconnected';
      default: return 'Unknown';
    }
  };

  const getStatusMessage = () => {
    if (isConnected) {
      return 'Server is running smoothly';
    } else if (isConnecting) {
      return 'Checking server connection...';
    } else {
      return error || 'Connection lost - will retry automatically';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
        <Text style={styles.statusText}>{getStatusText()}</Text>
        {!isConnected && !isConnecting && (
          <TouchableOpacity style={styles.reconnectButton} onPress={reconnect}>
            <Text style={styles.reconnectText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <Text style={styles.messageText}>{getStatusMessage()}</Text>
      
      {serverUrl && (
        <Text style={styles.urlText}>Server: {serverUrl}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    margin: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    color: '#333',
  },
  reconnectButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  reconnectText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  urlText: {
    fontSize: 11,
    color: '#888',
    fontFamily: 'monospace',
  },
});

export default ServerStatus;