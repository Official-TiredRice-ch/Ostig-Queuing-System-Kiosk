# 🔍 Debug Steps if v1.5.0 Still Fails

## Quick Test First

After installing v1.5.0, try logging in. If it fails, follow these steps:

## Step 1: Enable USB Debugging on Phone

1. Go to Settings → About Phone
2. Tap "Build Number" 7 times (enables Developer Options)
3. Go back → Developer Options
4. Enable "USB Debugging"

## Step 2: Connect Phone to Computer

1. Connect phone via USB cable
2. Phone will ask "Allow USB debugging?" → Tap "Allow"
3. On computer, run:
   ```bash
   adb devices
   ```
4. Should show your device

## Step 3: Watch Logs While Testing

1. Start watching logs:
   ```bash
   adb logcat -c
   adb logcat | findstr /i "network\|fetch\|connection\|http"
   ```

2. On phone, open app and try to login

3. Watch the logs - they will show the EXACT error

## Common Errors and Solutions

### Error: "Cleartext HTTP traffic not permitted"
**Solution**: The build didn't apply the config properly
- Make sure you're using v1.5.0
- Try: `npx expo prebuild --clean` then rebuild

### Error: "Connection refused"
**Solution**: Backend not accessible
- Check backend is running
- Check firewall settings
- Try from another device

### Error: "Network request failed"
**Solution**: Network isolation
- Router might block device-to-device
- Try mobile hotspot instead
- Check WiFi settings

### Error: "Unable to resolve host"
**Solution**: DNS issue
- Use IP address, not hostname
- Make sure IP is correct (192.168.1.20)

## Step 4: Try Alternative Network

If your WiFi router blocks device-to-device communication:

1. Create mobile hotspot from another phone
2. Connect computer to hotspot
3. Connect test phone to hotspot
4. Check new IP: `ipconfig`
5. Update app with new IP
6. Rebuild and test

## Step 5: Nuclear Option - HTTPS

If HTTP absolutely won't work, we can use HTTPS:

### Quick HTTPS Setup:

1. Install mkcert:
   ```bash
   choco install mkcert
   ```

2. Generate certificate:
   ```bash
   mkcert -install
   mkcert 192.168.1.20 localhost
   ```

3. Update backend to use HTTPS (I can help with this)

4. Update app to use HTTPS URLs

5. Rebuild

## What to Share if You Need More Help

If none of this works, share:

1. The adb logcat output (the exact error)
2. Android version (Settings → About Phone)
3. Phone model
4. Router model/brand
5. Whether mobile hotspot works

## Most Likely Solution

The v1.5.0 build with `expo-build-properties` should work! This plugin is specifically designed to solve the cleartext traffic issue at the deepest Android level.

If it doesn't work, the adb logs will tell us exactly why, and we can fix it from there.

---

**Remember**: Your phone browser CAN access the backend, so the network is fine. It's just Android being extra protective of the app. The v1.5.0 build should override that protection. 🛡️
