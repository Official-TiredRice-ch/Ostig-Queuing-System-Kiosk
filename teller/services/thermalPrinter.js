// Simple mock printer service - no native dependencies
// Printing will be added later once app is stable

class MockPrinter {
  constructor() {
    this.printerName = 'Console Logger';
    this.printerType = 'Mock';
    this.mockMode = true;
    this._isConnected = false;
  }

  // Get current status
  getStatus() {
    return {
      isConnected: this._isConnected,
      printerType: this.printerType,
      printerName: this.printerName,
      mockMode: this.mockMode,
      isAvailable: true
    };
  }

  // Auto connect (mock - always succeeds)
  async autoConnect() {
    console.log('🔄 Mock printer: Auto-connecting...');
    this._isConnected = true;
    this.printerName = 'Console Logger';
    console.log('✅ Mock printer connected');
    return true;
  }

  // Scan and connect
  async scanAndConnect() {
    return await this.autoConnect();
  }

  // Scan for printers (returns mock list)
  async scanForPrinters() {
    console.log('🔍 Scanning for printers (mock mode)...');
    return { 
      bluetooth: [
        { id: 'mock-1', name: 'Console Logger', address: 'MOCK-001' }
      ] 
    };
  }

  // Get printers list
  async getPrinters() {
    return [
      { id: 'mock-1', name: 'Console Logger', address: 'MOCK-001' }
    ];
  }

  // Connect to specific printer
  async connectToPrinter(printer, type = 'Mock') {
    console.log(`🔗 Connecting to ${printer.name}...`);
    this._isConnected = true;
    this.printerName = printer.name;
    this.printerType = type;
    console.log(`✅ Connected to ${printer.name}`);
    return true;
  }

  // Connect by ID
  async connect(deviceId) {
    console.log(`🔗 Connecting to device ${deviceId}...`);
    this._isConnected = true;
    console.log('✅ Connected');
    return true;
  }

  // Disconnect
  async disconnect() {
    this._isConnected = false;
    this.printerName = 'None';
    console.log('🔌 Disconnected');
  }

  // Print ticket (main method)
  async printTicket(ticketNumber, serviceType, dateTime) {
    return await this.print(ticketNumber, serviceType, dateTime);
  }

  // Print method - logs to console
  async print(ticketNumber, serviceType, dateTime) {
    console.log('');
    console.log('🖨️ PRINTING TICKET...');
    console.log('================================');
    console.log('      QUEUE TICKET');
    console.log('================================');
    console.log('');
    console.log(`Service: ${serviceType}`);
    console.log('');
    console.log(`        ${ticketNumber}`);
    console.log('');
    console.log(dateTime);
    console.log('');
    console.log('Please wait for your number');
    console.log('to be called.');
    console.log('');
    console.log('Thank you!');
    console.log('================================');
    console.log('✅ Ticket printed (to console)');
    console.log('');
    
    return true;
  }

  isConnected() {
    return this._isConnected;
  }
}

export default new MockPrinter();
