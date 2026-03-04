# 🔍 Automatic Network Discovery Feature

## What's New in v1.2.0

The TV Queue Display now automatically discovers your backend server! No more manual IP configuration needed.

## How It Works

```
App starts → Check saved URL → Test if working → Use it
                    ↓ (if not working)
              Try auto-discovery → Scan network → Find server → Save URL
                    ↓ (if not found)
              Use fallback IP (192.168.1.20:3000)
```

### Smart Discovery Process:

1. **Check Saved URL** (instant if it works)
   - Looks for previously discovered URL in storage
   - Tests if it's still reachable
   - Uses it if working

2. **Priority IPs First** (2-3 seconds)
   - Tests common IPs: 192.168.1.20, .100, .1, .10
   - Tests ports: 3000, 3001, 8000, 8080, 5000
   - 20 concurrent connections for speed

3. **Full Network Scan** (if needed, 10-15 seconds)
   - Scans 192.168.1.1-255
   - Smart ordering (likely IPs first)
   - Parallel scanning

4. **Fallback** (if all fails)
   - Uses default: 192.168.1.20:3000
   - Still tries to connect

## Benefits

### ✅ Zero Configuration
- No need to manually enter IP address
- Works out of the box
- Automatically adapts to network changes

### ✅ Persistent Connection
- Saves discovered URL
- Instant reconnection on next launch
- Only re-scans if saved URL fails

### ✅ Network Resilience
- Handles IP changes automatically
- Recovers from network issues
- Falls back gracefully

### ✅ Fast & Efficient
- Cached URL = instant connection
- Priority IPs tested first
- Parallel scanning for speed

## Console Logs

You'll see these messages:

```
🚀 TV: Initializing API...
📱 TV: Using saved backend URL: http://192.168.1.20:3000
✅ TV: API initialized with: http://192.168.1.20:3000
```

Or if discovering:

```
🔍 TV: Attempting to discover backend server...
📡 Scanning 192.168.1.1 to 192.168.1.255
🎯 Testing priority IPs...
✅ Found backend server at: http://192.168.1.20:3000
✅ TV: Backend discovered and saved: http://192.168.1.20:3000
```

## Configuration

### Change Default Fallback IP

Edit `tvQueueDisplay/config/api.ts`:

```typescript
const DEFAULT_IP = '192.168.1.20';  // Your backend IP
const DEFAULT_PORT = 3000;
```

### Adjust Discovery Settings

Edit `tvQueueDisplay/utils/networkDiscovery.ts`:

```typescript
// Scan range
const IP_START = 1;
const IP_END = 255;

// Timeout per IP
const NETWORK_TIMEOUT = 2000;  // 2 seconds

// Concurrent scans
const CONCURRENT_SCANS = 20;  // Test 20 IPs at once
```

### Priority IPs

The app tests these IPs first:

```typescript
const priorityIPs = [
  '192.168.1.20',   // Your actual IP
  '192.168.1.100',  // Common backend IP
  '192.168.1.1',    // Router
  '192.168.1.10',   // Common static IP
];
```

Add your backend IP to this list for faster discovery!

## Manual Override

If you need to manually set the backend URL:

```typescript
import { setManualBackendURL } from './config/api';

// Set manual URL
await setManualBackendURL('http://192.168.1.50:3000');
```

## Reset Discovery

To force re-discovery:

```typescript
import { resetAPICache } from './config/api';

// Clear saved URL and force re-discovery
await resetAPICache();
```

## Troubleshooting

### Discovery Takes Too Long

1. **Add your IP to priority list:**
   Edit `utils/networkDiscovery.ts` and add your IP to `priorityIPs`

2. **Reduce scan range:**
   ```typescript
   const IP_END = 100;  // Instead of 255
   ```

3. **Increase timeout:**
   ```typescript
   const NETWORK_TIMEOUT = 3000;  // 3 seconds
   ```

### Discovery Fails

1. **Check backend is running:**
   ```bash
   node backend/server.js
   ```

2. **Check IP range:**
   - Run `ipconfig` on backend computer
   - Make sure IP is in 192.168.1.x range
   - If different (e.g., 192.168.0.x), update `TARGET_IP_RANGE`

3. **Check firewall:**
   - Backend must allow incoming connections
   - Port 3000 must be open

4. **Test manually:**
   - Open browser on TV
   - Go to `http://192.168.1.20:3000/health`
   - Should see `{"status":"OK"}`

### Saved URL Not Working

The app automatically detects this and re-discovers.
But you can manually reset:

```typescript
await resetAPICache();
```

## Performance

### First Launch (No Saved URL)
- Priority IPs: 2-3 seconds
- Full scan: 10-15 seconds (if needed)

### Subsequent Launches (Saved URL)
- Instant (< 1 second)
- Only re-scans if saved URL fails

### Network Traffic
- Minimal: Only health check requests
- Efficient: Parallel scanning
- Smart: Caches successful URL

## Comparison with Teller-Caller App

Both apps use the same discovery logic:

| Feature | Teller-Caller | TV Display |
|---------|---------------|------------|
| Auto-discovery | ✅ | ✅ |
| Saved URL | ✅ | ✅ |
| Priority IPs | ✅ | ✅ |
| Full scan | ✅ | ✅ |
| Manual override | ✅ | ✅ |
| Fallback | ✅ | ✅ |

## Technical Details

### Storage
- Uses AsyncStorage to save discovered URL
- Key: `@tv_backend_url`
- Persists across app restarts

### Discovery Algorithm
1. Test saved URL (if exists)
2. Test priority IPs (4 IPs × 5 ports = 20 tests)
3. Test remaining IPs (251 IPs × 5 ports = 1255 tests)
4. All tests run in parallel batches of 20
5. Returns first successful URL

### Health Check
- Endpoint: `/health`
- Method: GET
- Expected: `{"status":"OK"}`
- Timeout: 2 seconds per IP

## Build with Auto-Discovery

```bash
cd tvQueueDisplay
npx eas build --profile preview --platform android
```

The built APK will automatically discover your backend!

## What's Included

- ✅ Automatic network discovery
- ✅ Persistent URL storage
- ✅ Smart priority testing
- ✅ Parallel scanning
- ✅ Graceful fallback
- ✅ Manual override option
- ✅ Reset capability
- ✅ Detailed logging

---

**Version**: 1.2.0
**Features**: Auto-Discovery + Text-to-Speech + Android TV
**No Configuration Needed!** 🎉
