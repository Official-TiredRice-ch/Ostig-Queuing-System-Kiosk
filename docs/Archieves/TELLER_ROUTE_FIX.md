# Teller Route Fix - Database Access Issue ✅

## Problem
The teller route was failing with "Failed to fetch tellers" because it was trying to use `getDb()` which doesn't exist in the codebase.

## Root Cause
```javascript
// WRONG - getDb() doesn't exist!
const { getDb } = require('../utils/database');
const db = getDb();
```

The `database.js` utility only exports `DatabaseManager` class, not a `getDb()` function.

## Solution
Use `req.app.locals.db` like all other routes do:

```javascript
// CORRECT - Use req.app.locals.db
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  // ...
});
```

## What Was Fixed

### 1. Removed Invalid Import
```javascript
// Before ❌
const { getDb } = require('../utils/database');

// After ✅
// No import needed - use req.app.locals.db
```

### 2. Added Helper Functions
Since sqlite3 uses callbacks, added promise wrappers:

```javascript
function dbAll(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function dbRun(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function dbGet(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}
```

### 3. Updated All Routes
- GET / - List tellers
- POST / - Create teller
- PUT /:id - Update teller
- DELETE /:id - Delete teller

All now use `req.app.locals.db` and the helper functions.

## How to Restart

### Step 1: Stop Backend
```bash
Ctrl + C
```

Or:
```bash
taskkill /F /IM node.exe
```

### Step 2: Initialize Schema (First Time)
```bash
cd backend
node init-schema.js
```

### Step 3: Start Backend
```bash
node server.js
```

## Test It Works

### Test 1: Check Route
```bash
curl http://192.168.1.13:3000/api/teller
```

Should return:
```json
[]
```

### Test 2: Create Teller
Open admin app → Settings → Click "Add Teller" → Fill form → Success!

## Files Fixed
- ✅ `backend/routes/teller.js` - Fixed database access

## Why This Happened
The teller route was created based on a pattern that doesn't exist in this codebase. Other routes (admin, audit-logs) all use `req.app.locals.db`, which is set in server.js:

```javascript
// server.js
app.locals.db = db;
```

This makes the database available to all routes via `req.app.locals.db`.

---

**Status:** ✅ Fixed
**Date:** January 30, 2026
**Issue:** Database access error
**Solution:** Use req.app.locals.db instead of getDb()

