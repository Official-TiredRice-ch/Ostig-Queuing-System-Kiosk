# 🎫 Teller Queue Management System

A complete queue management system with React Native mobile app and Express.js backend.

---

## 📁 Project Structure

```
OpenSpaceTechnologiesInc/
├── 📱 teller/              # React Native mobile app (Expo)
├── 🖥️  backend/            # Express.js API server
├── 📚 docs/                # All documentation and guides
├── 🔧 scripts/             # Setup and utility scripts
├── 🧪 test-scripts/        # Testing and debugging scripts
└── 📄 README.md            # This file
```

---

## 🚀 Quick Start

### 1. Start Backend Server
```bash
cd backend
npm install
npm start
```
Backend runs on: `http://localhost:3000`

### 2. Start Mobile App

**For Testing (Expo Go):**
```bash
cd teller
npm install
npx expo start
```

**For Imin Printer (Development Build):**
```bash
cd teller
npx expo run:android
```

---

## 📱 Mobile App Features

- ✅ **Regular Queue** - Standard customer queue
- ✅ **Priority Queue** - Priority customer queue  
- ✅ **Smart Ticket Numbering** - Daily reset, continuous numbering
- ✅ **Auto-Discovery** - Finds backend server automatically
- ✅ **Network Monitoring** - Honest connection status
- ✅ **Auto-Timeout** - Returns to home after 10 seconds inactivity
- ✅ **Thermal Printing** - Prints tickets to imin built-in printer

---

## 🖥️ Backend Features

- ✅ **SQLite Database** - Persistent queue storage
- ✅ **RESTful API** - Clean API endpoints
- ✅ **Migration System** - Database schema management
- ✅ **Auto-Discovery** - Broadcasts server location
- ✅ **CORS Enabled** - Cross-origin support

---

## 📚 Documentation

All guides are in the `docs/` folder:

### Setup Guides
- `AUTO_IP_SETUP.md` - Automatic IP configuration
- `BUILD_FOR_IMIN.md` - Build app for imin printer
- `WHY_NO_PRINT.md` - Troubleshooting printing issues

### Printer Guides
- `IMIN_PRINTER_GUIDE.md` - Imin built-in printer setup
- `POS58D9168_SETUP_GUIDE.md` - POS58D9168 printer setup
- `THERMAL_PRINTER_GUIDE.md` - General thermal printer guide
- `MANUAL_PRINTING_GUIDE.md` - Manual printing instructions

### Technical Guides
- `PRINTER_FIX_SUMMARY.md` - Printer troubleshooting
- `FINAL_PRINT_SOLUTION.md` - Complete printing solution

---

## 🔧 Utility Scripts

All scripts are in the `scripts/` folder:

### Batch Files (Windows)
- `start-teller-backend.bat` - Start backend server
- `start-teller-app.bat` - Start complete system
- `start-backend-silent.bat` - Start backend in background
- `stop-teller-app.bat` - Stop all services
- `clear-queue-data.bat` - Clear queue database
- `build-for-imin.bat` - Build app for imin printer

### Setup Scripts
- `setup-new-device.js` - Setup new device
- `install-auto-start.js` - Install auto-start
- `update-ip.js` - Update server IP

---

## 🧪 Testing Scripts

All test scripts are in the `test-scripts/` folder:

- `test-api.js` - Test API endpoints
- `test-database.js` - Test database operations
- `test-printer.js` - Test printer connection
- `test-real-printer.js` - Test real printer
- `test-bluetooth-package.js` - Test Bluetooth package
- `diagnose-printer.js` - Diagnose printer issues
- `check-permissions.js` - Check Bluetooth permissions

---

## 🖨️ Printing Setup

### For Imin Devices (Built-in Printer)

1. **Build development build:**
   ```bash
   cd teller
   npx expo run:android
   ```

2. **Test printing:**
   - Open app on imin device
   - Press any service button
   - Ticket prints automatically!

### For Other Devices (Bluetooth Printer)

1. **Pair your printer** in Bluetooth settings
2. **Build development build** (same as above)
3. **Test printing**

**Note:** Expo Go doesn't support printer access. You must build a development build.

---

## 📊 Database Management

### View Database Schema
```bash
cd backend
node manage-database.js view
```

### Run Migrations
```bash
cd backend
node manage-database.js migrate
```

### Clear Queue Data
```bash
cd backend
node clear-queue.js
```

Or use: `scripts/clear-queue-data.bat`

---

## 🌐 Network Configuration

The system uses **automatic IP discovery**:
- Backend broadcasts its IP address
- Mobile app finds backend automatically
- No manual configuration needed!

To manually update IP:
```bash
node scripts/update-ip.js
```

---

## 🎯 API Endpoints

### Queue Management
- `GET /api/queue` - Get all queue items
- `POST /api/queue` - Add to queue
- `PUT /api/queue/:id` - Update queue item
- `DELETE /api/queue/:id` - Remove from queue

### Ticket Management
- `GET /api/tickets/next/:serviceCode` - Get next ticket number
- `GET /api/tickets/stats/today` - Get today's statistics

### System
- `GET /api/health` - Health check
- `GET /api/discover` - Server discovery

---

## 🛠️ Development

### Backend Development
```bash
cd backend
npm install
npm start
```

### Mobile App Development
```bash
cd teller
npm install
npx expo start
```

### Build for Production
```bash
cd teller
npx expo build:android
```

---

## 📦 Dependencies

### Backend
- Express.js - Web framework
- SQLite3 - Database
- CORS - Cross-origin support
- dgram - UDP broadcasting

### Mobile App
- Expo - React Native framework
- Expo Router - Navigation
- AsyncStorage - Local storage
- NetInfo - Network monitoring
- Axios - HTTP client

---

## 🤝 Contributing

1. Keep code clean and organized
2. Test before committing
3. Update documentation
4. Follow existing code style

---

## 📞 Support

For issues or questions:
1. Check documentation in `docs/` folder
2. Run diagnostic scripts in `test-scripts/` folder
3. Check console logs for errors

---

## 📄 License

Private project - Open Space Technologies Inc.

---

## 🎉 Quick Commands

**Start everything:**
```bash
scripts/start-teller-app.bat
```

**Stop everything:**
```bash
scripts/stop-teller-app.bat
```

**Clear queue:**
```bash
scripts/clear-queue-data.bat
```

**Build for imin:**
```bash
scripts/build-for-imin.bat
```

---

**Made with ❤️ by Open Space Technologies Inc.**
