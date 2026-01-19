import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { useServerConnection } from '../hooks/useServerConnection';
import ManualServerInput from './ManualServerInput';

const ServerStatus = () => {
  const { serverStatus, serverUrl, error, reconnect, isConnected, isConnecting } = useServerConnection();
  const [showManualInput, setShowManualInput] = useState(false);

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
      case 'connecting': return 'Discovering...';
      case 'reconnecting': return 'Reconnecting...';
      case 'disconnected': return 'Disconnected';
      default: return 'Unknown';
    }
  };

  const getStatusMessage = () => {
    if (isConnected && serverUrl) {
      return `Connected to ${serverUrl}`;
    } else if (isConnecting) {
      return 'Scanning network for server...';
    } else {
      return error || 'Cannot find server on network';
    }
  };

  const handleManualSuccess = () => {
    setShowManualInput(false);
    reconnect();
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
        <Text style={styles.statusText}>{getStatusText()}</Text>
        {!isConnected && !isConnecting && (
          <>
            <TouchableOpacity style={styles.reconnectButton} onPress={reconnect}>
              <Text style={styles.reconnectText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.reconnectButton, styles.manualButton]} 
              onPress={() => setShowManualInput(true)}
            >
              <Text style={styles.reconnectText}>Manual</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      <Text style={styles.messageText}>{getStatusMessage()}</Text>

      <Modal
        visible={showManualInput}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowManualInput(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ManualServerInput onSuccess={handleManualSuccess} />
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowManualInput(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: '#f8f9fa07',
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
    color: '#ffffffff',
  },
  reconnectButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginLeft: 8,
  },
  manualButton: {
    backgroundColor: '#6c757d',
  },
  reconnectText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  closeButton: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#6c757d',
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ServerStatus;