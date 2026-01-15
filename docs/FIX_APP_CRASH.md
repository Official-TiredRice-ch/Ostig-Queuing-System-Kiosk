# 🔧 Fix App Crash After EAS Build

## 🚨 Problem

App crashes immediately after opening, showing "App has stopped" error.

---

## ✅ What I Fixed

### 1. Removed `newArchEnabled: true`
This was causing crashes in the build.

### 2. Added Android Permissions
Added all required permissions for Bluetooth and network:
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- BLUETOOTH
- BLUETOOTH_ADMIN
- BLUETOOTH_SCAN
- BLUETOOTH_CONNECT
- INTERNET
- ACCESS_NETWORK_STATE

### 3. Added Build Properties
Configured proper Android SDK versions.

### 4. Removed Conflicting App.js
Deleted root App.js that was conflicting with expo-router.

---

## 🚀 Rebuild the App

### Step 1: Clean Build
```bash
cd teller
npx expo prebuild --clean
```

### Step 2: Build with EAS
```bash
eas build --profile development --platform android
```

Or for production:
```bash
eas build --profile production --platform android
```

### Step 3: Install New Build
1. Download the new APK
2. Uninstall old app first
3. Install new APK
4. Open app - should work now!

---

## 🔍 Check Logs

If still crashing, check logs:

### Using ADB (Android Debug Bridge)
```bash
adb logcat | grep -i "crash\|error\|exception"
```

### Using EAS
```bash
eas build:view
```

---

## 💡 Common Crash Causes

### 1. New Architecture
**Problem:** `newArchEnabled: true` causes crashes
**Fix:** Removed from app.json ✅

### 2. Missing Permissions
**Problem:** App needs Bluetooth permissions
**Fix:** Added to app.json ✅

### 3. Wrong Entry Point
**Problem:** Conflicting App.js file
**Fix:** Deleted root App.js ✅

### 4. SDK Version Mismatch
**Problem:** Wrong Android SDK version
**Fix:** Set to SDK 34 ✅

---

## 🎯 Quick Fix Command

Run this to rebuild:

```bash
cd teller
npx expo prebuild --clean
eas build --profile development --platform android
```

---

## 📱 After Rebuilding

1. **Uninstall old app** from imin device
2. **Install new APK**
3. **Open app**
4. **Grant permissions** when prompted
5. **Test printing!**

---

## ✅ Expected Result

App should:
- ✅ Open without crashing
- ✅ Show home screen
- ✅ Detect imin printer
- ✅ Print tickets successfully

---

## 🆘 Still Crashing?

### Get Crash Logs

**Method 1: ADB**
```bash
adb logcat > crash.log
```

**Method 2: EAS Dashboard**
- Go to expo.dev
- Check build logs
- Look for error messages

### Common Errors

**"Cannot find module"**
- Missing dependency
- Run: `npm install` in teller folder

**"Permission denied"**
- Missing Android permissions
- Check app.json permissions array

**"Native module not found"**
- Need to rebuild
- Run: `npx expo prebuild --clean`

---

## 🔧 Debug Mode

Build in debug mode to see errors:

```bash
cd teller
eas build --profile development --platform android
```

This includes debugging tools and better error messages.

---

## 📞 Next Steps

1. **Rebuild app** with fixed configuration
2. **Uninstall old app**
3. **Install new build**
4. **Test and report back**

Tell me:
- Does app open now?
- Any error messages?
- What do you see in logs?

---

**The fixes are applied - rebuild and it should work!** 🚀
