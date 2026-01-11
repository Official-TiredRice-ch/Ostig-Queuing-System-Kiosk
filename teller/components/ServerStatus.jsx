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

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
        <Text style={styles.statusText}>{getStatusText()}</Text>
        {!isConnected && !isConnecting && (
          <TouchableOpacity style={styles.reconnectButton} onPress={reconnect}>
            <Text style={styles.reconnectText}>Reconnect</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {serverUrl && (
        <Text style={styles.urlText}>Server: {serverUrl}</Text>
      )}
      
      {error && (
        <Text style={styles.errorText}>Error: {error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    margin: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  reconnectButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  reconnectText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  urlText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#F44336',
    marginTop: 2,
  },
});

export default ServerStatus;