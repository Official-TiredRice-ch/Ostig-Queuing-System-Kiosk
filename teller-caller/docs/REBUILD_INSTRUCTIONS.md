# Rebuild Instructions for Teller Caller App

## CRITICAL: You MUST Rebuild!

The previous build was missing a critical Android configuration that blocks HTTP connections. This has now been fixed.

## What Was Fixed

1. **Network Discovery Not Working** - The app couldn't find your backend server
2. **Authentication Bypass** - The app went straight to the main screen instead of login
3. **HTTP Connections Blocked** - Android was blocking all HTTP traffic (MAIN ISSUE!)

## The Main Fix: Cleartext Traffic

Added `"usesCleartextTraffic": true` to app.json. This is REQUIRED for Android apps to connect to local HTTP servers (like your backend).

Without this, Android blocks ALL HTTP connections for security, which is why you got "Connection Failed" even though the server was running.

## Before You Rebuild

### 1. Start Your Backend Server
```bash
cd backend
node server.js
```

Look for this line and WRITE DOWN THE IP:
```
Network API:  http://192.168.1.XXX:3000
```

### 2. Test from Phone Browser
Open Chrome on your phone and go to:
```
http://192.168.1.XXX:3000/health
```
(Replace XXX with your actual IP)

If you see `{"status":"OK"}` - your network is good!
If you get an error - check that both devices are on the same WiFi.

## Rebuild the App

```bash
cd teller-caller
npx eas build --profile preview --platform android
```

This will create version 1.3.0 with the fix.

## After Installing New Build

### First Launch
1. Open the app (should show login screen)
2. Try to login
3. App will auto-discover your backend
4. Should connect successfully!

### If Auto-Discovery Fails
1. Tap "Connection Issues?" on login screen
2. Tap "Manual Setup"
3. Enter your backend IP (from step 1 above)
4. Enter port: 3000
5. Tap "Test Connection"
6. If successful, tap "Save"
7. Try logging in again

## Testing Checklist

After installing the new build:

- [ ] App opens to login screen (not main screen) ✓
- [ ] Can login with teller credentials ✓
- [ ] Backend connection works automatically ✓
- [ ] Can see services and queue data ✓
- [ ] Close app and reopen - should show login again ✓
- [ ] Second login should be faster (using saved URL) ✓

## What's New in Version 1.3.0

- ✅ **Cleartext traffic enabled** (allows HTTP connections)
- ✅ WiFi state permission added
- ✅ Network discovery improved (scans 192.168.1.1-255)
- ✅ Longer timeout (2 seconds instead of 1)
- ✅ Tests more ports (3000, 3001, 8000, 8080, 5000)
- ✅ Better error messages and logging
- ✅ Proper authentication flow

## Troubleshooting

### Still Getting "Connection Failed"?

**Make sure you installed the NEW build (v1.3.0):**
1. Uninstall the old app completely
2. Install the new APK
3. Check version in app (should say 1.3.0)

**Check your network:**
- Both devices on same WiFi? ✓
- Backend server running? ✓
- Can access from phone browser? ✓

**Try manual setup:**
- Use "Connection Issues?" button
- Enter IP manually
- Test connection before saving

### Need More Help?

See detailed troubleshooting guide:
`teller-caller/docs/CONNECTION_TROUBLESHOOTING.md`

## Default Configuration

If auto-discovery doesn't work, the app falls back to:
- IP: 192.168.1.100
- Port: 3000

To change this, edit `teller-caller/config/api.ts` lines 7-8 BEFORE rebuilding.

## Why This Happened

Expo Go (development) allows HTTP connections by default, but production Android builds block them for security. That's why it worked in Expo Go but not in your APK.

The fix is simple but requires a rebuild: add `usesCleartextTraffic: true` to the Android configuration.

## Summary

1. ✅ Fixed cleartext traffic (MAIN FIX)
2. ✅ Improved network discovery
3. ✅ Fixed authentication flow
4. 🔄 Rebuild required (version 1.3.0)
5. 📱 Test on phone after installing new build
