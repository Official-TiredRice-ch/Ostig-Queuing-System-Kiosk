# TTS Announcement Flow

## Overview
The TV Queue Display announces tickets using text-to-speech based on the `is_calling` column in the `serving` table.

## is_calling States
- `'call'` - Ticket should be announced by TV
- `'called'` - Ticket has been announced (TV stops announcing)
- `null` - No announcement

## Flow Diagram

### 1. Customer Called (Auto Call / Call Regular / Call Priority)
```
Teller presses button
    ↓
Backend creates serving record with is_calling = 'call'
    ↓
TV fetches serving data
    ↓
TV sees is_calling = 'call'
    ↓
TV announces: "Now serving ticket number [TICKET]. Please go to Teller [NUMBER]."
    ↓
TV updates is_calling = 'called'
    ↓
TV continues displaying ticket but won't announce again
```

### 2. Call Button (Manual Control)
```
Teller presses "Call" button
    ↓
App sets is_calling = 'call'
    ↓
TV announces ticket
    ↓
TV updates is_calling = 'called'
    ↓
Button changes to "ReCall"
```

### 3. ReCall Button
```
Teller presses "ReCall" button
    ↓
App sets is_calling = 'called'
    ↓
TV stops announcing (already 'called')
    ↓
Alert shows: "🔇 TV announcement stopped"
```

## Implementation Details

### Backend (backend/routes/serving.js)
- **POST /api/serving**: Creates serving with `is_calling = 'call'`
- **PUT /api/serving/:id**: Accepts `is_calling` field for updates

### Teller Caller App (teller-caller)

#### servingService.ts
- `updateIsCalling(id, 'call' | 'called' | null)` - Updates is_calling status

#### index.tsx - handleStart()
- First press (Call): Sets `is_calling = 'call'` → Triggers TV announcement
- Second press (ReCall): Sets `is_calling = 'called'` → Stops TV announcement

#### Automatic Announcements
These actions automatically create serving records with `is_calling = 'call'`:
1. **Auto Call** (`handleAutoCall`)
2. **Call from Services** (Regular/Priority buttons)
3. **Call from Held** (Resume held customer)
4. **Call from Forwarded** (Resume forwarded customer)
5. **Call from Waiting** (Call waiting customer)

### TV Display (tvQueueDisplay)

#### queueService.ts
- `getCurrentServing()` - Includes `is_calling` field
- `markAsAnnounced(servingId)` - Updates `is_calling` to 'called'

#### TVDashboardEnhanced.tsx
- Monitors `currentServing.is_calling`
- Only announces when `is_calling === 'call'`
- Automatically calls `markAsAnnounced()` after speaking
- Prevents duplicate announcements using `lastAnnouncedTicket` ref

## User Experience

### Teller's Perspective
1. Call customer → TV announces automatically
2. Press "Call" button → TV announces again
3. Press "ReCall" → TV stops announcing
4. Customer can still see their ticket on TV

### Customer's Perspective
1. Hears announcement: "Now serving ticket number PT-1. Please go to Teller 1."
2. Sees ticket displayed on TV screen
3. Goes to the correct teller counter

## Testing Checklist
- [ ] Auto Call triggers TV announcement
- [ ] Call Regular/Priority triggers TV announcement
- [ ] Call button triggers TV announcement
- [ ] ReCall button stops TV announcement
- [ ] TV only announces once per ticket
- [ ] TV continues displaying ticket after announcement
- [ ] Multiple tellers can call different customers simultaneously
- [ ] Announcements don't overlap or duplicate

## Troubleshooting

### TV Not Announcing
1. Check TV app has audio permissions (MODIFY_AUDIO_SETTINGS, RECORD_AUDIO)
2. Verify TV volume is not muted
3. Check backend is setting `is_calling = 'call'` when creating serving
4. Verify TV is fetching serving data successfully

### Duplicate Announcements
1. Check `lastAnnouncedTicket` ref is working
2. Verify TV is calling `markAsAnnounced()` after speaking
3. Check backend is updating `is_calling` to 'called'

### Announcement Not Stopping
1. Verify ReCall button is setting `is_calling = 'called'`
2. Check TV is respecting `is_calling !== 'call'` condition
3. Verify backend PUT endpoint is accepting `is_calling` field
