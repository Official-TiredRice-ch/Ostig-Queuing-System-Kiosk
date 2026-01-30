# 📝 Logging System Guide

This guide explains how to use the logging system in the Teller Queue Management System.

---

## 📋 Overview

The system includes comprehensive logging for both the backend server and the mobile teller app. All errors, warnings, and important events are automatically logged to files for troubleshooting.

---

## 🗂️ Log File Locations

### Backend Logs
Located in: `backend/logs/`

- `app-YYYY-MM-DD.log` - General application logs
- `error-YYYY-MM-DD.log` - Error logs only
- `api-YYYY-MM-DD.log` - API request/response logs
- `database-YYYY-MM-DD.log` - Database operation logs
- `debug-YYYY-MM-DD.log` - Debug information

### Teller App Logs
Located in: Device storage `/logs/`

- `app-YYYY-MM-DD.log` - General application logs
- `error-YYYY-MM-DD.log` - Error logs only
- `printer-YYYY-MM-DD.log` - Printer operation logs
- `api-YYYY-MM-DD.log` - API request/response logs
- `debug-YYYY-MM-DD.log` - Debug information

---

## 🔧 Using the Logger

### Backend (Node.js)

```javascript
const logger = require('./utils/logger');

// Info logging
logger.info('Server started successfully');
logger.info('User logged in', { userId: 123, username: 'john' });

// Error logging
logger.error('Database connection failed', error);
logger.error('Failed to process request', new Error('Invalid data'));

// Warning logging
logger.warn('Low disk space', { available: '100MB' });

// Debug logging
logger.debug('Processing queue item', { itemId: 456 });

// API logging
logger.api('GET', '/api/queue', 200, { count: 5 });

// Database logging
logger.database('INSERT', 'queue', { ticketNumber: 'T-001' });
```

### Teller App (React Native)

```javascript
import logger from '../utils/logger';

// Info logging
await logger.info('App started successfully');
await logger.info('Ticket generated', { ticketNumber: 'T-001' });

// Error logging
await logger.error('Print failed', error);
await logger.error('Connection timeout', new Error('Network error'));

// Warning logging
await logger.warn('Printer battery low', { level: '15%' });

// Debug logging
await logger.debug('Rendering dashboard', { screen: 'Regular' });

// Printer logging
await logger.printer('Starting print job', { ticketNumber: 'T-001' });
await logger.printer('Print completed', { chunks: 10 });

// API logging
await logger.api('POST', '/api/queue', 201, { ticketNumber: 'T-001' });

// Read logs
const logs = await logger.getLogs('error');
console.log(logs);

// Clear logs
await logger.clearLogs();
```

---

## 📊 Log Format

All logs follow this format:

```
[2024-01-26T10:30:45.123Z] [LEVEL] Message
  Data: { key: "value" }
```

### Example Logs

```
[2024-01-26T10:30:45.123Z] [INFO] Server started on port 3000
  Data: {
    "localAPI": "http://localhost:3000",
    "networkAPI": "http://192.168.1.100:3000"
  }

[2024-01-26T10:31:12.456Z] [ERROR] Printer connection failed
  Error: Bluetooth permissions required
  Stack: Error: Bluetooth permissions required
    at ThermalPrinterService.autoConnect (thermalPrinter.js:95:15)
    ...

[2024-01-26T10:32:30.789Z] [PRINTER] Print job completed successfully
  Data: {
    "ticketNumber": "T-001",
    "chunks": 10
  }
```

---

## 🔍 Troubleshooting with Logs

### Finding Errors

1. **Check error logs first**:
   - Backend: `backend/logs/error-YYYY-MM-DD.log`
   - Teller: Device `/logs/error-YYYY-MM-DD.log`

2. **Look for the timestamp** of when the issue occurred

3. **Check related logs** in the same timeframe

### Common Issues

#### Printer Not Working
Check: `printer-YYYY-MM-DD.log`
Look for:
- Connection errors
- Bluetooth permission issues
- Chunk sending failures

#### API Errors
Check: `api-YYYY-MM-DD.log`
Look for:
- Failed requests (status 4xx, 5xx)
- Timeout errors
- Network connection issues

#### Database Errors
Check: `database-YYYY-MM-DD.log`
Look for:
- SQL errors
- Connection failures
- Migration issues

---

## 🧹 Log Management

### Automatic Log Rotation

**Backend:**
- Logs are organized by date
- Old logs are kept indefinitely
- Manual cleanup required

**Teller App:**
- Logs rotate automatically when they reach 5MB
- Old logs are backed up with `-backup.log` suffix
- Use `logger.clearLogs()` to remove all logs

### Manual Log Cleanup

**Backend:**
```bash
# Delete logs older than 30 days
cd backend/logs
# Windows
forfiles /p . /s /m *.log /d -30 /c "cmd /c del @path"

# Linux/Mac
find . -name "*.log" -mtime +30 -delete
```

**Teller App:**
```javascript
import logger from '../utils/logger';

// Clear all logs
await logger.clearLogs();
```

---

## 📱 Viewing Logs on Device

### Method 1: Using Logger API
```javascript
import logger from '../utils/logger';

// Get error logs
const errorLogs = await logger.getLogs('error');
console.log(errorLogs);

// Get printer logs
const printerLogs = await logger.getLogs('printer');
console.log(printerLogs);
```

### Method 2: File Explorer
1. Connect device to computer
2. Navigate to app's document directory
3. Open `logs/` folder
4. View `.log` files with text editor

### Method 3: ADB (Android)
```bash
adb shell
cd /data/data/com.yourapp/files/logs/
cat error-2024-01-26.log
```

---

## 🎯 Best Practices

### When to Log

**DO Log:**
- ✅ Errors and exceptions
- ✅ Important state changes
- ✅ API requests/responses
- ✅ Database operations
- ✅ Printer operations
- ✅ User actions (ticket generation, etc.)

**DON'T Log:**
- ❌ Sensitive data (passwords, tokens)
- ❌ Personal information (unless necessary)
- ❌ Excessive debug information in production
- ❌ Every single function call

### Log Levels

- **ERROR**: Something failed, needs attention
- **WARN**: Something unexpected, but handled
- **INFO**: Important events, state changes
- **DEBUG**: Detailed information for debugging
- **API**: HTTP requests/responses
- **PRINTER**: Printer-specific operations
- **DB**: Database operations

---

## 🔐 Security Considerations

### What NOT to Log

- ❌ Passwords
- ❌ API keys
- ❌ Authentication tokens
- ❌ Credit card numbers
- ❌ Personal identification numbers

### Safe Logging

```javascript
// ❌ BAD
logger.info('User logged in', { password: user.password });

// ✅ GOOD
logger.info('User logged in', { userId: user.id, username: user.name });

// ❌ BAD
logger.error('API call failed', { apiKey: config.apiKey });

// ✅ GOOD
logger.error('API call failed', { endpoint: '/api/queue' });
```

---

## 📈 Monitoring

### Regular Checks

1. **Daily**: Check error logs for new issues
2. **Weekly**: Review warning logs for patterns
3. **Monthly**: Clean up old logs

### Automated Monitoring (Future)

Consider implementing:
- Log aggregation service
- Error alerting
- Performance monitoring
- Log analysis tools

---

## 🛠️ Customization

### Adding Custom Log Types

**Backend:**
```javascript
// In backend/utils/logger.js
custom(message, data = null) {
  const logMessage = this.formatMessage('CUSTOM', message, data);
  console.log(logMessage);
  this.writeToFile(this.getLogFileName('custom'), logMessage);
}
```

**Teller App:**
```javascript
// In teller/utils/logger.js
async custom(message, data = null) {
  const logMessage = this.formatMessage('CUSTOM', message, data);
  console.log(logMessage);
  await this.writeToFile(this.getLogFileName('custom'), logMessage);
}
```

---

## 📞 Support

If you encounter issues with logging:

1. Check that logs directory exists
2. Verify write permissions
3. Check disk space
4. Review error logs for logging failures

---

**Logging helps you troubleshoot issues quickly! 🚀**
