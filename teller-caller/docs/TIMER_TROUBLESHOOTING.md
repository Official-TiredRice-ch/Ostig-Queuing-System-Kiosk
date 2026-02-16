# Timer Troubleshooting Guide

## Issue: Start Time and Duration Not Showing

### What I Fixed

1. **Improved Timer Logic**
   - Timer now updates immediately when customer is called
   - Fixed useEffect dependencies
   - Removed unnecessary state management

2. **Added Debug Logging**
   - Console logs show when customer is called
   - Timer updates are logged
   - State changes are tracked

3. **Added Debug View**
   - Shows actual state values at bottom of screen (dev mode only)
   - Helps identify if state is updating

### How to Test

1. **Open Developer Console**
   - In Expo: Shake device → "Debug Remote JS"
   - Or check terminal logs

2. **Call a Customer**
   - Tap "Call Regular" or "Call Priority"
   - Watch console for logs:
     ```
     🎯 Customer called: { name: ..., number: ..., service: ... }
     ✅ Serving record created: { id: 1, ... }
     ⏰ Setting start time: 3:45:23 PM
     ✅ State updated - isServing: true, startTime: ...
     ⏱️ Timer effect triggered - isServing: true, startTime: ...
     ✅ Starting timer...
     ⏱️ Duration update: 00:00
     ⏱️ Duration update: 00:01
     ⏱️ Duration update: 00:02
     ```

3. **Check Debug View**
   - Look at bottom of screen (gray bar)
   - Should show: `Debug: isServing=true, startTime=2024-..., duration=00:05`

4. **Check Bottom Status Bar**
   - Should show:
     - Start: 03:45 PM (actual time)
     - Duration: 00:05 (counting up)
     - Serving: T-1 (ticket number)

### Common Issues

#### Issue 1: Backend Not Running
**Symptom**: Error creating serving record
**Solution**: 
```bash
cd backend
node server.js
```

#### Issue 2: Serving Table Doesn't Exist
**Symptom**: Database error in console
**Solution**:
```bash
cd backend
sqlite3 database.db
```
```sql
CREATE TABLE IF NOT EXISTS serving(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER,
    service_by TEXT NOT NULL,
    service_type TEXT NOT NULL,
    service_ticket TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'serving',
    duration INTEGER
);
```

#### Issue 3: State Not Updating
**Symptom**: Debug view shows null values
**Solution**: Check console logs - the callback might not be firing

#### Issue 4: Timer Not Counting
**Symptom**: Duration stays at 00:00
**Solution**: 
- Check console for "Timer effect triggered"
- Verify startTime is set
- Check for JavaScript errors

### What to Look For

**In Console:**
```
✅ Good:
🎯 Customer called
✅ Serving record created
⏰ Setting start time
✅ State updated
⏱️ Timer effect triggered
✅ Starting timer
⏱️ Duration update: 00:01

❌ Bad:
❌ Error creating serving record
❌ Failed to create serving record
```

**On Screen:**
```
✅ Good:
Start: 03:45 PM
Duration: 00:23
Serving: T-1

❌ Bad:
Start: --
Duration: 00:00
Serving: T-1
```

### Debug Checklist

- [ ] Backend server is running
- [ ] Serving table exists in database
- [ ] Console shows "Customer called" when button pressed
- [ ] Console shows "Serving record created"
- [ ] Console shows "Timer effect triggered"
- [ ] Console shows "Duration update" every second
- [ ] Debug view shows isServing=true
- [ ] Debug view shows startTime with date
- [ ] Debug view shows duration counting up
- [ ] Bottom status shows actual start time
- [ ] Bottom status shows duration counting

### If Still Not Working

1. **Reload the app completely**
   - Close and reopen
   - Or press 'r' in Expo terminal

2. **Clear cache**
   ```bash
   cd teller-caller
   npx expo start -c
   ```

3. **Check for errors**
   - Look for red error screens
   - Check console for stack traces

4. **Verify API connection**
   - Make sure backend is accessible
   - Check network logs

### Remove Debug View

Once everything works, remove the debug view:

Find this in index.tsx:
```typescript
{/* Debug Info - Remove this after testing */}
{__DEV__ && (
  <View style={{ padding: 10, backgroundColor: '#f0f0f0' }}>
    <Text style={{ fontSize: 10 }}>Debug: ...</Text>
  </View>
)}
```

Delete or comment it out.