# Network Access Setup - Complete Guide

## Overview
The admin dashboard can be accessed from any device on your local network (phones, tablets, other computers) using your computer's IP address.

## Quick Start

### Step 1: Start the Backend
```bash
cd backend
npm start
```

The backend will display:
- Local API: `http://localhost:3000`
- Network API: `http://YOUR_IP:3000`

### Step 2: Start the Admin Dashboard
```bash
cd admin
npm run start:web
```

Or use the convenient batch file:
```bash
cd admin
start-web-network.bat
```

### Step 3: Access from Any Device
Open a browser on any device connected to the same network:
```
http://YOUR_IP:8081
```

Login with:
- Username: `admin`
- Password: `admin123`

## Available Scripts

### In `admin/package.json`:
- `npm run start:web` - Start web server on all network interfaces
- `npm run start:lan` - Start with LAN access for mobile apps
- `npm run start:network` - Start with tunnel for external access
- `npm start` - Standard Expo start

### Batch Files:
- `start-web-network.bat` - Quick start for web access
- `start-network.bat` - Quick start for mobile app access

### Utility Scripts:
- `node scripts/get-network-ip.js` - Display your network IP
- `scripts/show-network-info.bat` - Show all network information

## Finding Your IP Address

### Method 1: Use the Script
```bash
cd admin
node scripts/get-network-ip.js
```

### Method 2: Windows Command
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (usually starts with `192.168.x.x`)

### Method 3: Backend Display
When you start the backend, it automatically displays your IP address.

## Firewall Configuration

If you can't access the admin dashboard from other devices, you may need to allow it through Windows Firewall:

### Quick Fix (PowerShell as Administrator):
```powershell
New-NetFirewallRule -DisplayName "Expo Admin" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

### Manual Configuration:
1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → Next
5. Select "TCP" and enter port `8081` → Next
6. Select "Allow the connection" → Next
7. Check all profiles → Next
8. Name it "Expo Admin Dashboard" → Finish

## Architecture

```
┌─────────────────┐
│   Backend       │
│   Port 3000     │ ← API Server (Express + SQLite)
└─────────────────┘
        ↑
        │ HTTP Requests
        │
┌─────────────────┐
│   Admin Web     │
│   Port 8081     │ ← React Native Web (Expo)
└─────────────────┘
        ↑
        │ Browser Access
        │
┌─────────────────┐
│  Any Device     │ ← Phone, Tablet, Computer
│  on Network     │
└─────────────────┘
```

## Network Configuration

### Backend (`backend/server.js`)
```javascript
app.listen(PORT, '0.0.0.0', () => {
  // Binds to all network interfaces
  // Accessible from localhost and network IP
});
```

### Admin (`admin/package.json`)
```json
{
  "scripts": {
    "start:web": "expo start --web --host 0.0.0.0"
  }
}
```

The `--host 0.0.0.0` flag makes the server accessible from all network interfaces.

## CORS Configuration

The backend is configured to accept requests from any origin during development:

```javascript
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

## Connecting Admin to Backend

If you need to configure the admin to connect to a specific backend URL, you can create an API config file:

```typescript
// admin/config/api.ts
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.100:3000';
```

Then use it in your API calls:
```typescript
import { API_BASE_URL } from '@/config/api';

fetch(`${API_BASE_URL}/api/queue`)
  .then(res => res.json())
  .then(data => console.log(data));
```

## Troubleshooting

### Can't Access from Other Devices
1. Check firewall settings
2. Verify both devices are on the same network
3. Make sure you're using the correct IP address
4. Try pinging your computer from the other device

### Backend Not Responding
1. Check if backend is running: `http://localhost:3000`
2. Check if port 3000 is available
3. Look for errors in backend console

### Admin Dashboard Not Loading
1. Check if Expo is running: `http://localhost:8081`
2. Check if port 8081 is available
3. Look for errors in terminal

### Wrong IP Address
- Don't use `127.0.0.1` or `localhost` - these only work on the same computer
- Use your actual network IP (starts with `192.168.x.x` or `10.x.x.x`)
- Your IP might change if you reconnect to the network

## Security Notes

⚠️ **Important for Production:**
- The current setup is for development only
- CORS is set to allow all origins (`*`)
- No HTTPS/SSL encryption
- Demo credentials are hardcoded

For production deployment:
1. Configure proper CORS with specific origins
2. Use HTTPS with SSL certificates
3. Implement proper authentication with secure password storage
4. Use environment variables for sensitive configuration
5. Set up proper firewall rules

## Mobile App Access

For the mobile teller app to access the backend:

1. Update the API configuration in the teller app:
   ```javascript
   // teller/config/api.js
   export const API_BASE_URL = 'http://YOUR_IP:3000';
   ```

2. Make sure the mobile device is on the same network

3. Test the connection:
   ```
   http://YOUR_IP:3000/health
   ```

## Related Files

- `admin/package.json` - NPM scripts for network access
- `admin/scripts/get-network-ip.js` - IP address utility
- `admin/start-web-network.bat` - Quick start script
- `backend/server.js` - Backend server configuration
- `backend/utils/network.js` - Network utility functions
- `admin/NETWORK_QUICK_START.md` - Quick reference guide
- `admin/NETWORK_ACCESS_GUIDE.md` - Detailed setup guide

---

**Status: CONFIGURED** ✅

Last Updated: January 28, 2026
