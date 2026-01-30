# Teller System - Quick Start Guide

## 🚀 Fastest Way to Start Everything

### Option 1: Use the Batch File (Easiest)
```bash
START_SYSTEM.bat
```
Double-click this file to start both backend and admin automatically!

### Option 2: Use NPM Command
```bash
cd backend
npm start
```

Both methods will start:
- ✅ Backend API on port 3000
- ✅ Admin Web Dashboard on port 8081

---

## 📱 Access the System

### Admin Dashboard
- **Local:** http://localhost:8081
- **Network:** http://YOUR_IP:8081

### Backend API
- **Local:** http://localhost:3000
- **Network:** http://YOUR_IP:3000

### Login Credentials
- Username: `admin`
- Password: `admin123`

---

## 🔧 First Time Setup

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Admin:**
```bash
cd admin
npm install
```

### 2. Test Everything Works
```bash
cd backend
test-startup.bat
```

### 3. Start the System
```bash
cd backend
npm start
```

Or use the root batch file:
```bash
START_SYSTEM.bat
```

---

## 📋 What Happens When You Start

1. **Backend starts** (takes ~2 seconds)
   - Initializes database
   - Starts API server on port 3000
   - Shows network IP addresses

2. **Admin dashboard starts** (takes ~10-20 seconds)
   - Builds React Native Web app
   - Starts web server on port 8081
   - Opens in your default browser

3. **Both are ready!**
   - Access admin at http://localhost:8081
   - Backend API at http://localhost:3000

---

## 🌐 Network Access

### Find Your IP Address
```bash
ipconfig
```
Look for "IPv4 Address" (usually starts with `192.168.`)

### Access from Other Devices
Once started, access from any device on your network:
- Admin: `http://YOUR_IP:8081`
- API: `http://YOUR_IP:3000`

### Firewall Setup (If Needed)
Run PowerShell as Administrator:
```powershell
New-NetFirewallRule -DisplayName "Backend API" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
New-NetFirewallRule -DisplayName "Admin Web" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

---

## 🐛 Troubleshooting

### Admin Dashboard Doesn't Start

**Solution 1: Check admin dependencies**
```bash
cd admin
npm install
npm run start:web
```

**Solution 2: Start manually**
Open a second terminal:
```bash
cd admin
npm run start:web
```

### Port Already in Use

**Check what's using the port:**
```bash
netstat -ano | findstr :3000
netstat -ano | findstr :8081
```

**Kill the process:**
```bash
taskkill /PID <process_id> /F
```

### Can't Access from Network

1. Check firewall (see Firewall Setup above)
2. Verify same network
3. Use correct IP (not localhost)
4. Try accessing http://YOUR_IP:8081 from your computer first

---

## 📁 Project Structure

```
teller-system/
├── backend/              # Backend API
│   ├── server.js        # Main server
│   ├── start-with-admin.js  # Auto-start script
│   ├── start-all.bat    # Windows batch file
│   └── package.json     # NPM scripts
│
├── admin/               # Admin Dashboard
│   ├── app/            # React Native screens
│   ├── components/     # UI components
│   └── package.json    # Admin dependencies
│
└── START_SYSTEM.bat    # Root start script
```

---

## 💡 Tips

- **First time?** Run `test-startup.bat` to check everything
- **Development?** Use `npm run dev` in backend for auto-restart
- **Admin only?** Run `npm run start:web` in admin folder
- **Backend only?** Run `npm run start:backend-only` in backend folder

---

## 📚 More Documentation

- **Backend:** See `backend/START_GUIDE.md`
- **Admin:** See `admin/README.md`
- **Network Setup:** See `admin/NETWORK_QUICK_START.md`

---

## ✅ Quick Checklist

- [ ] Node.js installed
- [ ] Backend dependencies installed (`cd backend && npm install`)
- [ ] Admin dependencies installed (`cd admin && npm install`)
- [ ] Firewall configured (if accessing from network)
- [ ] Run `START_SYSTEM.bat` or `cd backend && npm start`
- [ ] Access http://localhost:8081
- [ ] Login with admin/admin123

---

**You're all set!** 🎉

The system will automatically start both backend and admin when you run `npm start` in the backend folder.
