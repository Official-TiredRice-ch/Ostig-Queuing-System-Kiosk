# Rebuild Instructions for Teller Caller App

## What Was Fixed

Your production build had two major issues that have now been resolved:

1. **Network Discovery Not Working** - The app couldn't find your backend server
2. **Authentication Bypass** - The app went straight to the main screen instead of login

## Rebuild the App

```bash
cd teller-caller
npx eas build --profile preview --platform android
```

## What Changed

### Network Discovery (config/api.ts)
- Now saves discovered backend URLs to device storage
- Reuses saved URLs on next launch (much faster)
- Still falls back to auto-discovery if saved URL doesn't work
- Better error handling and timeout management

### Authentication (app/_layout.tsx)
- Proper route protection added
- App always starts at login screen
- Can't access main screens without logging in first
- Works correctly in production builds

### Additional Safety (app/(tabs)/index.tsx)
- Extra auth check at component level
- Shows alert if session expires

## Testing Checklist

After installing the new build:

- [ ] App opens to login screen (not main screen)
- [ ] Can login with teller credentials
- [ ] Backend connection works automatically
- [ ] Can see services and queue data
- [ ] Close app and reopen - should show login again
- [ ] Second login should be faster (using saved URL)

## If Connection Still Fails

1. Tap "Connection Issues?" on login screen
2. Try "Discover Network" button
3. Or manually enter your backend IP address
4. Make sure backend server is running on 192.168.1.100:3000

## Default Backend Configuration

If auto-discovery doesn't work, the app falls back to:
- IP: 192.168.1.100
- Port: 3000

To change this, edit `teller-caller/config/api.ts` lines 7-8.

## Need Help?

Check `teller-caller/docs/PRODUCTION_BUILD_FIX.md` for detailed technical information.
