# Connection Troubleshooting Guide

## The Problem: "Connection Failed - Unable to connect to backend server"

This happens in production builds (APK) because Android blocks HTTP connections by default for security.

## Solution Applied

### 1. Enable Cleartext Traffic (CRITICAL FIX)
Added `"usesCleartextTraffic": true` to `app.json` - this allows the app to make HTTP connections to local servers.

### 2. Added WiFi Permission
Added `android.permission.ACCESS_WIFI_STATE` permission for better network detection.

### 3. Improved Network Discovery
- Increased timeout from 1s to 2s for more reliable connections
- Scanning full 192.168.1.1-255 range (not just 1-100)
- Testing more ports: 3000, 3001, 8000, 8080, 5000
- Better error logging to help diagnose issues

## Rebuild Required!

You MUST rebuild the app for these changes to take effect:

```bash
cd teller-caller
npx eas build --profile preview --platform android
```

## Before You Rebuild - Checklist

### 1. Verify Backend is Running
```bash
cd backend
node server.js
```

You should see:
```
🚀 BACKEND SERVER RUNNING
Server running on port 3000
Network API:  http://192.168.1.XXX:3000
```

**Write down the IP address shown!** (e.g., 192.168.1.100)

### 2. Verify Both Devices on Same Network
- Your phone and computer must be on the SAME WiFi network
- Not on mobile data
- Not on different WiFi networks (e.g., 2.4GHz vs 5GHz)

### 3. Test Backend from Phone Browser
Before installing the app, test if your phone can reach the backend:

1. Open Chrome/Safari on your phone
2. Go to: `http://192.168.1.XXX:3000/health` (use the IP from step 1)
3. You should see: `{"status":"OK","timestamp":"..."}`

If this doesn't work, the problem is network configuration, not the app!

## After Rebuilding

### Install and Test
1. Install the new APK (version 1.3.0)
2. Open the app
3. Try to login
4. If it still fails, tap "Connection Issues?"

### Manual Connection Setup
If auto-discovery still fails:

1. Tap "Connection Issues?" on login screen
2. Tap "Manual Setup"
3. Enter your backend IP: `192.168.1.XXX`
4. Enter port: `3000`
5. Tap "Test Connection"
6. If successful, tap "Save"
7. Go back and try logging in again

## Common Issues

### Issue: "Connection Failed" even after rebuild

**Cause**: Phone and computer on different networks

**Solution**:
- Check WiFi settings on both devices
- Make sure both show the same network name
- Try forgetting and reconnecting to WiFi on phone

### Issue: Browser can reach backend but app cannot

**Cause**: Old APK still installed (doesn't have cleartext traffic enabled)

**Solution**:
1. Uninstall the old app completely
2. Install the new APK (version 1.3.0)
3. Try again

### Issue: "No server found" after scanning

**Cause**: Backend might be on different IP range (not 192.168.1.x)

**Solution**:
1. Check your backend IP from `node server.js` output
2. If it's 192.168.0.x or 10.0.0.x, you need to update the app
3. Edit `teller-caller/utils/networkDiscovery.ts` line 5:
   ```typescript
   const TARGET_IP_RANGE = '192.168.0.'; // or whatever your range is
   ```
4. Rebuild the app

### Issue: Firewall blocking connections

**Cause**: Windows Firewall or antivirus blocking Node.js

**Solution**:
1. Open Windows Defender Firewall
2. Click "Allow an app through firewall"
3. Find Node.js and check both Private and Public
4. Restart backend server

## Network Configuration Check

Run this on your computer to see your IP:

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your WiFi adapter

**Mac/Linux:**
```bash
ifconfig
```
Look for "inet" under your WiFi interface

The IP should match what the backend server shows!

## Still Not Working?

### Debug Mode
1. Connect phone to computer via USB
2. Enable USB debugging on phone
3. Run: `adb logcat | grep -i "network\|connection\|discovery"`
4. Try logging in
5. Share the logs for more help

### Alternative: Use Expo Go for Testing
If you just need to test functionality:
```bash
cd teller-caller
npx expo start
```
Then scan QR code with Expo Go app. This bypasses the cleartext traffic issue.

## What Changed in Version 1.3.0

- ✅ Added `usesCleartextTraffic: true` (CRITICAL)
- ✅ Added WiFi state permission
- ✅ Increased network timeout to 2 seconds
- ✅ Scanning full 192.168.1.1-255 range
- ✅ Testing 5 common ports instead of 4
- ✅ Better error logging
- ✅ Improved connection persistence

## Quick Reference

| What | Value |
|------|-------|
| Default Backend IP | 192.168.1.100 |
| Default Port | 3000 |
| Health Check URL | http://IP:PORT/health |
| Discovery URL | http://IP:PORT/api/discovery |
| App Version | 1.3.0 |
| Cleartext Traffic | Enabled |

## Need More Help?

Check these files:
- `teller-caller/config/api.ts` - API configuration
- `teller-caller/utils/networkDiscovery.ts` - Network scanning logic
- `backend/server.js` - Backend server configuration
