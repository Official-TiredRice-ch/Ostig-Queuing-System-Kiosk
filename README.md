# 🎫 Teller Queue Management System

A complete queue management system with React Native mobile app and Express.js backend.

---

## 📁 Clean Project Structure

```
OpenSpaceTechnologiesInc/
├── 📱 teller/              # React Native mobile app (Expo)
├── 🖥️  backend/            # Express.js API server
├── 📚 docs/                # All documentation and guides
├── 🔧 scripts/             # Setup and utility scripts
├── 🧪 test-scripts/        # Testing and debugging scripts
└── 📄 README.md            # This file (only file in root!)
```

**Root directory has only 1 markdown file - this README!** ✨

---

## 🚀 Quick Start

### 1. Start Backend Server
```bash
cd backend
npm install
npm start
```
Backend runs on: `http://localhost:3000`

### 2. Start Mobile App (Development)

**For Testing (Expo Go):**
```bash
cd teller
npm install
npx expo start
```

**For Imin Printer (Build Required):**
```bash
cd teller
eas build --profile development --platform android
```

**Important:** Always run EAS commands from the `teller/` directory!

---

## 📚 Documentation

All guides are organized in the `docs/` folder:

- **[docs/README.md](docs/README.md)** - Documentation index
- **[docs/BUILD_INSTRUCTIONS.md](docs/BUILD_INSTRUCTIONS.md)** - How to build correctly
- **[docs/QUICK_FIX.md](docs/QUICK_FIX.md)** - Quick solutions
- **[docs/FIX_APP_CRASH.md](docs/FIX_APP_CRASH.md)** - Fix app crashes
- **[docs/IMIN_PRINTER_GUIDE.md](docs/IMIN_PRINTER_GUIDE.md)** - Imin printer setup
- And more...

**Start here:** [docs/README.md](docs/README.md)

---

## 🔧 Utility Scripts

All scripts are in the `scripts/` folder:

- **start-teller-app.bat** - Start complete system
- **start-teller-backend.bat** - Start backend only
- **rebuild-app.bat** - Rebuild app with fixes
- **clear-queue-data.bat** - Clear queue database
- And more...

**See all scripts:** [scripts/README.md](scripts/README.md)

---

## 🧪 Testing Scripts

All test scripts are in the `test-scripts/` folder:

- **test-api.js** - Test API endpoints
- **test-printer.js** - Test printer connection
- **diagnose-printer.js** - Diagnose printer issues
- And more...

**See all tests:** [test-scripts/README.md](test-scripts/README.md)

---

## 🖨️ Printing Setup

### For Imin Devices

1. Navigate to teller folder:
   ```bash
   cd teller
   ```

2. Build development build:
   ```bash
   eas build --profile development --platform android
   ```

3. Install APK on imin device

4. Test printing!

**Full guide:** [docs/BUILD_INSTRUCTIONS.md](docs/BUILD_INSTRUCTIONS.md)

---

## 🎯 Common Tasks

### Start Development
```bash
scripts/start-teller-app.bat
```

### Build for Imin
```bash
cd teller
eas build --profile development --platform android
```

### Clear Queue
```bash
scripts/clear-queue-data.bat
```

### Test Printer
```bash
node test-scripts/test-printer.js
```

---

## 📖 Project Organization

### Root Directory (Super Clean!)
- Only README.md and essential config files
- Everything else organized in folders

### Documentation (docs/)
- All guides and documentation
- Indexed in docs/README.md

### Scripts (scripts/)
- Batch files and utility scripts
- Indexed in scripts/README.md

### Tests (test-scripts/)
- All testing and debugging scripts
- Indexed in test-scripts/README.md

---

## 🆘 Need Help?

1. **Check documentation:** [docs/README.md](docs/README.md)
2. **Quick fixes:** [docs/QUICK_FIX.md](docs/QUICK_FIX.md)
3. **Build issues:** [docs/BUILD_INSTRUCTIONS.md](docs/BUILD_INSTRUCTIONS.md)
4. **Printer issues:** [docs/IMIN_PRINTER_GUIDE.md](docs/IMIN_PRINTER_GUIDE.md)

---

## 🎉 Quick Commands

**Start everything:**
```bash
scripts/start-teller-app.bat
```

**Build for imin:**
```bash
cd teller
eas build --profile development --platform android
```

**Clear queue:**
```bash
scripts/clear-queue-data.bat
```

---

**Made with ❤️ by Open Space Technologies Inc.**

**Project is clean and organized!** ✨
