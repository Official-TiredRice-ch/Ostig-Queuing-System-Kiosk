# Connection Troubleshooting Guide

## Problem: "Network request failed" Error

When you see this error, it means the teller-caller app cannot connect to the backend server. Here's how to fix it:

## Quick Fix Steps

### 1. Check if Backend Server is Running

First, make sure your backend server is running:

```bash
cd backend
npm start
```

You should see output like:
```
🚀 BACKEND SERVER RUNNING
Server running on port 3000
Local API:    http://localhost:3000
Network API:  http://192.168.1.100:3000
```

**Note the Network API IP address** - you'll need this!

### 2. Find Your Backend Server IP

#### Option A: Use the Fast Auto-Discovery Tool
1. In the teller-caller login screen, tap "Connection Issues?"
2. Tap "Start Fast Discovery"
3. Wait for it to scan 192.168.1.1 to 192.168.1.100 using parallel connections
4. Should find your server in seconds instead of minutes!
5. If found, tap "Use This Server"

#### Option B: Manual Configuration
1. In the teller-caller login screen, tap "Connection Issues?"
2. Enter your backend server IP address (from step 1)
3. Enter port 3000 (default)
4. Tap "Test Connection"

#### Option C: Update Configuration File
Edit `teller-caller/config/api.ts`:
```typescript
const DEFAULT_IP = '192.168.1.100'; // Replace with your actual IP
const DEFAULT_PORT = 3000;
```

### 3. Find Your IP Address

#### On Windows:
```cmd
ipconfig
```
Look for "IPv4 Address" under your network adapter.

#### On Mac/Linux:
```bash
ifconfig
```
Look for "inet" address under your network interface.

#### From Backend Server Output:
When you start the backend, it shows the Network API URL - use that IP!

## Advanced Troubleshooting

### 1. Network Issues

#### Same Network Check:
- Make sure both your computer (backend) and phone/emulator are on the same WiFi network
- Corporate networks might block device-to-device communication

#### Firewall Check:
- Temporarily disable Windows Firewall or Mac firewall
- Add exception for port 3000

#### Router Settings:
- Some routers have "AP Isolation" enabled - disable it
- Check if "Guest Network" is blocking local access

### 2. Common IP Addresses to Try

Try these 192.168.1.x addresses in the troubleshoot screen:
- `192.168.1.100` (most common for backend)
- `192.168.1.1` (router IP)
- `192.168.1.10`
- `192.168.1.50`
- `192.168.1.2`
- `localhost` (if using emulator on same machine)

### 3. Port Issues

If IP is correct but still not working, try these ports:
- `3000` (default)
- `3001`
- `8000`
- `8080`

### 4. Testing Backend Manually

Open a web browser and go to:
```
http://YOUR_IP_ADDRESS:3000/health
```

You should see:
```json
{"status":"OK","timestamp":"2024-..."}
```

If this doesn't work, the backend isn't accessible from your network.

## Using the Built-in Tools

### 1. Connection Troubleshoot Screen
- Tap "Connection Issues?" on login screen
- Use "Auto Discovery" to scan for backend
- Use "Manual Configuration" to set specific IP/port
- View test results for debugging

### 2. Fast Auto-Discovery Features
- **Concurrent scanning**: Tests 10 IPs simultaneously
- **Smart IP ordering**: Tests most likely IPs first
- **Parallel port testing**: Tests all ports for each IP at once
- **Real-time progress**: Shows which IPs are being tested
- **Speed**: Completes in seconds instead of minutes

### 3. Manual Configuration
- Enter specific IP address
- Test different ports
- Quick-select common IPs
- Real-time connection testing

## Step-by-Step Example

Let's say your backend shows:
```
Network API:  http://192.168.1.105:3000
```

### Method 1: Fast Auto-Discovery
1. Open teller-caller app
2. Tap "Connection Issues?"
3. Tap "Start Fast Discovery"
4. Watch as it tests 10 IPs simultaneously
5. Should find `192.168.1.105:3000` in seconds
6. Tap "Use This Server"
7. Try logging in again

### Method 2: Manual Setup
1. Open teller-caller app
2. Tap "Connection Issues?"
3. Enter IP: `192.168.1.105`
4. Enter Port: `3000`
5. Tap "Test Connection"
6. Should show "✅ Connection successful!"
7. Tap "Use This Server"
8. Try logging in again

### Method 3: Code Update
1. Edit `teller-caller/config/api.ts`
2. Change: `const DEFAULT_IP = '192.168.1.105';`
3. Save file
4. Restart teller-caller app
5. Try logging in

## Common Error Messages

### "Network request failed"
- Backend server not running
- Wrong IP address
- Firewall blocking connection
- Different networks

### "Request timeout"
- Backend server slow to respond
- Network congestion
- Server overloaded

### "Connection refused"
- Backend server not running on that port
- Firewall blocking the port
- Wrong port number

## Testing Checklist

✅ Backend server is running  
✅ Both devices on same network  
✅ Correct IP address  
✅ Correct port (3000)  
✅ Firewall allows connection  
✅ Can access http://IP:3000/health in browser  
✅ Auto-discovery finds server  
✅ Manual test succeeds  

## Still Having Issues?

### 1. Check Backend Logs
Look at the backend console for error messages when you try to login.

### 2. Use Network Tools
```bash
# Test if port is open
telnet YOUR_IP 3000

# Or use curl
curl http://YOUR_IP:3000/health
```

### 3. Try Different Network
- Use mobile hotspot
- Try different WiFi network
- Use USB tethering

### 4. Restart Everything
1. Stop backend server (Ctrl+C)
2. Close teller-caller app
3. Start backend server again
4. Open teller-caller app
5. Try connection troubleshoot

## Success Indicators

When everything works, you should see:
- ✅ Auto-discovery finds backend
- ✅ Manual test shows "Connection successful"
- ✅ Login screen works without errors
- ✅ Teller name appears in header after login

The connection troubleshooting tools will help you identify and fix network issues quickly!