# TTS Permission & is_calling Feature Fix

## Problem
1. Text-to-speech not working on TV (missing audio permissions)
2. Need to control when announcements happen using `is_calling` column

## Solution

### 1. Added Audio Permissions (app.json)
Added required Android permissions for TTS:
- `android.permission.MODIFY_AUDIO_SETTINGS`
- `android.permission.RECORD_AUDIO`

**Note:** This requires a new build with `eas build`

### 2. Implemented is_calling Logic

#### Database Column
The `serving` table has an `is_calling` column with 3 states:
- `'call'` - Ticket should be announced (set when teller calls customer)
- `'called'` - Ticket has been announced (set by TV after announcement)
- `null` - No announcement needed

#### Backend Changes (backend/routes/serving.js)
- POST: Creates serving record with `is_calling = 'call'`
- PUT: Accepts `is_calling` field for updates

#### TV Display Changes
1. **queueService.ts**: 
   - Added `is_calling` field to QueueTicket interface
   - Added `markAsAnnounced()` method to update `is_calling` to 'called'
   - Includes `is_calling` in getCurrentServing() response

2. **TVDashboardEnhanced.tsx**:
   - Only announces when `is_calling === 'call'`
   - Automatically marks ticket as announced after speaking
   - Prevents duplicate announcements

## How It Works

1. Teller calls customer → Backend creates serving record with `is_calling = 'call'`
2. TV fetches serving data → Sees `is_calling = 'call'`
3. TV announces ticket → Updates `is_calling = 'called'`
4. TV continues to display ticket but won't announce again
5. When ticket is completed/cancelled → Record is removed or status changes

## Deployment

### Backend
```bash
# Restart backend to apply changes
cd backend
npm start
```

### TV Display
```bash
cd tvQueueDisplay

# Build new version (required for permission changes)
eas build --profile preview --platform android

# After installing new build, future code updates can use:
eas update --branch preview --message "TTS logic updates"
```

## Testing
1. Install new TV build with audio permissions
2. Use teller-caller app to call a customer
3. TV should announce: "Now serving ticket number [TICKET]. Please go to Teller [NUMBER]."
4. Check backend logs to confirm `is_calling` changed from 'call' to 'called'
5. Verify ticket is not announced again
