# 🔧 Scripts Directory

Utility scripts and batch files for the Teller Queue Management System.

---

## 🚀 Quick Start Scripts

### Windows Batch Files

**Start the system:**
```bash
start-teller-app.bat          # Start backend + mobile app
start-teller-backend.bat      # Start backend only
start-backend-silent.bat      # Start backend in background
```

**Stop the system:**
```bash
stop-teller-app.bat           # Stop all services
```

**Maintenance:**
```bash
clear-queue-data.bat          # Clear queue database
build-for-imin.bat            # Build app for imin printer
```

---

## 📝 Setup Scripts

**Device Setup:**
```bash
node setup-new-device.js      # Setup new device
node install-auto-start.js    # Install auto-start
node update-ip.js             # Update server IP
```

---

## 📋 Script Descriptions

### start-teller-app.bat
Starts the complete system:
- Backend server on port 3000
- Mobile app with Expo

**Usage:**
```bash
start-teller-app.bat
```

### start-teller-backend.bat
Starts only the backend server.

**Usage:**
```bash
start-teller-backend.bat
```

### start-backend-silent.bat
Starts backend in background (no window).

**Usage:**
```bash
start-backend-silent.bat
```

### stop-teller-app.bat
Stops all running services.

**Usage:**
```bash
stop-teller-app.bat
```

### clear-queue-data.bat
Clears all queue data from database.

**Usage:**
```bash
clear-queue-data.bat
```

### build-for-imin.bat
Builds development build for imin printer support.

**Usage:**
```bash
build-for-imin.bat
```

### setup-new-device.js
Interactive setup for new devices.

**Usage:**
```bash
node setup-new-device.js
```

### install-auto-start.js
Installs auto-start configuration.

**Usage:**
```bash
node install-auto-start.js
```

### update-ip.js
Updates server IP in mobile app configuration.

**Usage:**
```bash
node update-ip.js
```

---

## 💡 Common Tasks

### Start Development
```bash
start-teller-app.bat
```

### Clear Queue and Restart
```bash
clear-queue-data.bat
start-teller-backend.bat
```

### Build for Imin
```bash
build-for-imin.bat
```

### Setup New Device
```bash
node setup-new-device.js
```

---

## 🔍 Troubleshooting

**Backend won't start?**
- Check if port 3000 is available
- Try: `stop-teller-app.bat` then restart

**Mobile app can't find backend?**
- Run: `node update-ip.js`
- Check network connection

**Need to reset everything?**
- Run: `clear-queue-data.bat`
- Restart backend

---

**All scripts are ready to use - just double-click the .bat files!**
