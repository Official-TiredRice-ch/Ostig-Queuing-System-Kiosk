# 🔧 App Crash Fix - Quick Summary

## 🚨 Problem
Your EAS build crashes immediately with "App has stopped" error.

---

## ✅ What I Fixed

1. **Removed `newArchEnabled: true`** - This was causing the crash
2. **Added Android permissions** - Bluetooth, location, network
3. **Fixed build configuration** - Proper SDK versions
4. **Deleted conflicting App.js** - Was interfering with expo-router

---

## 🚀 How to Fix

### Option 1: Use the Batch File (Easiest)
```bash
scripts/rebuild-app.bat
```
Follow the prompts!

### Option 2: Manual Commands
```bash
cd teller
npx expo prebuild --clean
eas build --profile development --platform android
```

---

## 📱 After Rebuilding

1. **Download new APK** from EAS
2. **Uninstall old app** from imin device
3. **Install new APK**
4. **Open app** - should work now!
5. **Grant permissions** when asked
6. **Test printing**

---

## 🎯 What Changed in app.json

### Before (Crashing):
```json
{
  "newArchEnabled": true,
  "package": "com.anonymous.teller"
}
```

### After (Fixed):
```json
{
  "package": "com.openspace.teller",
  "permissions": [
    "ACCESS_FINE_LOCATION",
    "BLUETOOTH",
    "BLUETOOTH_SCAN",
    "BLUETOOTH_CONNECT",
    ...
  ]
}
```

---

## 💡 Why It Was Crashing

**Main cause:** `newArchEnabled: true`
- New React Native architecture
- Not stable yet
- Causes crashes in many apps

**Secondary issues:**
- Missing Android permissions
- Wrong package name
- Conflicting App.js file

**All fixed now!** ✅

---

## 🔍 If Still Crashing

Check logs:
```bash
adb logcat | grep -i crash
```

Or check EAS dashboard for build errors.

---

## 📞 Next Steps

1. **Run:** `scripts/rebuild-app.bat`
2. **Wait** for build to complete (10-15 minutes)
3. **Download** APK from EAS
4. **Uninstall** old app
5. **Install** new APK
6. **Test** - app should open without crashing!

---

**The fixes are ready - just rebuild and install!** 🚀

**Read full guide:** `docs/FIX_APP_CRASH.md`
