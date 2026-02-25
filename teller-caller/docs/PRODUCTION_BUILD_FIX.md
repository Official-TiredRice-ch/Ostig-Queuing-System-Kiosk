# Production Build Fixes

## Issues Fixed

### 1. Network Discovery in Production Builds
**Problem**: When building with `npx eas build`, the app couldn't discover the backend server automatically like it did in Expo Go.

**Solution**: 
- Added persistent storage for discovered backend URLs using AsyncStorage
- The app now saves successful backend URLs and tries them first on next launch
- Improved fallback mechanism with health checks before using saved URLs
- Network discovery still works but now caches results for faster subsequent connections

**Files Modified**:
- `teller-caller/config/api.ts` - Added AsyncStorage persistence for backend URLs

### 2. Authentication Bypass
**Problem**: The app was going directly to index.tsx (main screen) instead of showing the login screen first.

**Solution**:
- Implemented proper route protection in `_layout.tsx`
- Added navigation guards that check authentication status before allowing access to protected routes
- Removed `unstable_settings` anchor that wasn't working in production
- Added additional auth check in index.tsx for extra safety

**Files Modified**:
- `teller-caller/app/_layout.tsx` - Added RootLayoutNav wrapper with route protection
- `teller-caller/app/(tabs)/index.tsx` - Added auth check at component level

## How It Works Now

### First Launch
1. App starts at login screen (always)
2. User enters credentials
3. On successful login, app tries to discover backend:
   - First checks if there's a saved URL from previous session
   - Verifies the saved URL still works
   - If not, runs network discovery
   - Saves the discovered URL for next time
4. User is redirected to main screen

### Subsequent Launches
1. App starts at login screen (always requires fresh login)
2. On login, uses saved backend URL (much faster)
3. Falls back to discovery if saved URL doesn't work

## Testing the Build

### Build the App
```bash
cd teller-caller
npx eas build --profile preview --platform android
```

### Install and Test
1. Install the APK on your device
2. Open the app - should show login screen
3. Login with your teller credentials
4. App should discover backend automatically
5. Close and reopen app - should still show login screen
6. Login again - should connect faster using saved URL

## Network Discovery Features

The network discovery now:
- Scans 192.168.1.1-100 range with concurrent connections (30 at a time)
- Tests priority IPs first (192.168.1.100, .1, .10, .2)
- Saves successful URLs for faster reconnection
- Provides manual troubleshooting option if auto-discovery fails
- Shows progress during discovery

## Troubleshooting

If the app still can't connect:
1. Tap "Connection Issues?" on login screen
2. Use the troubleshooting modal to:
   - Test current connection
   - Run network discovery manually
   - Set backend URL manually
   - View connection logs

## Configuration

To change the default backend IP (if auto-discovery fails):
Edit `teller-caller/config/api.ts`:
```typescript
const DEFAULT_IP = '192.168.1.100'; // Change this to your backend IP
const DEFAULT_PORT = 3000;
```

## Security Note

The app now requires login on every launch (no persistent sessions). This is intentional for security in a shared device environment like a teller station.
