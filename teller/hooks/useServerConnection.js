import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { getBaseUrl } from '../config/api';
import simpleNetworkMonitor from '../utils/simpleNetworkMonitor';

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
      
      console.log('🧪 Testing connection to:', url);
      
      // Actually test the connection with a real API call
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${url}/api/queue`, {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        setServerStatus('connected');
        console.log('✅ Connection test passed');
      } else {
        throw new Error(`Server responded with ${response.status}`);
      }
      
    } catch (err) {
      console.error('❌ Connection check failed:', err.message);
      setError(err.message);
      setServerStatus('disconnected');
    }
  };

  const reconnect = async () => {
    try {
      setServerStatus('reconnecting');
      setError(null);
      
      console.log('🔄 Manual reconnection started...');
      
      // First, check if we have internet connectivity
      console.log('🌐 Checking internet connectivity...');
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const networkTest = await fetch('https://www.google.com/favicon.ico', {
          method: 'HEAD',
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!networkTest.ok) {
          throw new Error('No internet connection');
        }
        console.log('✅ Internet connectivity confirmed');
      } catch (networkError) {
        console.log('❌ No internet connection:', networkError.message);
        setError('No internet connection. Please check your WiFi or mobile data.');
        setServerStatus('disconnected');
        return;
      }
      
      // Reset the network monitor
      simpleNetworkMonitor.reset();
      
      // Try to rediscover server
      console.log('🔍 Attempting server rediscovery...');
      try {
        const newUrl = await simpleNetworkMonitor.checkServerConnection();
        console.log('✅ Server rediscovered:', newUrl);
        setServerUrl(newUrl);
        
        // Now test the discovered server
        console.log('🧪 Testing discovered server...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const testResponse = await fetch(`${newUrl}/api/queue`, {
          method: 'HEAD',
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (testResponse.ok) {
          setServerStatus('connected');
          console.log('✅ Manual reconnection successful');
        } else {
          throw new Error(`Server test failed: ${testResponse.status}`);
        }
        
      } catch (serverError) {
        console.log('❌ Server rediscovery/test failed:', serverError.message);
        setError('Server not found or not responding');
        setServerStatus('disconnected');
      }
      
    } catch (err) {
      console.error('❌ Manual reconnection failed:', err);
      setError(err.message || 'Reconnection failed');
      setServerStatus('disconnected');
    }
  };

  useEffect(() => {
    // Start gentle network monitoring
    simpleNetworkMonitor.startMonitoring();
    
    // Set up automatic reconnection callback
    global.networkReconnectionCallback = (success, serverUrl) => {
      console.log('🔄 Network reconnection callback:', { success, serverUrl });
      
      if (success && serverUrl) {
        // Don't automatically mark as connected - test it first
        setServerStatus('connecting');
        setServerUrl(serverUrl);
        setError(null);
        
        // Test the connection immediately
        setTimeout(async () => {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);
            
            const response = await fetch(`${serverUrl}/api/queue`, {
              method: 'HEAD',
              signal: controller.signal,
            });
            
            clearTimeout(timeoutId);
            
            if (response.ok) {
              setServerStatus('connected');
              console.log('✅ Auto-reconnection test passed');
            } else {
              throw new Error('Connection test failed');
            }
          } catch (testError) {
            console.log('❌ Auto-reconnection test failed:', testError.message);
            setServerStatus('disconnected');
            setError('Server not reachable');
          }
        }, 500);
        
      } else {
        setServerStatus('disconnected');
        setError('Connection lost - no server found');
        console.log('❌ Auto-reconnection failed - no server found');
      }
    };
    
    // Initial connection check with delay
    setTimeout(() => {
      checkConnection();
    }, 1000);
    
    // Check connection every 60 seconds as backup (increased from 30)
    const interval = setInterval(checkConnection, 60000);
    
    return () => {
      clearInterval(interval);
      simpleNetworkMonitor.stopMonitoring();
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