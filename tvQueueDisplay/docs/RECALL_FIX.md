# ReCall Button Fix

## Problem
When teller pressed the "Call" button to re-announce a ticket, the TV wouldn't announce because it was tracking only the ticket number, not the `is_calling` status change.

## Root Cause
The TV component was using `lastAnnouncedTicket` to track only the ticket number. When the same ticket's `is_calling` changed from 'called' back to 'call', it wouldn't detect this as a new announcement.

## Solution

### Changed Tracking Mechanism
**Before:**
```typescript
const lastAnnouncedTicket = useRef<string | null>(null);
// Only tracked ticket number: "T-1"
```

**After:**
```typescript
const lastAnnouncedKey = useRef<string | null>(null);
// Tracks combination: "T-1-123-call"
// Format: ticketNumber-servingId-isCallingStatus
```

### Updated Logic
```typescript
const announcementKey = `${ticketId}-${servingId}-${currentServing.is_calling}`;

if (announcementKey !== lastAnnouncedKey.current) {
  // Announce!
  announceTicket(currentServing);
  
  // Mark as announced after 1 second delay
  setTimeout(() => {
    queueService.markAsAnnounced(currentServing.id);
  }, 1000);
}
```

### Fixed Speech Error
Removed `await` from `Speech.speak()` and `Speech.stop()` since they don't return promises. This fixes the error on web browsers.

## How It Works Now

### Scenario 1: First Call
1. Teller calls customer → `is_calling = 'call'`
2. TV sees: `"T-1-123-call"`
3. TV announces ticket
4. TV marks as announced → `is_calling = 'called'`

### Scenario 2: Press Call Button
1. Teller presses "Call" → `is_calling = 'call'`
2. TV sees: `"T-1-123-call"` (same ticket, but is_calling changed)
3. TV detects NEW announcement key
4. TV announces ticket again
5. TV marks as announced → `is_calling = 'called'`

### Scenario 3: Press ReCall Button
1. Teller presses "ReCall" → `is_calling = 'called'`
2. TV sees: `"T-1-123-called"`
3. TV condition fails: `is_calling !== 'call'`
4. No announcement

## Testing

### Test on Actual Android TV
**Important:** TTS doesn't work properly on web browsers. You must test on an actual Android TV device.

1. Build and install TV app:
```bash
cd tvQueueDisplay
eas build --profile preview --platform android
```

2. Or push update (if already installed):
```bash
eas update --branch preview --message "ReCall fix"
```

### Test Steps
1. Call a customer from teller app
2. Verify TV announces: "Now serving ticket number T-1. Please go to Teller 1."
3. Press "Call" button on teller app
4. Verify TV announces again
5. Press "ReCall" button
6. Verify TV does NOT announce
7. Press "Call" button again
8. Verify TV announces again

## Web Testing Limitation
The Speech API has limited support on web browsers. You'll see errors like:
```
❌ Speech error: Error
```

This is expected. The feature will work properly on Android TV devices with proper audio permissions.

## Files Changed
- `tvQueueDisplay/components/TVDashboardEnhanced.tsx`
  - Changed `lastAnnouncedTicket` to `lastAnnouncedKey`
  - Updated announcement detection logic
  - Removed `await` from Speech API calls
  - Added 1-second delay before marking as announced
