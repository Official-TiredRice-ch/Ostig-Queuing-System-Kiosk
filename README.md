# Teller Queue Management System

A React Native + Express.js application with SQLite database for managing customer queues.

## 🚀 Quick Setup for New Device/Clone

### One-Command Setup
```bash
node setup-new-device.js
```

This automatically:
- ✅ Installs all dependencies (backend + frontend)
- ✅ Detects your network IP address
- ✅ Updates React Native configuration
- ✅ Sets up database directory
- ✅ Creates environment files
- ✅ Tests backend startup

### Manual Setup (if needed)

1. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend  
   cd ../teller
   npm install
   ```

2. **Update Network Configuration**
   ```bash
   # From root directory
   node update-ip.js
   ```

3. **Start Development**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm run dev
   
   # Frontend (Terminal 2)
   cd teller
   npm start
   ```

## 🌐 Network Configuration

The app automatically discovers your backend server across different devices and WiFi networks.

### When You Change WiFi or Device:
```bash
node update-ip.js
```

### Available Commands:
```bash
npm run update-ip      # Update IP for new network
npm run start-backend  # Start backend server
npm run setup         # Update IP and start backend
```

## 📱 App Features

- **Priority Queue Management**: Regular and priority customers
- **Real-time Updates**: Live queue status
- **Auto-Discovery**: Automatically finds backend server
- **Cross-Device**: Works on any device/network
- **Offline-Ready**: SQLite database

## 🏗️ Architecture

```
├── backend/           # Express.js API server
│   ├── server.js     # Main server file
│   ├── routes/       # API routes
│   ├── database/     # SQLite database
│   └── utils/        # Network utilities
├── frontend /           # React Native app
│   ├── config/       # Auto-discovery config
│   ├── services/     # API services
│   ├── components/   # UI components
│   └── hooks/        # Custom hooks
└── setup-new-device.js # Automated setup
```

## 🔧 API Endpoints

- `GET /api/queue` - Get all queue items
- `POST /api/queue` - Add customer to queue
- `PUT /api/queue/:id` - Update queue item
- `DELETE /api/queue/:id` - Remove from queue
- `GET /api/queue/stats` - Get queue statistics
- `GET /health` - Health check

## 🐛 Troubleshooting

### "Server Status Disconnected"
1. Run `node update-ip.js`
2. Make sure backend is running: `cd backend && npm run dev`
3. Check both devices are on same WiFi network

### "Error Saving Tickets"
1. Check backend logs for errors
2. Verify database permissions
3. Run setup again: `node setup-new-device.js`

### Backend Won't Start
1. Check if port 3000 is available
2. Install dependencies: `cd backend && npm install`
3. Check .env file exists

## 📋 Development Workflow

1. **Clone Repository**
   ```bash
   git clone <your-repo-url>
   cd teller-app
   node setup-new-device.js
   ```

2. **Daily Development**
   ```bash
   npm run setup  # Starts backend with current IP
   ```

3. **Change Networks**
   ```bash
   npm run update-ip
   ```

## 🔒 Environment Variables

Backend `.env` file:
```
PORT=3000
NODE_ENV=development
```

## 📦 Dependencies

### Backend
- Express.js - Web framework
- SQLite3 - Database
- CORS - Cross-origin requests
- dotenv - Environment variables

### Frontend
- React Native - Mobile framework
- Expo Router - Navigation
- Auto-discovery - Network detection

## 🤝 Contributing

1. Clone the repo
2. Run `node setup-new-device.js`
3. Make your changes
4. Test on different devices/networks
5. Submit PR

## 📄 License

MIT License - see LICENSE file for details
