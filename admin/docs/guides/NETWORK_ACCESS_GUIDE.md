# Admin Dashboard Network Access Guide

## Overview

This guide explains how to make your admin dashboard accessible over your local network, so other devices (phones, tablets, other computers) can access it.

## Quick Start

### Option 1: Using Batch Script (Easiest)

**For Web Access:**
```bash
cd admin
start-web-network.bat
```

**For Mobile/Native Access:**
```bash
cd admin
start-network.bat
```

### Option 2: Using NPM Commands

**For Web Access:**
```bash
cd admin
npm run start:web
```

**For LAN Access (Mobile/Native):**
```bash
cd admin
npm run start:lan
```

**For Tunnel Access (Internet):**
```bash
cd admin
npm run start:tunnel
```

## Access Methods

### 1. Web Access (Recommended for Desktop/Laptop)

**Start Command:**
```bash
cd admin
npm run start:web
```

**Access URLs:**
- Local: `http://localhost:8081`
- Network: `http://YOUR_IP:8081`

**Example:**
If your IP is `192.168.1.100`:
- From same computer: `http://localhost:8081`
- From other devices: `http://192.168.1.100:8081`

### 2. LAN Access (For Mobile Devices)

**Start Command:**
```bash
cd admin
npm run start:lan
```

**How to Access:**
1. Start the command above
2. Scan the QR code with Expo Go app on your phone
3. Or manually enter the URL shown in terminal

### 3. Tunnel Access (For Internet Access)

**Start Command:**
```bash
cd admin
npm run start:tunnel
```

**How to Access:**
1. Start the command above
2. Wait for tunnel URL to be generated
3. Share the tunnel URL with anyone (works over internet)

## Finding Your Network IP Address

### Windows:
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (usually starts with 192.168.x.x or 10.0.x.x)

### Using the Script:
```bash
cd admin
node scripts/get-network-ip.js
```

## Firewall Configuration

### Windows Firewall

If other devices can't access the admin dashboard, you may need to allow it through the firewall:

1. **Open Windows Defender Firewall**
   - Press `Win + R`
   - Type `firewall.cpl`
   - Press Enter

2. **Click "Allow an app or feature through Windows Defender Firewall"**

3. **Click "Change settings"**

4. **Click "Allow another app..."**

5. **Browse and select:**
   - `C:\Program Files\nodejs\node.exe`

6. **Make sure both "Private" and "Public" are checked**

7. **Click "OK"**

### Quick Firewall Rule (PowerShell - Run as Administrator)

```powershell
New-NetFirewallRule -DisplayName "Expo Admin Dashboard" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

## Network Setup

### Same Network Requirement

All devices must be on the same network:
- ✅ Same WiFi network
- ✅ Same router
- ❌ Different WiFi networks won't work
- ❌ Mobile data won't work (unless using tunnel)

### Router Configuration (Optional)

For more permanent access, you can set up port forwarding:

1. **Find your router's IP** (usually `192.168.1.1` or `192.168.0.1`)
2. **Login to router admin panel**
3. **Find "Port Forwarding" or "Virtual Server" settings**
4. **Add new rule:**
   - External Port: `8081`
   - Internal Port: `8081`
   - Internal IP: Your computer's IP
   - Protocol: TCP

## Connecting Admin to Backend

If your backend is also running on the network, you'll need to configure the admin app to use the network IP:

### Create API Config File

Create `admin/config/api.js`:

```javascript
import { Platform } from 'react-native';

// Get your computer's IP address
const LOCAL_IP = '192.168.1.100'; // Replace with your actual IP

export const API_BASE_URL = Platform.select({
  web: `http://${LOCAL_IP}:3000`,
  default: `http://${LOCAL_IP}:3000`,
});

export const API_ENDPOINTS = {
  queue: `${API_BASE_URL}/api/queue`,
  stats: `${API_BASE_URL}/api/queue/stats`,
  discovery: `${API_BASE_URL}/api/discovery`,
};
```

### Use in Your Code

```javascript
import { API_ENDPOINTS } from '@/config/api';

// Fetch data from backend
const response = await fetch(API_ENDPOINTS.queue);
const data = await response.json();
```

## Testing Network Access

### Step 1: Start Backend
```bash
cd backend
npm start
```

Note the Network API URL (e.g., `http://192.168.1.100:3000`)

### Step 2: Start Admin Dashboard
```bash
cd admin
npm run start:web
```

Note the Network URL (e.g., `http://192.168.1.100:8081`)

### Step 3: Test from Another Device

On another device on the same network:
1. Open browser
2. Go to `http://YOUR_IP:8081`
3. You should see the admin dashboard!

## Troubleshooting

### Issue 1: Can't Access from Other Devices

**Solution:**
1. Check firewall settings
2. Verify both devices are on same network
3. Try disabling firewall temporarily to test
4. Make sure you're using the correct IP address

### Issue 2: Connection Refused

**Solution:**
1. Make sure admin is running
2. Check if port 8081 is already in use
3. Try a different port:
   ```bash
   expo start --web --host 0.0.0.0 --port 8082
   ```

### Issue 3: Slow Loading

**Solution:**
1. Use LAN mode instead of tunnel
2. Check network speed
3. Make sure no VPN is active

### Issue 4: Can't Find IP Address

**Solution:**
Run the helper script:
```bash
cd admin
node scripts/get-network-ip.js
```

## Security Considerations

### Development Mode

The current setup is for **development only**. For production:

1. **Add Authentication** (already implemented!)
2. **Use HTTPS** instead of HTTP
3. **Set up proper CORS** on backend
4. **Use environment variables** for sensitive data
5. **Don't expose to public internet** without security

### Network Security

- Only share access with trusted devices
- Use strong passwords for admin accounts
- Keep your network secure with WPA2/WPA3
- Don't use on public WiFi without VPN

## Production Deployment

For production, consider:

1. **Deploy to a server** (AWS, Azure, DigitalOcean)
2. **Use a domain name** instead of IP
3. **Set up SSL/TLS** for HTTPS
4. **Use a reverse proxy** (nginx, Apache)
5. **Implement rate limiting**
6. **Set up monitoring and logging**

## Quick Reference

### Start Commands

| Command | Purpose | Access |
|---------|---------|--------|
| `npm start` | Local development | localhost only |
| `npm run start:web` | Web with network | Network IP |
| `npm run start:lan` | Mobile/Native LAN | QR code/URL |
| `npm run start:tunnel` | Internet access | Tunnel URL |

### Default Ports

- Admin Dashboard: `8081`
- Backend API: `3000`
- Expo Dev Server: `8081`

### Common IPs

- Localhost: `127.0.0.1` or `localhost`
- Private Network: `192.168.x.x` or `10.0.x.x`
- Router: Usually `192.168.1.1` or `192.168.0.1`

## Need Help?

1. Check firewall settings
2. Verify network connectivity
3. Check the console for error messages
4. Try the troubleshooting steps above

---

**You're all set! Start the admin dashboard with network access and share it with your team!** 🚀
