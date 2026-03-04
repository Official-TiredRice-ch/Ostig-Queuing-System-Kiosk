# TTS Not Working - Troubleshooting Guide

## Problem
TV shows the ticket but no sound/announcement is heard.

## Checklist

### 1. Check if you built the app with new permissions
The audio permissions were added to `app.json`. You MUST rebuild the app, not just update.

```bash
cd tvQueueDisplay
eas build --profile preview --platform android
```

**Note:** `eas update` will NOT add the permissions. You need a full rebuild.

### 2. Check TV Volume
- Make sure TV volume is not muted
- Check TV audio settings
- Try playing a video on the TV to confirm audio works

### 3. Check Android TV Permissions
After installing the app:
1. Go to TV Settings → Apps → tvQueueDisplay
2. Check Permissions
3. Make sure these are granted:
   - Microphone (for RECORD_AUDIO)
   - Audio settings (for MODIFY_AUDIO_SETTINGS)

### 4. Check Console Logs
Connect to the TV and check logs:

**If you have adb:**
```bash
adb connect [TV_IP]:5555
adb logcat | grep -E "Announcing|Speech|TTS|is_calling"
```

**Look for these logs:**
- `🔍 Checking serving data:` - Shows if data is being received
- `🎯 Announcement check:` - Shows if announcement logic is triggered
- `🎫 New announcement detected:` - Confirms announcement will happen
- `📢 Announcing:` - Shows the message being spoken
- `✅ Announcement completed` - Confirms speech finished
- `❌ Speech error:` - Shows if there's an error

### 5. Check is_calling Value
The TV only announces when `is_calling = 'call'`.

**Check backend database:**
```bash
cd backend
node
```

```javascript
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

db.all('SELECT id, service_ticket, service_by, is_calling, status FROM serving ORDER BY created_at DESC LIMIT 5', (err, rows) => {
  console.table(rows);
});
```

**Expected output:**
```
id | service_ticket | service_by | is_calling | status
1  | T-1           | Teller 1   | call       | serving
```

If `is_calling` is `null` or `'called'`, the TV won't announce.

### 6. Test Speech Manually
Create a test button in the TV app to verify Speech works:

```typescript
import * as Speech from 'expo-speech';

// Add this button somewhere
<TouchableOpacity onPress={() => {
  console.log('Testing speech...');
  Speech.speak('This is a test announcement', {
    language: 'en-US',
    onDone: () => console.log('Test done'),
    onError: (e) => console.error('Test error:', e),
  });
}}>
  <Text>Test Speech</Text>
</TouchableOpacity>
```

If this doesn't work, the issue is with expo-speech or device permissions.

### 7. Check App Version
Make sure you're running the latest build with TTS features:

**In app.json:**
```json
"version": "1.4.0"
```

**Check installed version on TV:**
Settings → Apps → tvQueueDisplay → App info

### 8. Verify expo-speech Installation
```bash
cd tvQueueDisplay
npm list expo-speech
```

Should show: `expo-speech@14.0.8` or similar

If not installed:
```bash
npm install expo-speech
eas build --profile preview --platform android
```

## Common Issues

### Issue: "Speech error: Error"
**Cause:** Testing on web browser or emulator
**Solution:** Test on actual Android TV device

### Issue: No logs appearing
**Cause:** App not connected or using old build
**Solution:** Rebuild and reinstall the app

### Issue: is_calling is always 'called' or null
**Cause:** Backend not setting 'call' when creating serving
**Solution:** Check backend/routes/serving.js POST endpoint

### Issue: Announcement happens but no sound
**Cause:** Missing audio permissions or TV audio issue
**Solution:** 
1. Rebuild app with permissions
2. Grant permissions in TV settings
3. Check TV volume and audio output

## Quick Test Flow

1. **Call a customer from teller app**
2. **Check TV display** - Does ticket show? ✓
3. **Check console logs** - Do you see "🎫 New announcement detected"?
4. **Check console logs** - Do you see "📢 Announcing: Now serving..."?
5. **Check console logs** - Do you see "✅ Announcement completed" or "❌ Speech error"?
6. **Listen** - Do you hear the announcement?

If you see the logs but no sound:
- Check TV volume
- Check app permissions
- Rebuild app with audio permissions

If you don't see the logs:
- Check `is_calling` value in database
- Check TV is fetching data (look for "🔍 Checking serving data")
- Check network connection

## Need More Help?

Share these logs:
1. Console output from TV app (look for 🔍 🎯 🎫 📢 emojis)
2. Database query result for serving table
3. App version from TV settings
4. Whether you rebuilt the app or just updated
