# Quick Start: Network Access

## 🚀 Fastest Way to Enable Network Access

### For Web (Desktop/Laptop Access):

```bash
cd admin
start-web-network.bat
```

Then access from any device on your network:
```
http://YOUR_IP:8081
```

### For Mobile (Phone/Tablet Access):

```bash
cd admin
start-network.bat
```

Then scan the QR code with Expo Go app.

## 📱 Find Your IP Address

Run this command:
```bash
cd admin
node scripts/get-network-ip.js
```

Or on Windows:
```bash
ipconfig
```

Look for "IPv4 Address" (usually `192.168.x.x`)

## 🔥 Firewall Fix (If Can't Access)

Run PowerShell as Administrator:
```powershell
New-NetFirewallRule -DisplayName "Expo Admin" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

## ✅ Test It

1. **Start backend:**
   ```bash
   cd backend
   npm start
   ```

2. **Start admin:**
   ```bash
   cd admin
   start-web-network.bat
   ```

3. **Access from another device:**
   - Open browser
   - Go to `http://YOUR_IP:8081`
   - Login with `admin` / `admin123`

## 📖 Full Guide

See [NETWORK_ACCESS_GUIDE.md](./NETWORK_ACCESS_GUIDE.md) for complete documentation.

---

**That's it! Your admin dashboard is now accessible on your network!** 🎉
