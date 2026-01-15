import ThermalPrinterModule from 'react-native-thermal-receipt-printer';

class BluetoothPrinter {
  async getPrinters() {
    return await ThermalPrinterModule.getBluetoothDeviceList();
  }

  async connect(mac) {
    await ThermalPrinterModule.connectBluetooth(mac);
  }

  async print(ticketNumber, serviceType, dateTime) {
    await ThermalPrinterModule.printBluetooth({
      payload: `
==============================
        QUEUE TICKET
==============================

Service: ${serviceType}

        ${ticketNumber}

${dateTime}

Please wait for your number
to be called.

Thank you!
==============================


`,
      printerWidthMM: 58,
      printerNbrCharactersPerLine: 32,
    });
  }
}

export default new BluetoothPrinter();
