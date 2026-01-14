# 🎫 Teller Queue Management System

A modern React Native + Express.js application with SQLite database for managing customer queues with intelligent auto-discovery, smart ticket numbering, and seamless cross-device connectivity.

## ✨ Features

- **🔄 Smart Auto-Discovery**: Automatically finds backend server across devices and networks
- **🎫 Smart Ticket System**: Database-driven continuous numbering with daily reset
- **📱 Cross-Platform**: Works on iOS, Android, and Web with smooth animations
- **⚡ Real-time Updates**: Live queue status and persistent connection state
- **🎯 Dual Queue System**: Support for regular and priority customers with separate numbering
- **🌐 Network Resilient**: Handles WiFi changes and network issues gracefully with global state
- **🔒 Database Driven**: SQLite with migration support and smart ticket management
- **🎨 Modern UI**: Clean, responsive interface with real-time connection status and smooth navigation
- **📊 Queue Analytics**: Today's ticket statistics and service tracking

## 🚀 Quick Start

### One-Command Setup (New Device/Clone)
```bash
node setup-new-device.js
```

This automatically:
- ✅ Installs all dependencies (backend + frontend)
- ✅ Detects your network IP address
- ✅ Configures React Native for your network
- ✅ Sets up database with migrations
- ✅ Initializes smart ticket numbering system
- ✅ Tests backend startup and API connectivity

### Daily Development
```bash
# Start everything with current network detection
npm run setup

# Or start components separately
npm run start-backend    # Backend only
cd teller && npm start   # Frontend only

# Quick backend start (silent)
start-backend-silent.bat  # Windows background start
```

### Batch Scripts (Windows)
```bash
start-teller-backend.bat  # Start backend only
start-teller-app.bat      # Start complete app (backend + frontend)
start-backend-silent.bat  # Silent background start
stop-teller-app.bat       # Stop all processes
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
3. **Global State Management**: Persistent connection state across navigation
4. **Auto-Reconnection**: Handles network changes seamlessly with intelligent retry
5. **Honest Status**: Shows real connection status (no fake "Connected"!)

## 🎫 Smart Ticket System

### Continuous Numbering
- **Database-Driven**: Ticket numbers stored in database, not local state
- **Daily Reset**: Automatically resets at midnight based on database date
- **Separate Queues**: Regular (T-1, T-2...) and Priority (PR-T-1, PR-T-2...)
- **Persistent**: Numbers continue across app restarts and device changes
- **Concurrent Safe**: Handles multiple users generating tickets simultaneously

### Service Types
- **Teller** (T): General banking services
- **Salary Loan** (SL): Loan applications and processing  
- **Verification** (V): Document verification services
- **New Account** (NA): Account opening procedures
- **MDS** (MDS): Management and data services
- **Passbook Updating** (PU): Passbook maintenance

### Ticket Generation Flow
```javascript
// Smart ticket generation
1. User selects service type
2. System gets next number from database
3. Generates ticket (e.g., "T-15", "PR-SL-3")
4. Saves to queue with timestamp
5. Shows modal with ticket details
6. Updates today's statistics
```

## 📱 App Architecture

```
├── backend/              # Express.js API Server
│   ├── server.js        # Main server with auto IP detection
│   ├── routes/          
│   │   ├── queue.js     # Queue management endpoints
│   │   └── tickets.js   # Smart ticket numbering system
│   ├── database/        # SQLite database
│   ├── migrations/      # Database schema migrations
│   ├── utils/           # Network utilities
│   ├── manage-database.js # Database management CLI
│   ├── clear-queue.js   # Queue data cleanup
│   └── auto-start.js    # Auto-startup configuration
├── teller/              # React Native App
│   ├── app/
│   │   ├── index.jsx    # Main queue selection screen
│   │   ├── Regular/     # Regular queue dashboard
│   │   └── Priority/    # Priority queue dashboard
│   ├── config/          # Smart auto-discovery config
│   ├── services/        # API services with retry logic
│   ├── components/      # UI components (ServerStatus, etc.)
│   ├── hooks/           # Connection management hooks
│   └── utils/           
│       ├── simpleNetworkMonitor.js # Network monitoring
│       └── globalServerState.js   # Global connection state
├── *.bat files          # Windows batch scripts for easy startup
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
| `GET` | `/api/tickets/next/:serviceCode` | Get next ticket number for service |
| `GET` | `/api/tickets/stats/today` | Get today's ticket statistics |
| `GET` | `/health` | Health check |

### Example API Usage
```javascript
// Add customer to queue with smart ticket
POST /api/queue
{
  "customer_name": "John Doe",
  "service_type": "Teller", 
  "service_number": "T-15",
  "priority": "regular"
}

// Get next ticket number
GET /api/tickets/next/T
Response: {
  "ticketNumber": "T-16",
  "nextNumber": 16,
  "serviceCode": "T",
  "date": "2024-01-15"
}

// Get today's statistics
GET /api/tickets/stats/today
Response: {
  "services": {
    "T": { "count": 15, "lastNumber": 15 },
    "PR-T": { "count": 3, "lastNumber": 3 }
  }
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

# Quick data cleanup
node clear-queue.js                 # Clear queue data only
clear-queue-data.bat               # Windows batch version
```

### Migration System
- Automatic migration detection and execution
- Version tracking to prevent duplicate runs
- Safe column additions and schema updates
- Smart ticket numbering table management

### Database Schema
```sql
-- Queue management
CREATE TABLE queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  service_number TEXT NOT NULL,
  priority TEXT DEFAULT 'regular',
  status TEXT DEFAULT 'waiting',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Smart ticket numbering
CREATE TABLE ticket_numbers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_code TEXT NOT NULL,
  current_number INTEGER DEFAULT 0,
  date TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🛠️ Available Commands

| Command | Description |
|---------|-------------|
| `npm run setup-new-device` | Complete setup for new device/clone |
| `npm run update-ip` | Update IP for network changes |
| `npm run setup` | Update IP and start backend |
| `npm run start-backend` | Start backend server only |
| `npm run auto-start-backend` | Auto-start backend (background) |
| `start-teller-backend.bat` | Windows: Start backend only |
| `start-teller-app.bat` | Windows: Start complete app |
| `start-backend-silent.bat` | Windows: Silent background start |
| `stop-teller-app.bat` | Windows: Stop all processes |
| `clear-queue-data.bat` | Windows: Clear queue data |

## 🌟 Smart Features

### 🔍 Auto-Discovery
- **Network Scanning**: Automatically finds backend across IP ranges
- **Server Validation**: Confirms it's your teller backend (not random services)
- **Priority Networks**: Prioritizes likely server locations
- **Fallback Protection**: Graceful handling when servers aren't found

### 🔄 Connection Management
- **Global State**: Persistent connection state across all navigation
- **Real-time Monitoring**: Checks connection every 60 seconds
- **Smart Retry**: Exponential backoff for failed connections
- **Network Detection**: Distinguishes between WiFi issues and server problems
- **Honest Status**: No fake "Connected" when WiFi is off!
- **Auto-Reconnection**: Seamless recovery when network returns

### 📱 Mobile Optimized
- **Smooth Navigation**: Optimized slide animations for mobile
- **Lightweight Requests**: Uses HEAD requests for connection testing
- **Battery Friendly**: Efficient monitoring with minimal battery drain
- **Offline Graceful**: Clear messaging when network is unavailable
- **Cross-Platform**: Works on iOS, Android, and web
- **No White Flash**: Smooth transitions with consistent backgrounds

### 🎫 Ticket Management
- **Smart Numbering**: Database-driven continuous numbering
- **Daily Reset**: Automatic reset at midnight
- **Service Separation**: Different numbering for each service type
- **Priority Handling**: Separate numbering for priority customers
- **Statistics Tracking**: Real-time today's ticket counts
- **Concurrent Safe**: Multiple users can generate tickets simultaneously

## 🐛 Troubleshooting

### "Server Status Disconnected"
```bash
# 1. Update IP configuration
npm run update-ip

# 2. Restart backend
cd backend && npm run dev

# 3. Check both devices on same WiFi
# 4. Try manual reconnection from app
```

### "API Call Failed" Errors
```bash
# 1. Check backend is running
curl http://localhost:3000/api/queue

# 2. Verify network connectivity
ping 192.168.1.19

# 3. Run full setup
npm run setup

# 4. Clear and restart
node clear-queue.js
```

### Ticket Numbering Issues
```bash
# 1. Check database migrations
cd backend && node manage-database.js migrate

# 2. View current ticket data
node manage-database.js data

# 3. Reset ticket numbers (if needed)
# Manual SQL: DELETE FROM ticket_numbers;
```

### Navigation/Animation Issues
```bash
# 1. Clear Expo cache
cd teller && npx expo start --clear

# 2. Restart Metro bundler
# 3. Check for JavaScript errors in console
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
- **Expo Router** - Navigation system with smooth animations
- **Auto-Discovery** - Smart network detection
- **Global State** - Persistent connection management across navigation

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
- **� Smart Tickets**: Database-driven continuous numbering with daily reset
- **�🌐 Network Intelligent**: Handles WiFi changes automatically with global state
- **📱 Mobile First**: Optimized animations and smooth navigation for mobile
- **🛠️ Developer Friendly**: One command setup, batch scripts, clear error messages
- **🔒 Production Ready**: Proper error handling, security, scalability, and concurrent safety
- **📊 Analytics Ready**: Built-in statistics and queue monitoring
- **🎨 Smooth UX**: No white flashes, persistent connection state, intuitive navigation

**Built with ❤️ for seamless cross-device queue management**
