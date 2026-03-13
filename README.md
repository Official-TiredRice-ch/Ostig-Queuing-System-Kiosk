# 🎫 Complete Queue Management System

A comprehensive, multi-platform queue management system for banks and service centers with real-time announcements, admin dashboard, and TV display support.

---

## 🌟 System Overview

This complete queue management ecosystem includes:

- **🏦 Admin Dashboard** - Manage tellers, services, and system settings
- **📱 Teller Caller App** - Call customers and manage serving queue
- **🎫 Customer Teller App** - Issue queue tickets with thermal printer
- **📺 TV Queue Display** - Real-time display with TTS announcements
- **🖥️ Backend Server** - Centralized API and database management

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ installed
- Android device/emulator or web browser
- Network connectivity between all devices
- Optional: Bluetooth thermal printer, Android TV

### 🔧 Installation & Setup

1. **Clone the repository**
```bash
git clone <https://github.com/Official-TiredRice-ch/Ostig-Queuing-System-Kiosk.git>
cd OpenSpaceTechnologiesInc
```

2. **Backend Setup**
```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3000
```

3. **Admin Dashboard**
```bash
cd admin
npm install
npx expo start --web
# Access at http://localhost:8081
```

4. **Teller Caller App**
```bash
cd teller-caller
npm install
npx expo start
# Scan QR code or run on emulator
```

5. **TV Queue Display**
```bash
cd tvQueueDisplay
npm install
npx expo start --web
# Open on Android TV browser or web
```

6. **Customer Teller App**
```bash
cd teller
npm install
npx expo start
# For ticket printing stations
```

---

## 📁 Complete Project Structure

```
OpenSpaceTechnologiesInc/
├── �️ backend/                    # Node.js API Server
│   ├── routes/                   # API endpoints
│   ├── migrations/schema/        # Database schemas
│   ├── utils/                    # Server utilities
│   └── server.js                # Main server
│
├── 🏦 admin/                      # Admin Dashboard (Web)
│   ├── app/(tabs)/              # Admin screens
│   ├── components/              # UI components
│   ├── contexts/                # Auth & state management
│   └── config/                  # API configuration
│
├── 📱 teller-caller/              # Teller Caller App (Mobile/Web)
│   ├── app/(tabs)/              # Main app screens
│   ├── components/              # Reusable components
│   ├── services/                # API services
│   ├── contexts/                # Authentication
│   └── utils/                   # Network discovery
│
├── 📺 tvQueueDisplay/             # TV Display (Android TV/Web)
│   ├── components/              # Dashboard components
│   ├── services/                # Queue & audio services
│   ├── docs/                    # TV setup guides
│   └── utils/                   # Network utilities
│
├── 🎫 teller/                     # Customer Teller App (Mobile)
│   ├── app/                     # Ticket issuing screens
│   ├── components/              # UI components
│   └── services/                # Printer services
│
├── 🧪 test-scripts/               # Testing utilities
├── 📚 docs/                       # Documentation
└── 🔧 .kiro/                      # Development specs
```

---

## 🎯 Core Features

### 🏦 Admin Dashboard
- ✅ **Teller Management** - Create, edit, delete teller accounts
- ✅ **Service Management** - Configure available services
- ✅ **Real-time Dashboard** - Live statistics and monitoring
- ✅ **Settings Management** - System configuration
- ✅ **Responsive Design** - Works on desktop, tablet, mobile

### � Teller Caller App
- ✅ **Auto Call System** - Automatically call next customer
- ✅ **Manual Call Options** - Call regular/priority customers
- ✅ **Service Management** - Handle multiple service types
- ✅ **Timer & Tracking** - Track serving time and call counts
- ✅ **Hold & Forward** - Pause service or forward to another teller
- ✅ **History Tracking** - Complete service history
- ✅ **Authentication** - Secure teller login system

### 📺 TV Queue Display
- ✅ **Real-time Display** - Live queue updates
- ✅ **TTS Announcements** - Text-to-speech ticket calling
- ✅ **Responsive Design** - Works on Android TV, web browsers
- ✅ **Advertisement Rotation** - Customizable promotional content
- ✅ **Multi-device Support** - Optimized for all screen sizes
- ✅ **Audio Announcements** - "Ticket T-1 please proceed to John"

### 🎫 Customer Teller App
- ✅ **Ticket Printing** - Bluetooth thermal printer support
- ✅ **Priority & Regular** - Different queue types
- ✅ **Multiple Services** - Teller, Loans, Verification, etc.
- ✅ **Real-time Sync** - Automatic ticket numbering
- ✅ **Printer Management** - Connection status & monitoring

### 🖥️ Backend Server
- ✅ **RESTful API** - Complete CRUD operations
- ✅ **SQLite Database** - Reliable data storage
- ✅ **Real-time Updates** - Live data synchronization
- ✅ **Queue Management** - Advanced queue algorithms
- ✅ **Audit Logging** - Complete activity tracking
- ✅ **CORS Support** - Cross-origin resource sharing

---

## 🔧 Configuration Guide

### 🌐 Network Setup
All apps use automatic network discovery. Manual configuration available in:
- `admin/config/api.ts`
- `teller-caller/config/api.ts`
- `tvQueueDisplay/config/api.ts`
- `teller/config/api.js`

### 🖨️ Printer Configuration
Supports Bluetooth thermal printers:
- POS58D9168 (tested)
- imin devices
- Most ESC/POS compatible printers

### 📺 TV Display Setup
1. Install on Android TV or open in web browser
2. Connect to same network as backend
3. App will auto-discover server
4. Enable audio permissions for TTS

---

## 🎵 Audio Announcements

The system features advanced TTS (Text-to-Speech) announcements:

- **Automatic Announcements** - When tickets are called
- **Manual Recall** - Press Call/Recall button to re-announce
- **Teller Names** - Announces actual teller names (not numbers)
- **Multi-language Support** - Configurable language settings
- **Volume Control** - Adjustable announcement volume

---

## 📊 API Endpoints

### Queue Management
- `GET /api/queue` - Get all queue items
- `POST /api/queue` - Add new queue item
- `PUT /api/queue/:id` - Update queue status

### Serving System
- `GET /api/serving/current` - Get current serving tickets
- `POST /api/serving` - Create serving record
- `PUT /api/serving/:id` - Update serving status

### Admin Functions
- `GET /api/tellers` - Get all tellers
- `POST /api/tellers` - Create new teller
- `GET /api/services` - Get available services

See `backend/doc/SCHEMA_DOCUMENTATION_COMPLETE.md` for complete API documentation.

---

## 🧪 Testing & Development

### Test Scripts
```bash
# Test API connectivity
node test-scripts/test-network-access.cjs

# Test serving system
node test-scripts/test-serving-api.js

# Test queue operations
node test-scripts/test-queue-by-service.js

# Add sample data
node test-scripts/add-sample-queue-data.js
```

### Development Tools
- **Kiro Specs** - Development specifications in `.kiro/specs/`
- **Documentation** - Comprehensive docs in each app's `docs/` folder
- **Debug Scripts** - Testing utilities in `test-scripts/`

---

## 📱 Platform Support

### Mobile Apps (React Native + Expo)
- ✅ Android (tested)
- ✅ iOS (compatible)
- ✅ Web (Expo Web)

### TV Display
- ✅ Android TV (primary)
- ✅ Web browsers
- ✅ Smart TVs with browser support

### Admin Dashboard
- ✅ Web browsers (Chrome, Firefox, Safari)
- ✅ Mobile responsive
- ✅ Tablet optimized

---

## 🔒 Security Features

- **Authentication System** - Secure teller login
- **Role-based Access** - Admin vs Teller permissions
- **Network Security** - CORS configuration
- **Data Validation** - Input sanitization
- **Audit Logging** - Complete activity tracking

---

## 🚀 Deployment Guide

### Production Build
```bash
# Build admin dashboard
cd admin && npx expo export --platform web

# Build teller caller app
cd teller-caller && eas build --profile production

# Build TV display
cd tvQueueDisplay && npx expo export --platform web

# Build customer teller app
cd teller && eas build --profile production
```

### Server Deployment
```bash
cd backend
npm install --production
npm start
```

---

## 🛠️ Technology Stack

### Frontend
- **React Native** - Mobile app framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **React Navigation** - Navigation system

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database
- **CORS** - Cross-origin support

### Additional Libraries
- **react-native-ble-plx** - Bluetooth printing
- **Axios** - HTTP client
- **Web Speech API** - Text-to-speech
- **Expo Router** - File-based routing

---

## 📚 Documentation

### Quick References
- **[TV Setup Guide](tvQueueDisplay/docs/TV_SETUP_GUIDE.md)** - Android TV installation
- **[Network Guide](teller-caller/docs/CONNECTION_TROUBLESHOOTING.md)** - Network troubleshooting
- **[Authentication Guide](admin/docs/features/AUTHENTICATION_SYSTEM.md)** - Login system
- **[TTS Guide](tvQueueDisplay/docs/AUDIO_ANNOUNCEMENT_SOLUTION.md)** - Audio setup

### Complete Documentation
Each app has its own `docs/` folder with detailed guides:
- `admin/docs/` - Admin dashboard documentation
- `teller-caller/docs/` - Teller app guides
- `tvQueueDisplay/docs/` - TV display setup
- `backend/doc/` - API documentation

---

## 🎉 Recent Updates

### Latest Features (March 2026)
- ✅ **Enhanced TV Display** - Improved responsive design for Android TV
- ✅ **TTS Improvements** - Fixed Call/Recall button announcements
- ✅ **Teller Name Announcements** - Uses actual names instead of numbers
- ✅ **Responsive Fixes** - Better text fitting on all devices
- ✅ **Advertisement System** - Rotating promotional content
- ✅ **Network Auto-discovery** - Automatic server detection

### Bug Fixes
- ✅ Fixed text cutoff issues on Android TV
- ✅ Improved TTS announcement reliability
- ✅ Enhanced responsive design across all devices
- ✅ Better error handling and connection management

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📞 Support & Troubleshooting

### Common Issues
1. **Network Connection** - Check all devices on same network
2. **TTS Not Working** - Enable audio permissions on TV/browser
3. **Printer Issues** - Verify Bluetooth pairing and printer compatibility
4. **App Crashes** - Check Node.js version (18+ required)

### Getting Help
1. Check app-specific documentation in `docs/` folders
2. Review troubleshooting guides
3. Check GitHub issues
4. Contact development team

---

## 📄 License

This project is proprietary software owned by **Open Space Technologies Inc.**

---

## 🎊 Acknowledgments

**Happy Women's Month Philippines! 🇵🇭**

Built with ❤️ for the Open Space Technologies Inc.

---

**🚀 Ready to revolutionize your queue management? Get started today!**
