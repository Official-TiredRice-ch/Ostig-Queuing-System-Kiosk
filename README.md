# 🎫 Kiosk Queue Management System

A modern React Native + Express.js application with SQLite database for managing customer queues with intelligent auto-discovery and seamless cross-device connectivity.

## ✨ Features

- **🔄 Smart Auto-Discovery**: Automatically finds backend server across devices and networks
- **📱 Cross-Platform**: Works on iOS, Android, and Web
- **⚡ Real-time Updates**: Live queue status and notifications
- **🎯 Priority Queue**: Support for regular and priority customers
- **🌐 Network Resilient**: Handles WiFi changes and network issues gracefully
- **🔒 Offline Ready**: SQLite database with migration support
- **🎨 Modern UI**: Clean, responsive interface with real-time connection status

## 🚀 Quick Start

### One-Command Setup (New Device/Clone)
```bash
node setup-new-device.js
```

This automatically:
- ✅ Installs all dependencies (backend + frontend)
- ✅ Detects your network IP address
- ✅ Configures React Native for your network
- ✅ Sets up database and environment files
- ✅ Tests backend startup

### Daily Development
```bash
# Start everything with current network detection
npm run setup

# Or start components separately
npm run start-backend    # Backend only
cd teller && npm start   # Frontend only
```

## 🌐 Network Magic

### Automatic IP Detection
The app automatically discovers your backend server - no manual IP configuration needed!

**When you change WiFi or devices:**
```bash
npm run update-ip  # Updates IP and you're ready to go!
```

### How It Works
1. **Smart Discovery**: Scans common IP ranges to find your backend
2. **Server Validation**: Ensures it's actually your teller backend (not random devices)
3. **Auto-Reconnection**: Handles network changes seamlessly
4. **Honest Status**: Shows real connection status (no fake "Connected"!)

## 📱 App Architecture

```
├── backend/              # Express.js API Server
│   ├── server.js        # Main server with auto IP detection
│   ├── routes/          # API endpoints (queue, stats)
│   ├── database/        # SQLite database
│   ├── migrations/      # Database migrations
│   └── utils/           # Network utilities
├── kiosk/               # React Native App
│   ├── config/          # Smart auto-discovery config
│   ├── services/        # API services with retry logic
│   ├── components/      # UI components
│   ├── hooks/           # Connection management hooks
│   └── utils/           # Network monitoring
└── Auto-setup scripts   # One-command deployment
```

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/queue` | Get all queue items |
| `POST` | `/api/queue` | Add customer to queue |
| `PUT` | `/api/queue/:id` | Update queue item status |
| `DELETE` | `/api/queue/:id` | Remove from queue |
| `GET` | `/api/queue/stats` | Get queue statistics |
| `GET` | `/health` | Health check |

### Example API Usage
```javascript
// Add customer to queue
POST /api/queue
{
  "customer_name": "John Doe",
  "service_type": "Account Opening", 
  "service_number": "A001",
  "priority": "regular"
}

// Update customer status
PUT /api/queue/123
{
  "status": "serving"
}
```

## 🗄️ Database Management

### Run Migrations
```bash
cd backend
node manage-database.js migrate
```

### Database Commands
```bash
node manage-database.js schema      # Show database structure
node manage-database.js data        # Show queue data
node manage-database.js add-column  # Add new column
node manage-database.js reset       # Reset database (careful!)
```

### Migration System
- Automatic migration detection and execution
- Version tracking to prevent duplicate runs
- Safe column additions and schema updates

## 🛠️ Available Commands

| Command | Description |
|---------|-------------|
| `npm run setup-new-device` | Complete setup for new device/clone |
| `npm run update-ip` | Update IP for network changes |
| `npm run setup` | Update IP and start backend |
| `npm run start-backend` | Start backend server only |
| `npm run auto-start-backend` | Auto-start backend (background) |

## 🌟 Smart Features

### 🔍 Auto-Discovery
- **Network Scanning**: Automatically finds backend across IP ranges
- **Server Validation**: Confirms it's your teller backend (not random services)
- **Priority Networks**: Prioritizes likely server locations
- **Fallback Protection**: Graceful handling when servers aren't found

### 🔄 Connection Management
- **Real-time Monitoring**: Checks connection every 30 seconds
- **Smart Retry**: Exponential backoff for failed connections
- **Network Detection**: Distinguishes between WiFi issues and server problems
- **Honest Status**: No fake "Connected" when WiFi is off!

### 📱 Mobile Optimized
- **Lightweight Requests**: Uses HEAD requests for connection testing
- **Battery Friendly**: Efficient monitoring with minimal battery drain
- **Offline Graceful**: Clear messaging when network is unavailable
- **Cross-Platform**: Works on iOS, Android, and web

## 🐛 Troubleshooting

### "Server Status Disconnected"
```bash
# 1. Update IP configuration
npm run update-ip

# 2. Restart backend
cd backend && npm run dev

# 3. Check both devices on same WiFi
```

### "API Call Failed" Errors
```bash
# 1. Check backend is running
curl http://localhost:3000/api/queue

# 2. Verify network connectivity
ping 192.168.1.19

# 3. Run full setup
npm run setup
```

### Backend Won't Start
```bash
# 1. Install dependencies
cd backend && npm install

# 2. Check port availability
netstat -an | findstr :3000

# 3. Reset and restart
npm run setup-new-device
```

## 🔒 Security & Best Practices

- **CORS Enabled**: Proper cross-origin resource sharing
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Protection**: Parameterized queries
- **Environment Variables**: Sensitive config in .env files
- **Error Handling**: Graceful error responses

## 📦 Dependencies

### Backend
- **Express.js** - Fast web framework
- **SQLite3** - Lightweight database
- **CORS** - Cross-origin requests
- **dotenv** - Environment management

### Frontend  
- **React Native** - Cross-platform mobile framework
- **Expo Router** - Navigation system
- **Auto-Discovery** - Smart network detection

## 🚀 Deployment

### Development
```bash
# Clone and setup
git clone <your-repo>
cd teller-app
node setup-new-device.js

# Start development
npm run setup
```

### Production
```bash
# Backend
cd backend
npm start

# Frontend (build for production)
cd teller
npm run build
```

## 🤝 Contributing

1. **Clone the repo**
   ```bash
   git clone <your-repo>
   cd teller-app
   ```

2. **Run setup**
   ```bash
   node setup-new-device.js
   ```

3. **Make changes and test**
   ```bash
   npm run setup  # Test on different networks
   ```

4. **Submit PR**

## 📄 License

MIT License - see LICENSE file for details

---

## 🎉 What Makes This Special

- **🔄 Zero Configuration**: Works out of the box on any device/network
- **🌐 Network Intelligent**: Handles WiFi changes automatically  
- **📱 Mobile First**: Optimized for mobile development workflow
- **🛠️ Developer Friendly**: One command setup, clear error messages
- **🔒 Production Ready**: Proper error handling, security, and scalability

**Built with ❤️ for seamless cross-device development**
