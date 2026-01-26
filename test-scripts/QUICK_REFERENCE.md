# 🚀 Quick Reference Guide

Quick commands and locations for the Teller Queue Management System.

---

## 📁 Important Locations

### Logs
- Backend: `backend/logs/`
- Teller App: Device `/logs/`

### Documentation
- All docs: `docs/`
- Main guide: `docs/README.md`
- Logging guide: `docs/LOGGING_GUIDE.md`

### Code
- Backend: `backend/`
- Teller App: `teller/`
- Scripts: `scripts/`
- Tests: `test-scripts/`

---

## 🔧 Common Commands

### Start Backend
```bash
cd backend
npm start
```

### Start Teller App
```bash
cd teller
npx expo start
```

### Build for Android
```bash
cd teller
eas build --profile production --platform android
```

### View Logs
```bash
# Backend logs
cd backend/logs
type error-2024-01-26.log

# Or use logger in code
const logger = require('./utils/logger');
```

---

## 📝 Logging Quick Reference

### Backend
```javascript
const logger = require('./utils/logger');

logger.info('Message', data);
logger.error('Error message', error);
logger.warn('Warning', data);
logger.api('GET', '/api/queue', 200);
logger.database('INSERT', 'queue', data);
```

### Teller App
```javascript
import logger from '../utils/logger';

await logger.info('Message', data);
await logger.error('Error message', error);
await logger.printer('Print event', data);
await logger.api('POST', '/api/queue', 201);

// Read logs
const logs = await logger.getLogs('error');

// Clear logs
await logger.clearLogs();
```

---

## 🐛 Troubleshooting

### Printer Not Working
1. Check: `teller/logs/printer-YYYY-MM-DD.log`
2. Look for: Connection errors, permission issues
3. Fix: See [PRINTING_SETUP.md](docs/PRINTING_SETUP.md)

### API Errors
1. Check: `backend/logs/api-YYYY-MM-DD.log`
2. Look for: Failed requests, timeouts
3. Fix: Check server connection

### Database Errors
1. Check: `backend/logs/database-YYYY-MM-DD.log`
2. Look for: SQL errors, connection failures
3. Fix: Check database file permissions

---

## 📚 Documentation Links

- [README.md](README.md) - Main project guide
- [docs/README.md](docs/README.md) - Documentation index
- [CHANGELOG.md](CHANGELOG.md) - Recent changes
- [docs/LOGGING_GUIDE.md](docs/LOGGING_GUIDE.md) - Logging guide
- [docs/PRINTING_SETUP.md](docs/PRINTING_SETUP.md) - Printer setup
- [docs/BUILD_INSTRUCTIONS.md](docs/BUILD_INSTRUCTIONS.md) - Build guide

---

## 🎯 Quick Fixes

### Clear Queue
```bash
cd scripts
clear-queue-data.bat
```

### Restart Backend
```bash
cd backend
npm start
```

### Rebuild App
```bash
cd teller
npx expo prebuild --clean
eas build --profile development --platform android
```

---

## 📞 Getting Help

1. Check error logs first
2. Review documentation
3. Check CHANGELOG for recent changes
4. Open an issue on GitHub

---

**Keep this handy for quick reference! 📌**
