import React, { Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { getAPIEndpoints, refreshServerConnection } from '../config/api';

export default class ServerStatus extends Component {
  constructor(props) {
    super(props);
    this.state = {
      serverURL: 'Discovering...',
      isConnected: false,
      isLoading: false,
    };
  }

  async componentDidMount() {
    await this.checkServerConnection();
  }

  async checkServerConnection() {
    this.setState({ isLoading: true });
    
    try {
      const endpoints = await getAPIEndpoints();
      this.setState({
        serverURL: endpoints.QUEUE.replace('/api/queue', ''),
        isConnected: true,
        isLoading: false,
      });
    } catch (error) {
      this.setState({
        serverURL: 'Server not found',
        isConnected: false,
        isLoading: false,
      });
    }
  }

  async refreshConnection() {
    this.setState({ isLoading: true, serverURL: 'Refreshing...' });
    
    try {
      await refreshServerConnection();
      await this.checkServerConnection();
    } catch (error) {
      this.setState({
        serverURL: 'Server not found',
        isConnected: false,
        isLoading: false,
      });
    }
  }

  render() {
    const { serverURL, isConnected, isLoading } = this.state;

    return (
      <View style={styles.container}>
        <Text style={styles.label}>Server Status:</Text>
        <Text style={[styles.status, { color: isConnected ? '#4CAF50' : '#F44336' }]}>
          {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </Text>
        <Text style={styles.url}>{serverURL}</Text>
        
        <TouchableOpacity
          style={[styles.button, { opacity: isLoading ? 0.5 : 1 }]}
          onPress={() => this.refreshConnection()}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Refreshing...' : '🔄 Refresh Connection'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 10,
    margin: 10,
  },
  label: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  status: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  url: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 10,
  },
  button: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});