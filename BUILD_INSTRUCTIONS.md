# 🔨 Correct Build Instructions

## 🚨 Important: Build from Teller Directory!

The error happens because you're building from the **root directory** instead of the **teller directory**.

---

## ✅ Correct Way to Build

### Step 1: Navigate to Teller Folder
```bash
cd teller
```

### Step 2: Build with EAS
```bash
eas build --profile development --platform android
```

**Always run EAS commands from inside the `teller/` folder!**

---

## ❌ Wrong Way (Causes Error)

```bash
# DON'T do this from root directory:
cd OpenSpaceTechnologiesInc
eas build --profile development --platform android
```

This looks for App.js in the root, which doesn't exist!

---

## 🎯 Complete Build Process

### From Root Directory:
```bash
cd teller
eas login
eas build:configure
eas build --profile development --platform android
```

### Or Use This Script:
```bash
cd teller
npx expo prebuild --clean
eas build --profile development --platform android
```

---

## 📁 Directory Structure

```
OpenSpaceTechnologiesInc/          ← Root (DON'T build here)
├── teller/                         ← Build from HERE!
│   ├── app/
│   ├── app.json
│   ├── eas.json                    ← EAS config
│   └── package.json
├── backend/
└── ...
```

---

## 🔧 Fix Current Error

The error says:
```
Unable to resolve module ../../App from node_modules\expo\AppEntry.js
```

This means it's looking in the wrong place!

**Solution:**
1. Make sure you're in `teller/` directory
2. Run build from there

```bash
cd C:\Users\kayelee\Desktop\OpenSpaceTechnologiesInc\teller
eas build --profile development --platform android
```

---

## 💡 Why This Happens

**Root directory has:**
- package.json (for backend scripts)
- No App.js file
- Not an Expo project

**Teller directory has:**
- app.json (Expo config)
- eas.json (EAS config)
- package.json (with expo-router)
- app/ folder (your app code)

**EAS must run from teller/ directory!**

---

## 🚀 Quick Fix

```bash
# 1. Go to teller folder
cd teller

# 2. Make sure eas.json is here
dir eas.json

# 3. Build
eas build --profile development --platform android
```

---

## ✅ Checklist Before Building

- [ ] You're in `teller/` directory
- [ ] `eas.json` exists in current directory
- [ ] `app.json` exists in current directory
- [ ] Run `eas build` from here

---

## 📞 If Still Having Issues

Check your current directory:
```bash
pwd
# Should show: .../OpenSpaceTechnologiesInc/teller
```

If not in teller folder:
```bash
cd teller
```

Then build:
```bash
eas build --profile development --platform android
```

---

**Always build from the `teller/` directory, not the root!** 🎯
