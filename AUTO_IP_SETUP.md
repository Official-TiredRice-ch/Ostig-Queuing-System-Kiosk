# 🚀 Automatic IP Detection Setup Guide

Your teller system now has **automatic IP detection**! No more manual IP configuration needed.

## 🎯 How It Works

1. **Auto-Discovery**: The app automatically finds your backend server
2. **Smart Caching**: Remembers the working IP address
3. **Auto-Retry**: If connection fails, it tries to find the server again
4. **Fallback**: Shows tickets even if database connection fails

## 📱 What You'll See

When you open the app, you'll see a **Server Status** section showing:
- 🟢 Connected: Server found and working
- 🔴 Disconnected: Server not found
- The current server URL being used

## 🔧 Setup Steps

### 1. Start Your Backend Server
```bash
cd backend
node server.js
```

You should see:
```
Server running on port 3000
Mobile API available at http://192.168.101.12:3000
Connected to SQLite database
```

### 2. Make Sure Both Devices Are on Same WiFi
- Your computer (running the backend)
- Your mobile device (running the Expo app)
- Both must be on the **same WiFi network**

### 3. Run Your Expo App
```bash
cd teller
npm start
```

### 4. Test the Connection
- Open the app on your mobile device
- Check the "Server Status" section
- If it shows 🟢 Connected, you're good to go!
- If it shows 🔴 Disconnected, tap "🔄 Refresh Connection"

## 🛠️ Troubleshooting

### If Auto-Discovery Fails:

1. **Check WiFi**: Make sure both devices are on the same network
2. **Check Backend**: Make sure `node server.js` is running
3. **Manual IP**: You can set the IP manually if needed

### Manual IP Setting (Advanced):
If auto-discovery doesn't work, you can set the IP manually:

1. Find your computer's IP:
   ```bash
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```

2. In your app, you can add this code to manually set the IP:
   ```javascript
   import { setManualServerIP } from './config/api';
   setManualServerIP('192.168.1.100'); // Replace with your IP
   ```

## 🔄 Network Changes

When you change networks (home to office, etc.):
1. The app will automatically try to reconnect
2. If it fails, tap "🔄 Refresh Connection"
3. The app will search for the server on the new network

## 📊 What Gets Saved

Every time you press a service button:
- ✅ Ticket number generated
- ✅ Saved to database (if connected)
- ✅ Ticket shown to user
- ✅ Works offline (shows ticket even if database fails)

## 🎉 Benefits

- **No more manual IP changes**
- **Works across different networks**
- **Automatic reconnection**
- **Offline-friendly**
- **Smart caching for faster connections**

Your teller system is now fully automatic! 🚀