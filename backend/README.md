# Backend Server

## 🚀 Quick Start

```bash
cd backend
npm start
```

**That's it!** This will automatically start:
1. ✅ Backend API on port 3000
2. ✅ Admin Web Dashboard on port 8081

## 📱 Access

### Admin Dashboard
- Local: http://localhost:8081
- Network: http://YOUR_IP:8081

### Backend API
- Local: http://localhost:3000
- Network: http://YOUR_IP:3000

### Login
- Username: `admin`
- Password: `admin123`

## 🔧 How It Works

When you run `npm start`, the `server.js` file:
1. Starts the Express backend server
2. Waits 3 seconds for backend to initialize
3. Automatically spawns the admin web server process
4. Both run together in the same terminal

## 💡 Development

```bash
# Start with auto-restart on changes
npm run dev
```

## 🛑 Stopping

Press `Ctrl+C` once - it will stop both backend and admin automatically.

---

**Simple and automatic!** 🎉
