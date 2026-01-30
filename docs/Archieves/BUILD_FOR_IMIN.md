# 🔨 Build Development Build for Imin Printer

## 🚨 The Problem

You're seeing:
```
❌ No built-in printer available
```

**Why?** You're running on **Expo Go**, which doesn't have access to imin's native printer module.

**Solution:** Build a **development build** that includes imin printer support.

---

## ✅ Quick Solution - Build Development Build

### Step 1: Build the App
```bash
cd teller
npx expo run:android
```

This will:
1. Create a custom build with native modules
2. Install it on your imin device
3. Give you access to imin's built-in printer

**Wait time:** 5-10 minutes for first build

### Step 2: Test Printing
1. The app will automatically open on your imin device
2. Press "Verification" or any service button
3. The ticket should print to imin's built-in printer!

---

## 📱 What Will Change

### Before (Expo Go):
```
❌ No built-in printer available
📄 TICKET INFO: [shows in console only]
```

### After (Development Build):
```
✅ Built-in printer detected: [methods]
🔧 Trying printText...
✅ Printed using printText
✅ TICKET PRINTED SUCCESSFULLY!
[Physical ticket prints from imin printer]
```

---

## 🎯 Alternative: Use EAS Build (Cloud Build)

If local build doesn't work, use Expo's cloud build service:

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

### Step 2: Login to Expo
```bash
eas login
```

### Step 3: Build for Android
```bash
cd teller
eas build --profile development --platform android
```

### Step 4: Download and Install
1. EAS will build your app in the cloud
2. You'll get a download link
3. Download the APK to your imin device
4. Install it
5. Test printing!

---

## 🔧 Troubleshooting

### Build fails?
**Try:**
```bash
cd teller
npx expo prebuild --clean
npx expo run:android
```

### Still no printer?
After installing the development build, check console:
- Should see: `✅ Built-in printer detected`
- Should see: `🔍 Available methods: [...]`

If still showing "No built-in printer", the imin device might not expose the printer module.

---

## 💡 Why This is Needed

**Expo Go limitations:**
- Expo Go is a generic app
- Can't access device-specific features like imin printer
- Only has common React Native modules

**Development Build:**
- Custom build for your app
- Includes all native modules
- Full access to imin printer
- Can use device-specific features

---

## 🚀 Quick Start

**Easiest way:**
```bash
cd teller
npx expo run:android
```

Wait for build to complete, then test printing!

---

## 📞 After Building

Once the development build is installed:

1. **Open the app** (not Expo Go, the new custom app)
2. **Press a service button**
3. **Check console** - should see printer detected
4. **Physical ticket should print!**

Tell me:
- Did the build succeed?
- What console messages do you see now?
- Did the ticket print physically?

---

## 🎉 Summary

**Current:** Expo Go → No printer access → Console only
**Solution:** Development Build → Full printer access → Physical printing!

Build it now with:
```bash
cd teller
npx expo run:android
```

🖨️ Your imin printer will work after this!