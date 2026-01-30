# Admin Dashboard - Quick Reference

## 🚀 Quick Start

### Start Locally
```bash
cd admin
npm run start:web
```
Access: `http://localhost:8081`

### Start on Network
```bash
cd admin
start-web-network.bat
```
Access: `http://YOUR_IP:8081`

## 🔑 Login Credentials

| Username | Password  | Role       |
|----------|-----------|------------|
| admin    | admin123  | superadmin |
| user     | user123   | admin      |

## 📡 Network Access

### Get Your IP
```bash
cd admin
node scripts/get-network-ip.js
```

### Start Backend
```bash
cd backend
npm start
```

### Access URLs
- **Local:** `http://localhost:8081`
- **Network:** `http://YOUR_IP:8081`
- **Backend:** `http://YOUR_IP:3000`

## 🔧 Common Commands

### Admin Dashboard
```bash
npm run start:web      # Web on all interfaces
npm run start:lan      # LAN access for mobile
npm run start:network  # Tunnel for external access
npm start              # Standard Expo start
```

### Backend
```bash
npm start              # Start backend server
npm run dev            # Development mode
```

## 🐛 Troubleshooting

### Can't Access from Network
1. Check firewall settings
2. Verify same network
3. Use correct IP (not localhost)

### Logout Not Working
- Should work now! Check console logs
- See: [docs/fixes/LOGOUT_FIX_FINAL.md](./docs/fixes/LOGOUT_FIX_FINAL.md)

### Firewall Fix
```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "Expo Admin" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

## 📁 Important Files

### Authentication
- `contexts/AuthContext.tsx` - Auth logic
- `app/login.tsx` - Login screen
- `app/_layout.tsx` - Navigation & routing
- `app/(tabs)/settings.tsx` - Logout button

### Configuration
- `package.json` - Scripts & dependencies
- `app.json` - Expo configuration
- `.env` - Environment variables (if needed)

### Network Scripts
- `start-web-network.bat` - Quick start
- `scripts/get-network-ip.js` - IP utility
- `scripts/show-network-info.bat` - Network info

## 📚 Documentation

### Quick Guides
- [FIXES_COMPLETE.md](./FIXES_COMPLETE.md) - All fixes summary
- [NETWORK_QUICK_START.md](./NETWORK_QUICK_START.md) - Network setup
- [AUTH_README.md](./AUTH_README.md) - Authentication guide

### Detailed Docs
- [docs/README.md](./docs/README.md) - Documentation index
- [docs/fixes/](./docs/fixes/) - Bug fixes
- [docs/features/](./docs/features/) - Features
- [docs/styling/](./docs/styling/) - Design system

## ✅ Features

- ✅ Login/Logout authentication
- ✅ Network access from any device
- ✅ Dark/Light theme support
- ✅ Responsive design
- ✅ Top tab navigation
- ✅ Service count chips
- ✅ Settings management
- ✅ User profile display

## 🎯 Common Tasks

### Test Login
1. Start: `npm run start:web`
2. Go to: `http://localhost:8081`
3. Login: `admin` / `admin123`
4. Check: Dashboard loads

### Test Logout
1. Login first
2. Go to Settings tab
3. Click "Logout" button
4. Check: Redirects to login

### Test Network Access
1. Start backend: `cd backend && npm start`
2. Start admin: `cd admin && start-web-network.bat`
3. Get IP: `node scripts/get-network-ip.js`
4. Access from phone: `http://YOUR_IP:8081`

## 🔍 Debug Tips

### Check Console Logs
- Open browser DevTools (F12)
- Look for navigation and auth logs
- Check for errors in red

### Verify Backend
```bash
curl http://localhost:3000/health
```

### Verify Admin
```bash
curl http://localhost:8081
```

## 📞 Support

### Issues?
1. Check [docs/fixes/](./docs/fixes/)
2. Review console logs
3. Verify network configuration
4. Check firewall settings

### Need Help?
- See [FIXES_COMPLETE.md](./FIXES_COMPLETE.md)
- Read [docs/README.md](./docs/README.md)
- Check specific feature docs in [docs/features/](./docs/features/)

---

**Everything you need in one place!** 📋

Last Updated: January 28, 2026
