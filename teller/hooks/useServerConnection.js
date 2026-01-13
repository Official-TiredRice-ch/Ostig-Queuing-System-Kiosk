import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { getBaseUrl } from '../config/api';
import simpleNetworkMonitor from '../utils/simpleNetworkMonitor';
import globalServerState from '../utils/globalServerState';

export const useServerConnection = () => {
  const [localState, setLocalState] = useState(globalServerState.getState());

  const checkConnection = async () => {
    try {
      globalServerState.setState({ 
        serverStatus: 'connecting',
        error: null,
        isConnecting: true,
        isConnected: false
      });
      
      // Get current server URL
      const url = await getBaseUrl();
      globalServerState.setState({ serverUrl: url });
      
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
        globalServerState.setState({ 
          serverStatus: 'connected',
          isConnected: true,
          isConnecting: false
        });
        console.log('✅ Connection test passed');
      } else {
        throw new Error(`Server responded with ${response.status}`);
      }
      
    } catch (err) {
      console.error('❌ Connection check failed:', err.message);
      globalServerState.setState({ 
        error: err.message,
        serverStatus: 'disconnected',
        isConnected: false,
        isConnecting: false
      });
    }
  };

  const reconnect = async () => {
    try {
      globalServerState.setState({ 
        serverStatus: 'reconnecting',
        error: null,
        isConnecting: true,
        isConnected: false
      });
      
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
        globalServerState.setState({ 
          error: 'No internet connection. Please check your WiFi or mobile data.',
          serverStatus: 'disconnected',
          isConnected: false,
          isConnecting: false
        });
        return;
      }
      
      // Reset the network monitor
      simpleNetworkMonitor.reset();
      
      // Try to rediscover server
      console.log('🔍 Attempting server rediscovery...');
      try {
        const newUrl = await simpleNetworkMonitor.checkServerConnection();
        console.log('✅ Server rediscovered:', newUrl);
        globalServerState.setState({ serverUrl: newUrl });
        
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
          globalServerState.setState({ 
            serverStatus: 'connected',
            isConnected: true,
            isConnecting: false
          });
          console.log('✅ Manual reconnection successful');
        } else {
          throw new Error(`Server test failed: ${testResponse.status}`);
        }
        
      } catch (serverError) {
        console.log('❌ Server rediscovery/test failed:', serverError.message);
        globalServerState.setState({ 
          error: 'Server not found or not responding',
          serverStatus: 'disconnected',
          isConnected: false,
          isConnecting: false
        });
      }
      
    } catch (err) {
      console.error('❌ Manual reconnection failed:', err);
      globalServerState.setState({ 
        error: err.message || 'Reconnection failed',
        serverStatus: 'disconnected',
        isConnected: false,
        isConnecting: false
      });
    }
  };

  useEffect(() => {
    // Subscribe to global state changes
    const unsubscribe = globalServerState.subscribe(setLocalState);
    
    // Start gentle network monitoring (only once globally)
    if (!global.networkMonitoringStarted) {
      simpleNetworkMonitor.startMonitoring();
      global.networkMonitoringStarted = true;
    }
    
    // Set up automatic reconnection callback
    global.networkReconnectionCallback = (success, serverUrl) => {
      console.log('🔄 Network reconnection callback:', { success, serverUrl });
      
      if (success && serverUrl) {
        // Don't automatically mark as connected - test it first
        globalServerState.setState({ 
          serverStatus: 'connecting',
          serverUrl: serverUrl,
          error: null,
          isConnecting: true,
          isConnected: false
        });
        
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
              globalServerState.setState({ 
                serverStatus: 'connected',
                isConnected: true,
                isConnecting: false
              });
              console.log('✅ Auto-reconnection test passed');
            } else {
              throw new Error('Connection test failed');
            }
          } catch (testError) {
            console.log('❌ Auto-reconnection test failed:', testError.message);
            globalServerState.setState({ 
              serverStatus: 'disconnected',
              error: 'Server not reachable',
              isConnected: false,
              isConnecting: false
            });
          }
        }, 500);
        
      } else {
        globalServerState.setState({ 
          serverStatus: 'disconnected',
          error: 'Connection lost - no server found',
          isConnected: false,
          isConnecting: false
        });
        console.log('❌ Auto-reconnection failed - no server found');
      }
    };
    
    // Initial connection check with delay (only if not already connected)
    const currentState = globalServerState.getState();
    if (currentState.serverStatus === 'connecting' && !global.initialConnectionStarted) {
      global.initialConnectionStarted = true;
      setTimeout(() => {
        checkConnection();
      }, 1000);
    }
    
    // Check connection every 60 seconds as backup (increased from 30)
    const interval = setInterval(() => {
      const state = globalServerState.getState();
      if (state.serverStatus === 'disconnected') {
        checkConnection();
      }
    }, 60000);
    
    return () => {
      unsubscribe();
      clearInterval(interval);
      // Don't stop monitoring or clear callback - let it persist globally
    };
  }, []);

  return {
    serverStatus: localState.serverStatus,
    serverUrl: localState.serverUrl,
    error: localState.error,
    checkConnection,
    reconnect,
    isConnected: localState.isConnected,
    isConnecting: localState.isConnecting
  };
};