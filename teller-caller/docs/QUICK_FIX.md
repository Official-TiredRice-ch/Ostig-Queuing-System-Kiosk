# 🚨 QUICK FIX: Connection Failed Error

## The Problem
Your app says "Connection Failed - Unable to connect to backend server"

## The Cause
Android blocks HTTP connections by default. Your old build didn't have permission to connect to your local backend server.

## The Fix (3 Steps)

### Step 1: Rebuild the App ⚙️
```bash
cd teller-caller
npx eas build --profile preview --platform android
```

Wait for build to complete (5-10 minutes)

### Step 2: Install New Build 📱
1. Download the new APK
2. Uninstall old app completely
3. Install new APK (version 1.3.0)

### Step 3: Test Connection ✅
1. Make sure backend is running:
   ```bash
   cd backend
   node server.js
   ```

2. Open the app
3. Try to login
4. Should connect automatically!

## If It Still Doesn't Work

### Quick Test
Open Chrome on your phone and go to:
```
http://192.168.1.100:3000/health
```

- ✅ See `{"status":"OK"}`? Network is good, try manual setup in app
- ❌ Get error? Both devices must be on same WiFi

### Manual Setup in App
1. Tap "Connection Issues?" on login screen
2. Tap "Manual Setup"
3. Enter IP: `192.168.1.100` (or your backend IP)
4. Enter Port: `3000`
5. Tap "Test Connection"
6. If green checkmark, tap "Save"
7. Go back and login

## What Changed?

Added this to `app.json`:
```json
"usesCleartextTraffic": true
```

This single line allows Android to make HTTP connections to your local server.

## Why Did It Work in Expo Go?

Expo Go has this enabled by default. Production builds don't, so you have to add it manually.

## Need More Help?

See full guide: `teller-caller/docs/CONNECTION_TROUBLESHOOTING.md`

---

**TL;DR**: Rebuild app with `npx eas build --profile preview --platform android`, install new APK, profit! 🎉
