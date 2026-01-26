# 🎫 Teller Queue Management System

A modern queue management system for banks and service centers, built with React Native (Expo) and Node.js.

---

## 📋 Overview

This system helps manage customer queues efficiently with:
- **Mobile Teller App** - Issue queue tickets with thermal printer support
- **Backend Server** - Manage queue data and ticket numbers
- **Priority & Regular Queues** - Separate queues for different customer types
- **Real-time Updates** - Automatic ticket number synchronization

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Android device or emulator (for mobile app)
- Thermal printer (optional, for ticket printing)

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd OpenSpaceTechnologiesInc
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install teller app dependencies**
```bash
cd ../teller
npm install
```

4. **Start the backend server**
```bash
cd ../backend
npm start
```

5. **Start the teller app**
```bash
cd ../teller
npx expo start
```

---

## 📁 Project Structure

```
OpenSpaceTechnologiesInc/
├── backend/              # Node.js backend server
│   ├── routes/          # API routes
│   ├── database/        # SQLite database
│   ├── utils/           # Utility functions
│   └── server.js        # Main server file
│
├── teller/             # React Native mobile app
│   ├── app/            # App screens (Expo Router)
│   ├── components/     # Reusable components
│   ├── services/       # API & printer services
│   └── utils/          # Utility functions
│
├── docs/               # Documentation
├── scripts/            # Utility scripts
└── test-scripts/       # Test & debug scripts
```

---

## 📚 Documentation

All documentation is in the `docs/` folder:

- **[BUILD_INSTRUCTIONS.md](docs/BUILD_INSTRUCTIONS.md)** - How to build the app
- **[PRINTING_SETUP.md](docs/PRINTING_SETUP.md)** - Printer setup guide
- **[PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** - Detailed project structure
- **[docs/README.md](docs/README.md)** - Complete documentation index

---

## 🖨️ Printer Support

The system supports Bluetooth thermal printers:
- POS58D9168 (tested)
- imin devices (with native printing)
- Most ESC/POS compatible thermal printers

See [PRINTING_SETUP.md](docs/PRINTING_SETUP.md) for setup instructions.

---

## 🔧 Configuration

### Backend Configuration
Edit `backend/.env`:
```env
PORT=3000
DB_PATH=./database/queue.db
```

### Teller App Configuration
Edit `teller/config/api.js` for server connection settings.

---

## 🧪 Testing

Run tests from the `test-scripts/` folder:
```bash
node test-scripts/test-api.js
node test-scripts/test-printer.js
```

---

## 📦 Building for Production

### Build Android APK
```bash
cd teller
eas build --profile production --platform android
```

See [BUILD_INSTRUCTIONS.md](docs/BUILD_INSTRUCTIONS.md) for detailed build instructions.

---

## 🛠️ Tech Stack

### Backend
- Node.js
- Express.js
- SQLite3
- CORS

### Mobile App
- React Native (Expo)
- Expo Router
- react-native-ble-plx (Bluetooth)
- Axios

---

## 📝 Features

### Teller App
- ✅ Issue queue tickets (Regular & Priority)
- ✅ Print tickets via Bluetooth thermal printer
- ✅ Real-time ticket number tracking
- ✅ Auto-timeout and return to home
- ✅ Printer status monitoring
- ✅ Multiple service types (Teller, Loans, Verification, etc.)

### Backend
- ✅ RESTful API
- ✅ SQLite database
- ✅ Automatic ticket numbering
- ✅ Daily statistics
- ✅ Queue management

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is proprietary software owned by Open Space Technologies Inc.

---

## 📞 Support

For issues or questions:
1. Check the [documentation](docs/README.md)
2. Review [CHANGELOG.md](CHANGELOG.md) for recent changes
3. Open an issue on GitHub

---

## 🎉 Changelog

See [CHANGELOG.md](CHANGELOG.md) for recent updates and fixes.

---

**Built with ❤️ by Open Space Technologies Inc.**
