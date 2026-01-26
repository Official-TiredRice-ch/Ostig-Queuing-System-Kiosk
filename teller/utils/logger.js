import * as FileSystem from 'expo-file-system';

class Logger {
  constructor() {
    this.logsDir = `${FileSystem.documentDirectory}logs/`;
    this.maxLogSize = 5 * 1024 * 1024; // 5MB max per log file
    this.ensureLogsDirectory();
  }

  async ensureLogsDirectory() {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.logsDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.logsDir, { intermediates: true });
      }
    } catch (error) {
      console.error('Failed to create logs directory:', error);
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  getLogFileName(type = 'app') {
    const date = new Date().toISOString().split('T')[0];
    return `${this.logsDir}${type}-${date}.log`;
  }

  formatMessage(level, message, data = null) {
    const timestamp = this.getTimestamp();
    let logMessage = `[${timestamp}] [${level}] ${message}`;
    
    if (data) {
      if (data instanceof Error) {
        logMessage += `\n  Error: ${data.message}\n  Stack: ${data.stack}`;
      } else if (typeof data === 'object') {
        try {
          logMessage += `\n  Data: ${JSON.stringify(data, null, 2)}`;
        } catch (e) {
          logMessage += `\n  Data: [Circular or non-serializable object]`;
        }
      } else {
        logMessage += `\n  Data: ${data}`;
      }
    }
    
    return logMessage + '\n';
  }

  async writeToFile(filename, message) {
    try {
      // Check file size and rotate if needed
      const fileInfo = await FileSystem.getInfoAsync(filename);
      if (fileInfo.exists && fileInfo.size > this.maxLogSize) {
        await this.rotateLog(filename);
      }

      await FileSystem.writeAsStringAsync(filename, message, {
        encoding: FileSystem.EncodingType.UTF8,
        append: true,
      });
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  async rotateLog(filename) {
    try {
      const backupFilename = filename.replace('.log', '-backup.log');
      await FileSystem.moveAsync({
        from: filename,
        to: backupFilename,
      });
    } catch (error) {
      console.error('Failed to rotate log file:', error);
    }
  }

  async info(message, data = null) {
    const logMessage = this.formatMessage('INFO', message, data);
    console.log(logMessage);
    await this.writeToFile(this.getLogFileName('app'), logMessage);
  }

  async error(message, error = null) {
    const logMessage = this.formatMessage('ERROR', message, error);
    console.error(logMessage);
    await this.writeToFile(this.getLogFileName('error'), logMessage);
    await this.writeToFile(this.getLogFileName('app'), logMessage);
  }

  async warn(message, data = null) {
    const logMessage = this.formatMessage('WARN', message, data);
    console.warn(logMessage);
    await this.writeToFile(this.getLogFileName('app'), logMessage);
  }

  async debug(message, data = null) {
    const logMessage = this.formatMessage('DEBUG', message, data);
    console.log(logMessage);
    await this.writeToFile(this.getLogFileName('debug'), logMessage);
  }

  async printer(message, data = null) {
    const logMessage = this.formatMessage('PRINTER', message, data);
    console.log(logMessage);
    await this.writeToFile(this.getLogFileName('printer'), logMessage);
  }

  async api(method, endpoint, status, data = null) {
    const message = `${method} ${endpoint} - Status: ${status}`;
    const logMessage = this.formatMessage('API', message, data);
    console.log(logMessage);
    await this.writeToFile(this.getLogFileName('api'), logMessage);
  }

  async getLogs(type = 'app') {
    try {
      const filename = this.getLogFileName(type);
      const fileInfo = await FileSystem.getInfoAsync(filename);
      
      if (fileInfo.exists) {
        const content = await FileSystem.readAsStringAsync(filename);
        return content;
      }
      return 'No logs found';
    } catch (error) {
      console.error('Failed to read log file:', error);
      return 'Error reading logs';
    }
  }

  async clearLogs() {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.logsDir);
      if (dirInfo.exists) {
        await FileSystem.deleteAsync(this.logsDir, { idempotent: true });
        await this.ensureLogsDirectory();
        console.log('Logs cleared successfully');
      }
    } catch (error) {
      console.error('Failed to clear logs:', error);
    }
  }
}

export default new Logger();
