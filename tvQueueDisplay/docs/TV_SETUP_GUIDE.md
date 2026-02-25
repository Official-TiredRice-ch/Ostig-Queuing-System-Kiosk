# Android TV Queue Display Setup Guide

## Overview
This guide will help you set up the Android TV app for displaying queue tickets in your queue management system.

## Prerequisites
- Node.js installed
- Android TV device or Android TV emulator
- Backend server running and accessible on the network

## Installation Steps

### 1. Install Dependencies

```bash
cd tvQueueDisplay
npm install
```

### 2. Install Additional TV-Specific Libraries

All required libraries are already in `package.json`. Just run:

```bash
npm install
```

### 3. Configure Backend Server URL

Edit `tvQueueDisplay/config/api.ts` and update the `BASE_URL` with your backend server IP:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_SERVER_IP:3000',  // Change this!
  // ...
};
```

### 4. Build for Android TV

```bash
# For development
npm run android

# For production build
npx expo build:android
```

## Features

### Dashboard Components

1. **TVDashboard.tsx** - Basic TV dashboard
   - Simple layout
   - Real-time updates via Socket.IO
   - Shows current serving ticket
   - Displays waiting queue

2. **TVDashboardEnhanced.tsx** - Enhanced TV dashboard
   - Animated transitions
   - Better visual design
   - Live connection indicator
   - "NEXT" badge for upcoming ticket
   - Auto-refresh fallback
   - Philippine timezone support

## Configuration

### API Configuration (`config/api.ts`)

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://192.168.1.100:3000',  // Your server IP
  
  SOCKET_CONFIG: {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
    transports: ['websocket'],
  },
  
  REFRESH_INTERVAL: 5000,        // 5 seconds
  TIME_UPDATE_INTERVAL: 1000,    // 1 second
};
```

### Using the Dashboard

In `app/(tabs)/index.tsx`:

```typescript
// Basic version
import TVDashboard from '@/components/TVDashboard';
<TVDashboard serverUrl="http://192.168.1.100:3000" />

// Enhanced version (recommended)
import TVDashboardEnhanced from '@/components/TVDashboardEnhanced';
<TVDashboardEnhanced />
```

## Socket.IO Events

The dashboard listens to these events:

- `connect` - Connection established
- `disconnect` - Connection lost
- `queue-update` - Queue data updated
- `ticket-called` - New ticket called
- `ticket-completed` - Ticket completed

## Display Features

### Now Serving Section
- Large ticket number display
- Service name
- Counter number
- Teller name
- Pulse animation (enhanced version)

### Waiting Queue Section
- Shows next 6 tickets
- Position number
- Ticket number
- Service name
- "NEXT" badge for first in queue

### Header
- System title
- Current date
- Current time (updates every second)
- Connection status indicator

### Footer
- Instructions for customers

## Troubleshooting

### Connection Issues

1. Check if backend server is running
2. Verify IP address in `config/api.ts`
3. Ensure Android TV and server are on same network
4. Check firewall settings

### Display Issues

1. Ensure Android TV is in landscape mode
2. Check screen resolution settings
3. Verify app has proper permissions

### Socket.IO Not Connecting

1. Check backend Socket.IO configuration
2. Verify CORS settings on backend
3. Check network connectivity
4. Review backend logs

## Network Setup

### Find Your Server IP

**Windows:**
```bash
ipconfig
```

**Linux/Mac:**
```bash
ifconfig
```

Look for your local IP (usually starts with 192.168.x.x)

### Backend CORS Configuration

Ensure your backend allows connections from the TV app:

```javascript
// backend/server.js
const cors = require('cors');
app.use(cors({
  origin: '*',  // Or specify TV IP
  credentials: true
}));
```

## Performance Optimization

1. **Refresh Interval**: Adjust `REFRESH_INTERVAL` in config
2. **Queue Limit**: Shows only 6 tickets to prevent overflow
3. **Auto-reconnect**: Socket.IO automatically reconnects
4. **Fallback Polling**: HTTP polling if Socket.IO fails

## Customization

### Colors
Edit the background color in the component:

```typescript
// In the StyleSheet
container: {
  backgroundColor: '#203a43',  // Change this
}
```

### Font Sizes
Adjust font sizes in the StyleSheet for different TV sizes.

### Queue Display Count
Change the number of tickets shown:

```typescript
setWaitingQueue(data.waiting.slice(0, 6));  // Change 6 to desired number
```

## Testing

### Test on Android TV Emulator

1. Open Android Studio
2. Create Android TV virtual device
3. Run: `npm run android`

### Test on Physical Android TV

1. Enable Developer Mode on TV
2. Enable USB Debugging
3. Connect via USB or WiFi
4. Run: `npm run android`

## Production Deployment

### Build APK

```bash
npx expo build:android -t apk
```

### Build AAB (for Play Store)

```bash
npx expo build:android -t app-bundle
```

### Install on TV

1. Transfer APK to TV via USB
2. Use file manager to install
3. Or use ADB: `adb install app.apk`

## Maintenance

### Update Server URL

If server IP changes, update `config/api.ts` and rebuild.

### Monitor Connection

Check the status indicator in the header:
- 🟢 Green = Connected
- 🔴 Red = Disconnected

## Support

For issues or questions, check:
- Backend server logs
- Android TV logcat: `adb logcat`
- Network connectivity
- Socket.IO connection status

## Next Steps

1. Install dependencies
2. Configure server URL
3. Test on emulator
4. Deploy to Android TV
5. Mount TV in visible location
6. Enjoy automated queue display!
