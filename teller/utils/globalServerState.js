// Global server state that persists across navigation
class GlobalServerState {
  constructor() {
    this.listeners = [];
    this.state = {
      serverStatus: 'connecting',
      serverUrl: null,
      error: null,
      isConnected: false,
      isConnecting: true
    };
  }

  // Subscribe to state changes
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Update state and notify listeners
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.listeners.forEach(listener => listener(this.state));
  }

  // Get current state
  getState() {
    return this.state;
  }
}

// Export singleton instance
export default new GlobalServerState();