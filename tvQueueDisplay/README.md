# TV Queue Display - Android TV App

A beautiful, real-time queue management display system designed for Android TV devices.

## 🎯 Features

- **Real-time Updates**: Socket.IO integration for instant ticket updates
- **Large Display**: Optimized for TV screens with large, readable fonts
- **Animated Transitions**: Smooth pulse animations for current serving ticket
- **Auto-reconnect**: Automatic reconnection if connection is lost
- **Fallback Polling**: HTTP polling backup if WebSocket fails
- **Live Indicator**: Visual connection status
- **Next Ticket Badge**: Highlights the next ticket in queue
- **Philippine Timezone**: Displays time in Philippine timezone

## 📦 Installation

### Quick Start

```bash
# Navigate to the project
cd tvQueueDisplay

# Install dependencies
npm install

# Start the development server
npm start
```

## ⚙️ Configuration

### 1. Update Server URL

Edit `config/api.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_SERVER_IP:3000',  // Change this to your backend IP
  // ...
};
```

### 2. Find Your Server IP

**Windows:**
```bash
ipconfig
```

**Linux/Mac:**
```bash
ifconfig
```

Look for your local network IP (usually 192.168.x.x)

## 🚀 Running the App

### Development Mode

```bash
# Start Expo
npm start

# Run on Android
npm run android

# Run on Android TV emulator
npm run android
```

### Production Build

```bash
# Build APK for Android TV
npx expo build:android -t apk

# Build AAB for Google Play Store
npx expo build:android -t app-bundle
```

## 📱 Components

### TVDashboard (Basic)
Simple dashboard with essential features:
- Current serving ticket
- Waiting queue (5 tickets)
- Real-time clock
- Socket.IO connection

### TVDashboardEnhanced (Recommended)
Enhanced version with:
- Animated pulse effect on serving ticket
- Live connection indicator
- "NEXT" badge for upcoming ticket
- Better visual design with gradients
- Shows 6 tickets in queue
- Auto-refresh fallback
- Date display

## 🎨 Customization

### Change Background Color

Edit the background in the component:

```typescript
// In the StyleSheet
container: {
  backgroundColor: '#203a43',  // Modify this
}
```

### Adjust Refresh Rate

Edit `config/api.ts`:

```typescript
REFRESH_INTERVAL: 5000,  // Change to desired milliseconds
```

### Change Queue Display Count

In the component:

```typescript
setWaitingQueue(data.waiting.slice(0, 6));  // Change 6 to desired number
```

## 🔌 Socket.IO Events

The app listens to:
- `connect` - Connection established
- `disconnect` - Connection lost
- `queue-update` - Queue data updated
- `ticket-called` - New ticket called
- `ticket-completed` - Ticket completed

## 🛠️ Troubleshooting

### Can't Connect to Server

1. ✅ Check if backend is running
2. ✅ Verify IP address in `config/api.ts`
3. ✅ Ensure TV and server are on same network
4. ✅ Check firewall settings
5. ✅ Verify backend CORS configuration

### Display Issues

1. ✅ Ensure landscape orientation
2. ✅ Check TV screen resolution
3. ✅ Verify app permissions

### Socket.IO Not Working

1. ✅ Check backend Socket.IO setup
2. ✅ Review backend CORS settings
3. ✅ Check network connectivity
4. ✅ Review backend logs

## 📖 Documentation

See `docs/TV_SETUP_GUIDE.md` for detailed setup instructions.

## 🏗️ Project Structure

```
tvQueueDisplay/
├── app/
│   ├── (tabs)/
│   │   └── index.tsx          # Main screen
│   └── _layout.tsx
├── components/
│   ├── TVDashboard.tsx        # Basic dashboard
│   └── TVDashboardEnhanced.tsx # Enhanced dashboard (recommended)
├── config/
│   └── api.ts                 # API configuration
├── services/
│   └── queueService.ts        # Queue API service
├── docs/
│   └── TV_SETUP_GUIDE.md      # Detailed setup guide
└── package.json
```

## 🎯 Usage

1. Install dependencies
2. Configure server URL in `config/api.ts`
3. Run on Android TV device or emulator
4. Mount TV in visible location
5. Customers can see their queue status in real-time!

## 📝 Notes

- Designed for landscape orientation
- Optimized for 1920x1080 resolution
- Works on Android TV, Fire TV, and Android tablets
- Requires network connection to backend server
- Auto-reconnects on connection loss

## 🔄 Updates

The display automatically updates when:
- New ticket is called
- Ticket is completed
- Queue changes
- Every 5 seconds (fallback)

## 🎬 Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Update server URL in `config/api.ts`
3. ✅ Test on emulator: `npm run android`
4. ✅ Build APK: `npx expo build:android -t apk`
5. ✅ Install on Android TV
6. ✅ Enjoy! 🎉

---

Made with ❤️ for efficient queue management
