import { Platform, NativeModules } from 'react-native';

// Try to access imin's built-in printer
let IminPrinter = null;
let hasIminPrinter = false;

try {
  // Imin devices have built-in printer modules
  IminPrinter = NativeModules.IminPrinter || 
                NativeModules.PrinterModule ||
                NativeModules.SunmiInnerPrinter;
  
  if (IminPrinter) {
    hasIminPrinter = true;
    console.log('✅ Built-in printer detected:', Object.keys(IminPrinter));
  } else {
    console.log('⚠️ No built-in printer module found');
  }
} catch (error) {
  console.log('ℹ️ Not a device with built-in printer');
  hasIminPrinter = false;
}

class SimplePrinterService {
  constructor() {
    this.isConnected = hasIminPrinter;
    this.printerType = hasIminPrinter ? 'Built-in' : 'None';
    
    console.log('🖨️ Printer Service initialized');
    console.log('📱 Has built-in printer:', hasIminPrinter);
  }

  // Print ticket using built-in printer
  async printTicket(ticketNumber, serviceType, dateTime) {
    console.log('🖨️ Attempting to print:', ticketNumber);
    
    if (!hasIminPrinter || !IminPrinter) {
      console.log('❌ No built-in printer available');
      console.log('📄 TICKET INFO:');
      console.log('================================');
      console.log('      QUEUE TICKET');
      console.log('================================');
      console.log('');
      console.log(`Service: ${serviceType}`);
      console.log('');
      console.log(ticketNumber);
      console.log('');
      console.log(dateTime);
      console.log('');
      console.log('Please wait for your number');
      console.log('to be called.');
      console.log('');
      console.log('Thank you!');
      console.log('================================');
      return false;
    }

    try {
      console.log('📄 Printing to built-in printer...');
      console.log('🔍 Available methods:', Object.keys(IminPrinter));
      
      // Build the ticket text
      const ticket = `
================================
      QUEUE TICKET
================================

Service: ${serviceType}

${ticketNumber}

${dateTime}

Please wait for your number
to be called.

Thank you!


`;

      // Try different printing methods that imin might have
      let printed = false;
      
      // Method 1: printText
      if (IminPrinter.printText && !printed) {
        try {
          console.log('🔧 Trying printText...');
          await IminPrinter.printText(ticket);
          printed = true;
          console.log('✅ Printed using printText');
        } catch (e) {
          console.log('⚠️ printText failed:', e.message);
        }
      }
      
      // Method 2: print
      if (IminPrinter.print && !printed) {
        try {
          console.log('🔧 Trying print...');
          await IminPrinter.print(ticket);
          printed = true;
          console.log('✅ Printed using print');
        } catch (e) {
          console.log('⚠️ print failed:', e.message);
        }
      }
      
      // Method 3: printString
      if (IminPrinter.printString && !printed) {
        try {
          console.log('🔧 Trying printString...');
          await IminPrinter.printString(ticket);
          printed = true;
          console.log('✅ Printed using printString');
        } catch (e) {
          console.log('⚠️ printString failed:', e.message);
        }
      }
      
      // Method 4: printRawData
      if (IminPrinter.printRawData && !printed) {
        try {
          console.log('🔧 Trying printRawData...');
          await IminPrinter.printRawData(ticket);
          printed = true;
          console.log('✅ Printed using printRawData');
        } catch (e) {
          console.log('⚠️ printRawData failed:', e.message);
        }
      }
      
      // Method 5: Try line by line
      if (IminPrinter.printLine && !printed) {
        try {
          console.log('🔧 Trying printLine (line by line)...');
          const lines = ticket.split('\n');
          for (const line of lines) {
            await IminPrinter.printLine(line);
          }
          printed = true;
          console.log('✅ Printed using printLine');
        } catch (e) {
          console.log('⚠️ printLine failed:', e.message);
        }
      }
      
      if (printed) {
        console.log('✅ TICKET PRINTED SUCCESSFULLY!');
        return true;
      } else {
        console.log('❌ No working print method found');
        console.log('📋 Available methods:', Object.keys(IminPrinter));
        return false;
      }

    } catch (error) {
      console.error('❌ Print failed:', error);
      console.log('📄 Ticket info:', ticketNumber, serviceType, dateTime);
      return false;
    }
  }

  // Get status
  getStatus() {
    return {
      isConnected: this.isConnected,
      printerType: this.printerType,
      printerName: hasIminPrinter ? 'Built-in Printer' : 'None',
      hasLibrary: hasIminPrinter
    };
  }

  // Dummy methods for compatibility
  async scanForPrinters() {
    return { bluetooth: [] };
  }

  async connectToPrinter() {
    return hasIminPrinter;
  }

  async autoConnect() {
    return hasIminPrinter;
  }

  async scanAndConnect() {
    return hasIminPrinter;
  }

  async disconnect() {
    console.log('📱 Disconnect called');
  }
}

export default new SimplePrinterService();
