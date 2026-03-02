# 📺 TV Queue Display - Build Guide with Text-to-Speech

## What's New in v1.1.0

### 🔊 Text-to-Speech Announcements
When a teller calls a customer, the TV will automatically announce:
> "Now serving ticket number PT-1. Please go to Teller 1."

### Features Added:
- ✅ Automatic voice announcements for new tickets
- ✅ Visual "ANNOUNCING" indicator when speaking
- ✅ Smart detection (only announces new tickets, not repeats)
- ✅ Clear, slow speech for better understanding
- ✅ Extracts teller number from service_by field

## How It Works

1. **Teller calls customer** (from teller-caller app)
2. **Backend updates serving table**
3. **TV detects new serving ticket** (polls every 2 seconds)
4. **TV announces ticket** via text-to-speech
5. **Visual indicator shows** "🔊 ANNOUNCING"

## Build for Android TV

### Prerequisites
- Backend server running at `192.168.1.20:3000`
- Android TV or Android TV Box
- Same WiFi network as backend

### Build Command

```bash
cd tvQueueDisplay
npx eas build --profile preview --platform android
```

### Installation on Android TV

1. **Enable Developer Options on TV:**
   - Go to Settings → About
   - Click "Build" 7 times
   - Go back → Developer Options
   - Enable "USB Debugging"
   - Enable "Install from Unknown Sources"

2. **Transfer APK to TV:**
   - Option A: USB drive
   - Option B: Network transfer (adb)
   - Option C: Download directly on TV browser

3. **Install APK:**
   - Use file manager on TV
   - Navigate to APK file
   - Click to install

## Configuration

### Update Backend IP (if needed)

Edit `tvQueueDisplay/config/api.ts`:
```typescript
BASE_URL: 'http://192.168.1.20:3000',  // Your backend IP
```

### Adjust Refresh Rate

```typescript
REFRESH_INTERVAL: 2000,  // Check for new tickets every 2 seconds
```

Faster = more responsive announcements
Slower = less network traffic

### Customize Speech Settings

Edit `TVDashboardEnhanced.tsx`:
```typescript
await Speech.speak(message, {
  language: 'en-US',
  pitch: 1.0,        // Voice pitch (0.5 - 2.0)
  rate: 0.85,        // Speech speed (0.5 - 2.0)
  volume: 1.0,       // Volume (0.0 - 1.0)
});
```

## Testing

### Test on Computer First

```bash
cd tvQueueDisplay
npx expo start
```

Press `w` for web or scan QR code with Expo Go.

### Test Text-to-Speech

1. Open TV display
2. From teller-caller app, call a customer
3. TV should:
   - Show new ticket
   - Display "🔊 ANNOUNCING" badge
   - Speak the announcement
   - Badge disappears when done

### Test Announcement Message

The announcement format:
```
"Now serving ticket number [TICKET]. Please go to Teller [NUMBER]."
```

Examples:
- "Now serving ticket number PT-1. Please go to Teller 1."
- "Now serving ticket number C-5. Please go to Teller 2."
- "Now serving ticket number L-3. Please go to Teller 3."

## Troubleshooting

### No Sound on TV

1. **Check TV volume** - make sure it's not muted
2. **Check app permissions** - allow audio permissions
3. **Test with headphones** - verify audio works
4. **Check TV audio settings** - ensure correct output

### Announcements Not Working

1. **Check console logs:**
   ```bash
   adb logcat | findstr "Announcing"
   ```

2. **Verify serving data:**
   - Open `http://192.168.1.20:3000/api/serving`
   - Should show current serving ticket

3. **Check refresh rate:**
   - Might be too slow to detect changes
   - Try reducing REFRESH_INTERVAL to 1000ms

### Repeated Announcements

The app tracks last announced ticket to prevent repeats.
If you're hearing repeats:
- Check if ticket IDs are changing
- Verify lastAnnouncedTicket ref is working

### Connection Issues

Same as teller-caller app:
1. Both devices on same WiFi
2. Backend running at correct IP
3. Firewall allows connections
4. Test in browser: `http://192.168.1.20:3000/health`

## Android TV Specific Settings

### Landscape Mode

The app is designed for landscape (TV) display.
If it shows in portrait, add to app.json:
```json
"orientation": "landscape"
```

### TV Banner

The app includes a TV banner for Android TV launcher.
Located at: `assets/images/tv-banner.png`

### TV-Optimized UI

- Large fonts for readability from distance
- High contrast colors
- Minimal interactions (auto-refresh)
- Full-screen display

## Network Configuration

The app includes:
- ✅ `usesCleartextTraffic: true` (allows HTTP)
- ✅ `expo-build-properties` plugin (build-level config)
- ✅ WiFi permissions
- ✅ Network state permissions

## Advanced: Multiple TVs

To run multiple TV displays:

1. Build once
2. Install on all TVs
3. All TVs connect to same backend
4. All TVs show same queue
5. All TVs announce simultaneously

For different announcements per TV:
- Modify to filter by teller/service
- Add TV ID configuration
- Update backend to support TV-specific data

## Performance Tips

### Optimize for 24/7 Operation

1. **Disable sleep mode** on TV
2. **Set static IP** for TV (router settings)
3. **Use wired ethernet** if possible (more stable)
4. **Monitor memory usage** (restart daily if needed)

### Reduce Network Load

```typescript
REFRESH_INTERVAL: 3000,  // 3 seconds instead of 2
```

Only if you don't need instant announcements.

## What's Included

- ✅ Text-to-speech announcements
- ✅ Visual speaking indicator
- ✅ Smart duplicate detection
- ✅ Android TV optimized
- ✅ Network security configured
- ✅ Auto-refresh every 2 seconds
- ✅ Large, readable UI
- ✅ Live status indicator

## Build Summary

```bash
# Install dependencies (if needed)
cd tvQueueDisplay
npm install

# Build for Android TV
npx eas build --profile preview --platform android

# Wait for build to complete
# Download APK
# Install on Android TV
# Enjoy automatic announcements! 🎉
```

---

**Version**: 1.1.0
**Features**: Text-to-Speech, Android TV Support, Auto-Refresh
**Backend**: 192.168.1.20:3000
