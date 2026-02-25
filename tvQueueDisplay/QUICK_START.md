# Quick Start Guide - TV Queue Display

## 🚀 Installation (5 minutes)

### Step 1: Install Dependencies
```bash
cd tvQueueDisplay
npm install
```

### Step 2: Configure Server
Edit `config/api.ts` and change:
```typescript
BASE_URL: 'http://YOUR_SERVER_IP:3000'
```

### Step 3: Run
```bash
npm start
# Then press 'a' for Android
```

## 📋 Required Libraries

Already included in `package.json`:
- ✅ `socket.io-client` - For real-time updates
- ✅ `@react-native-async-storage/async-storage` - For local storage
- ✅ `react-native-reanimated` - For animations

Just run `npm install` to get everything!

## 🎯 What You Get

### Two Dashboard Options:

1. **TVDashboard** - Basic version
   - Simple layout
   - Current serving + 5 waiting tickets
   - Real-time updates

2. **TVDashboardEnhanced** - Recommended ⭐
   - Animated effects
   - Live indicator
   - "NEXT" badge
   - Better design
   - Shows 6 waiting tickets

## 🔧 Quick Configuration

### Find Your Server IP:

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" (e.g., 192.168.1.100)

**Mac/Linux:**
```bash
ifconfig
```
Look for "inet" under your network interface

### Update Config:
```typescript
// config/api.ts
export const API_CONFIG = {
  BASE_URL: 'http://192.168.1.100:3000',  // Your IP here
  REFRESH_INTERVAL: 5000,                  // 5 seconds
};
```

## 📱 Testing

### On Emulator:
```bash
npm run android
```

### On Physical Android TV:
1. Enable Developer Mode on TV
2. Enable USB Debugging
3. Connect TV to computer
4. Run: `npm run android`

## 🏗️ Building for Production

### APK (for direct install):
```bash
npx expo build:android -t apk
```

### AAB (for Play Store):
```bash
npx expo build:android -t app-bundle
```

## ✅ Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Server IP configured in `config/api.ts`
- [ ] Backend server is running
- [ ] TV and server on same network
- [ ] App tested on emulator/device
- [ ] Display looks good on TV screen

## 🎨 Quick Customization

### Change Background Color:
```typescript
// In TVDashboardEnhanced.tsx
container: {
  backgroundColor: '#203a43',  // Change this color
}
```

### Change Queue Count:
```typescript
// In TVDashboardEnhanced.tsx
setWaitingQueue(data.waiting.slice(0, 6));  // Change 6
```

### Change Refresh Rate:
```typescript
// In config/api.ts
REFRESH_INTERVAL: 5000,  // Change to desired ms
```

## 🐛 Common Issues

### "Can't connect to server"
- ✅ Check backend is running
- ✅ Verify IP in config/api.ts
- ✅ Check firewall settings

### "Display looks wrong"
- ✅ Use landscape orientation
- ✅ Check TV resolution settings

### "Socket not connecting"
- ✅ Check backend CORS settings
- ✅ Verify Socket.IO is enabled on backend

## 📞 Need Help?

1. Check `docs/TV_SETUP_GUIDE.md` for detailed guide
2. Review backend logs
3. Check Android TV logcat: `adb logcat`

## 🎉 That's It!

Your TV queue display should now be running and showing real-time ticket updates!

---

**Time to complete:** ~5 minutes  
**Difficulty:** Easy  
**Result:** Professional queue display system 🎯
