# Announcement System Fixes

## Issues Fixed

### 1. Resume from Held Doesn't Announce
**Problem:** When resuming a held customer, the TV doesn't announce the ticket.

**Solution:**
- Added `is_calling = 'call'` when resuming from held
- TV will now announce when customer is resumed

**Files Changed:**
- `teller-caller/components/held.tsx`
  - Added `await servingService.updateIsCalling(customer.serving_id, 'call');`
  - Alert now shows "🔊 TV will announce this ticket"

### 2. Resume Allowed While Already Serving
**Problem:** Could resume a held customer even when already serving another customer.

**Solution:**
- Added `isServing` prop to HeldComponent
- Check `isServing` before allowing resume
- Show alert if already serving

**Files Changed:**
- `teller-caller/components/held.tsx`
  - Added `isServing` prop
  - Check before resuming
- `teller-caller/app/(tabs)/index.tsx`
  - Pass `isServing` prop to HeldComponent

### 3. Call Button Announcement
**Status:** Should be working

**How it works:**
1. Press "Call" button → Sets `is_calling = 'call'`
2. TV fetches data every 3 seconds
3. TV sees `is_calling = 'call'` → Announces
4. TV sets `is_calling = 'called'` after announcing
5. Press "Call" again → Sets back to 'call' → TV announces again

**If not working, check:**
- TV is fetching data (check console logs)
- Backend is updating `is_calling` properly
- TV refresh interval (3 seconds by default)

## Current Announcement Status

### ✅ Working
- Auto Call → Announces
- Call Regular/Priority → Announces
- Resume from Held → Announces (FIXED)

### ⚠️ To Test
- Call button (should work, needs testing)
- ReCall button (should work, needs testing)

## Testing Checklist

1. **Auto Call**
   - [ ] Press Auto Call
   - [ ] Hear announcement on TV
   - [ ] Ticket displays on TV

2. **Call Regular/Priority**
   - [ ] Press Call Regular or Call Priority
   - [ ] Hear announcement on TV
   - [ ] Ticket displays on TV

3. **Resume from Held**
   - [ ] Hold a customer
   - [ ] Go to Held tab
   - [ ] Press Resume
   - [ ] Hear announcement on TV
   - [ ] Service resumes

4. **Call Button**
   - [ ] Call a customer
   - [ ] Press "Call" button
   - [ ] Wait 3-5 seconds
   - [ ] Hear announcement on TV

5. **Already Serving Check**
   - [ ] Serve a customer
   - [ ] Try to resume another held customer
   - [ ] Should show "Already Serving" alert
   - [ ] Should NOT allow resume

## Troubleshooting

### Call Button Not Announcing
1. Check backend logs - is `is_calling` being set to 'call'?
2. Check TV console - is it fetching the new data?
3. Wait 3-5 seconds after pressing Call (TV refresh interval)
4. Check if `is_calling` is being set back to 'called' too quickly

### Resume Not Announcing
1. Check if `updateIsCalling` is being called
2. Check backend logs for `is_calling` updates
3. Verify TV is fetching data

### Multiple Announcements
1. Check if `is_calling` is being set multiple times
2. Verify TV's `lastAnnouncedKey` is working
3. Check TV's 5-second delay before marking as 'called'

## Next Steps

If Call button still doesn't announce:
1. Increase TV refresh interval check frequency
2. Add immediate fetch after pressing Call button
3. Add visual indicator on teller app when announcement is triggered
