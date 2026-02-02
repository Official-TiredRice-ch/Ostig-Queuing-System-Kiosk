# CORS PATCH Method Fix

## Issue
When trying to toggle service status, the browser showed this error:
```
Access to fetch at 'http://192.168.1.27:3000/api/services/3/toggle' 
from origin 'http://192.168.1.27:8081' has been blocked by CORS policy: 
Method PATCH is not allowed by Access-Control-Allow-Methods in preflight response.
```

## Root Cause
The backend CORS configuration only allowed these methods:
- GET
- POST
- PUT
- DELETE

But the toggle service endpoint uses **PATCH** method, which was not allowed.

## Solution

### Updated backend/server.js

**Before:**
```javascript
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**After:**
```javascript
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Additional Fix
- Removed duplicate CORS configuration (there were two identical `app.use(cors(...))` calls)
- Now only one CORS configuration with PATCH method included

## Testing

1. ✅ Backend restarted with new CORS config
2. ✅ PATCH method now allowed
3. ✅ Toggle service status works correctly

## Files Modified

1. `backend/server.js` - Added PATCH to allowed methods, removed duplicate CORS config

---

**Fixed:** February 2, 2026
**Status:** ✅ Complete
