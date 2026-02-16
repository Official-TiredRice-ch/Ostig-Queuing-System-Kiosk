# Serving Tracking - Setup Guide

## Quick Setup

### 1. Restart Backend Server
The new serving routes need to be loaded.

```bash
cd backend
# Stop current server (Ctrl+C)
node server.js
```

Or use the restart script:
```bash
cd backend
restart-server.bat
```

### 2. Verify Serving Table Exists
The `serving` table should already be created from your schema. Verify:

```bash
# In backend directory
sqlite3 database.db
```

```sql
-- Check if table exists
.tables

-- View table structure
.schema serving

-- Should show:
-- CREATE TABLE IF NOT EXISTS serving(
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     service_id INTEGER,
--     service_by TEXT NOT NULL,
--     service_type TEXT NOT NULL,
--     service_ticket TEXT NOT NULL,
--     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
--     status TEXT DEFAULT 'serving',
--     duration INTEGER
-- );
```

### 3. Test Backend API
```bash
cd test-scripts
node test-serving-api.js
```

Expected output:
```
✅ Created: { id: 1, message: 'Serving record created', ... }
✅ Current serving: [{ id: 1, status: 'serving', ... }]
✅ Completed: { message: 'Serving record updated', duration: 3 }
✅ All serving records: [{ id: 1, status: 'completed', duration: 3 }]
✅ Statistics: { total: 1, currently_serving: 0, completed: 1, avg_duration: 3 }
```

### 4. Launch Teller-Caller App
```bash
cd teller-caller
npm start
# or
npx expo start
```

### 5. Test the Flow

**Step-by-Step Test:**

1. **Add Queue Data** (if needed):
   ```bash
   cd test-scripts
   node add-sample-queue-data.js
   ```

2. **Open Teller-Caller App**
   - Should see services with queue counts

3. **Call a Customer**:
   - Tap "Call Regular" or "Call Priority"
   - Observe bottom status bar:
     - ✅ Start time appears (e.g., "03:45 PM")
     - ✅ Duration starts counting (00:01, 00:02...)
     - ✅ Status shows "Serving: C001"

4. **Wait a Few Seconds**
   - Watch duration increment

5. **Complete Service**:
   - Tap "Complete Service" in the alert
   - Observe:
     - ✅ Start resets to "--"
     - ✅ Duration resets to "00:00"
     - ✅ Status returns to "Ready to serve"

6. **Verify Database**:
   ```bash
   cd backend
   sqlite3 database.db
   ```
   
   ```sql
   SELECT * FROM serving ORDER BY created_at DESC LIMIT 5;
   ```
   
   Should show your completed service with duration!

## Troubleshooting

### Issue: "Cannot POST /api/serving"
**Solution**: Backend server not restarted. Stop and start again.

### Issue: Duration not counting
**Solution**: Check browser console for errors. Make sure `startTime` is being set.

### Issue: Database error
**Solution**: Verify serving table exists:
```sql
.tables
.schema serving
```

### Issue: Start time shows "--"
**Solution**: This is normal when not serving. Call a customer to see the time.

## What You Should See

### Before Calling Customer
```
┌────────────────────────────────────────────────────────────┐
│  ▶ Start: --  │  ⏱ Duration: 00:00  │  ✓ Ready to serve  │
└────────────────────────────────────────────────────────────┘
```

### While Serving
```
┌────────────────────────────────────────────────────────────┐
│  ▶ Start: 03:45 PM  │  ⏱ Duration: 00:23  │  👤 Serving: C001  │
└────────────────────────────────────────────────────────────┘
```

### After Completing
```
┌────────────────────────────────────────────────────────────┐
│  ▶ Start: --  │  ⏱ Duration: 00:00  │  ✓ Ready to serve  │
└────────────────────────────────────────────────────────────┘
```

## Success Checklist

- [ ] Backend server restarted
- [ ] Serving table exists in database
- [ ] Test script passes
- [ ] Teller-caller app launches
- [ ] Can call customers
- [ ] Start time appears when calling
- [ ] Duration counts up
- [ ] Status shows "Serving: [ticket]"
- [ ] Complete button works
- [ ] Status resets to "Ready to serve"
- [ ] Database has serving records

## Next Steps

Once everything works:
- Add more queue data for testing
- Try calling multiple customers in sequence
- Check serving statistics in database
- Monitor performance metrics

Enjoy your fully functional serving tracking system! 🎉