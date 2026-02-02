# Service Status Fix: Changed from 'enabled/disabled' to 'on/off'

## Issue
The service status switch was not working correctly because:
- Frontend was checking for `status === 'on'`
- Backend was using `'enabled'` and `'disabled'`
- This mismatch caused the switch to always show as OFF

## Solution

### 1. Backend Changes (backend/routes/services.js)

**Toggle Route:**
- Changed from: `'enabled' ↔ 'disabled'`
- Changed to: `'on' ↔ 'off'`

**Create Route:**
- Changed default status from `'enabled'` to `'on'`
- Updated response to return `'on'` instead of `'enabled'`

### 2. Frontend Changes

**CreateServicesModal.tsx:**
- Already sending `status: 'on'` ✅
- Updated info text: "Service will be turned ON by default"

**settings.tsx:**
- Switch already checking: `value={s.status === 'on'}` ✅

### 3. Database Update
- Existing services already using 'on' status ✅
- No migration needed

## Status Values

| Old Value | New Value |
|-----------|-----------|
| enabled   | on        |
| disabled  | off       |

## Testing

1. ✅ Create new service → Status is 'on'
2. ✅ Toggle switch OFF → Status changes to 'off'
3. ✅ Toggle switch ON → Status changes to 'on'
4. ✅ Switch displays correct state

## Files Modified

1. `backend/routes/services.js` - Toggle and create routes
2. `admin/components/CreateServicesModal.tsx` - Info text
3. `admin/app/(tabs)/settings.tsx` - Already correct

---

**Fixed:** February 2, 2026
**Status:** ✅ Complete
