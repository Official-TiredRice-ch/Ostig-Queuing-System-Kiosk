import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { getBaseUrl } from '../config/api';
import networkMonitor from '../utils/networkMonitor';

export const useServerConnection = () => {
  const [serverStatus, setServerStatus] = useState('connecting');
  const [serverUrl, setServerUrl] = useState(null);
  const [error, setError] = useState(null);

  const checkConnection = async () => {
    try {
      setServerStatus('connecting');
      setError(null);
      
      // Get current server URL
      const url = await getBaseUrl();
      setServerUrl(url);
      
      // Test connection
      await apiService.checkHealth();
      setServerStatus('connected');
      
    } catch (err) {
      console.error('Connection check failed:', err);
      setError(err.message);
      setServerStatus('disconnected');
    }
  };

  const reconnect = async () => {
    try {
      setServerStatus('reconnecting');
      setError(null);
      
      // Force rediscovery
      const newUrl = await apiService.rediscoverServer();
      setServerUrl(newUrl);
      
      // Test new connection
      await apiService.checkHealth();
      setServerStatus('connected');
      
    } catch (err) {
      console.error('Reconnection failed:', err);
      setError(err.message);
      setServerStatus('disconnected');
    }
  };

  useEffect(() => {
    // Start network monitoring
    networkMonitor.startMonitoring();
    
    // Set up automatic reconnection callback
    global.networkReconnectionCallback = (success, serverUrl) => {
      if (success) {
        setServerStatus('connected');
        setServerUrl(serverUrl);
        setError(null);
      } else {
        setServerStatus('disconnected');
        setError('Auto-reconnection failed');
      }
    };
    
    // Initial connection check
    checkConnection();
    
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    
    return () => {
      clearInterval(interval);
      networkMonitor.stopMonitoring();
      global.networkReconnectionCallback = null;
    };
  }, []);

  return {
    serverStatus,
    serverUrl,
    error,
    checkConnection,
    reconnect,
    isConnected: serverStatus === 'connected',
    isConnecting: serverStatus === 'connecting' || serverStatus === 'reconnecting'
  };
};