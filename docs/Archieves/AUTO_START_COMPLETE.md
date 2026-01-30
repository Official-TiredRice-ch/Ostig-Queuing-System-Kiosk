# Auto-Start Feature - Complete! ✅

## What Was Fixed

The backend `server.js` now **automatically starts the admin web dashboard** when you run it. No batch files needed!

## How to Use

### Just run the backend:
```bash
cd backend
npm start
```

### What happens:
1. ✅ Backend API starts on port 3000
2. ⏳ Waits 3 seconds
3. ✅ Admin web dashboard starts on port 8081
4. 🎉 Both are running!

## Access the System

### Admin Dashboard
- **Local:** http://localhost:8081
- **Network:** http://192.168.1.13:8081

### Backend API
- **Local:** http://localhost:3000
- **Network:** http://192.168.1.13:3000

### Login Credentials
- Username: `admin`
- Password: `admin123`

## Technical Details

### What Changed in `server.js`:
1. Added `spawn` from `child_process` module
2. After backend starts, it spawns the admin process:
   ```javascript
   spawn('npm', ['run', 'start:web'], {
     cwd: adminPath,
     stdio: 'inherit',
     shell: true
   });
   ```
3. Stores the admin process globally
4. Kills admin process on shutdown (Ctrl+C)

### Benefits:
- ✅ One command to start everything
- ✅ No batch files needed
- ✅ Works on all platforms (Windows, Mac, Linux)
- ✅ Automatic cleanup on shutdown
- ✅ Error handling if admin fails to start

## Console Output

When you run `npm start`, you'll see:

```
========================================
🚀 BACKEND SERVER RUNNING
========================================
Server running on port 3000
Local API:    http://localhost:3000
Network API:  http://192.168.1.13:3000

Available endpoints:
  GET  192.168.1.13:3000/api/queue
  POST 192.168.1.13:3000/api/queue
  GET  192.168.1.13:3000/api/queue/stats

========================================
📱 STARTING ADMIN DASHBOARD...
========================================

Starting admin dashboard in 3 seconds...

========================================
Admin Dashboard will be available at:
  Local:    http://localhost:8081
  Network:  http://192.168.1.13:8081

Login credentials:
  Username: admin
  Password: admin123
========================================

[Admin build output will appear here...]
```

## Stopping the System

Just press `Ctrl+C` once in the terminal. It will:
1. Stop the admin dashboard
2. Close database connections
3. Stop the backend server
4. Clean exit

## Troubleshooting

### Admin doesn't start automatically

**Check admin dependencies:**
```bash
cd admin
npm install
```

**Check the error message** in the console - it will tell you what went wrong.

### Port already in use

**Kill the process using the port:**
```bash
# Check what's using port 8081
netstat -ano | findstr :8081

# Kill it
taskkill /PID <process_id> /F
```

### Can't access from network (192.168.1.13:8081)

1. **Check firewall:**
   ```powershell
   # Run as Administrator
   New-NetFirewallRule -DisplayName "Admin Web" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
   ```

2. **Verify same network** - Your device must be on the same WiFi/network

3. **Wait for admin to fully start** - Takes 10-20 seconds after backend starts

## Files Modified

- ✅ `backend/server.js` - Added auto-start logic
- ✅ `backend/package.json` - Simplified scripts
- ✅ `backend/README.md` - Updated documentation

## Files Removed

- ❌ `backend/start-with-admin.js` - No longer needed
- ❌ Batch files - Not needed anymore

---

## Summary

**Before:**
- Had to start backend and admin separately
- Needed batch files
- Two terminals or complex scripts

**After:**
- Just run `npm start` in backend
- Everything starts automatically
- One terminal, simple and clean

**That's exactly what you wanted!** 🎉

---

Last Updated: January 28, 2026
