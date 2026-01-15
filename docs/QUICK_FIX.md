# ⚡ Quick Fix for Build Error

## 🚨 The Problem

You're getting this error:
```
Unable to resolve module ../../App from node_modules\expo\AppEntry.js
```

## ✅ The Solution

**You're building from the wrong directory!**

---

## 🎯 Quick Fix (Copy & Paste)

```bash
cd teller
eas build --profile development --platform android
```

**That's it!** Just make sure you're in the `teller` folder before building.

---

## 📁 Where Are You?

Check your current directory:
```bash
pwd
```

**Should show:**
```
.../OpenSpaceTechnologiesInc/teller
```

**If it shows:**
```
.../OpenSpaceTechnologiesInc
```

**Then do:**
```bash
cd teller
```

---

## 🚀 Complete Commands

```bash
# 1. Go to teller folder
cd C:\Users\kayelee\Desktop\OpenSpaceTechnologiesInc\teller

# 2. Build
eas build --profile development --platform android
```

---

## 💡 Why This Happens

- Root directory = Not an Expo project
- Teller directory = Your Expo project
- EAS must run from teller directory!

---

## ✅ Checklist

Before running `eas build`:

1. [ ] Open terminal/command prompt
2. [ ] Navigate to teller folder: `cd teller`
3. [ ] Verify you're in teller: `dir app.json` (should exist)
4. [ ] Run: `eas build --profile development --platform android`

---

## 🔧 Or Use the Script

From root directory:
```bash
scripts\rebuild-app.bat
```

This automatically goes to teller folder and builds!

---

**TL;DR: Run `cd teller` first, then build!** 🎯
