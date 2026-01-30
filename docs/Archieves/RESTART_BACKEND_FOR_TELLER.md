# Restart Backend for Teller Routes 🔄

## The Proper Way™

You're absolutely right! Server.js should only handle the server, not create tables. Here's the clean approach:

## Quick Fix

### Option 1: Use the Batch File (Easiest)
```bash
cd backend
restart-with-teller.bat
```

This will:
1. Stop any running Node processes
2. Run `init-schema.js` to create all tables from SQL files
3. Start the backend server

### Option 2: Manual Steps (Recommended)

#### Step 1: Initialize Database Schema
```bash
cd backend
node init-schema.js
```

You should see:
```
🚀 Database Schema Initializer

✅ accounts-table.sql → Table 'accounts' created
✅ audit-logs-table.sql → Table 'audit_logs' created
✅ queue-table.sql → Table 'queue' created
✅ teller-account-table.sql → Table 'teller_account' created ← NEW!
✅ users-table.sql → Table 'users' created

📊 Summary: 5 created, 0 failed, 0 skipped
✅ Database schema initialization complete!
```

#### Step 2: Start Backend Server
```bash
node server.js
```

You should see:
```
Connected to SQLite database
Database initialization completed
Server running on http://localhost:3000
```

## How It Works

### The Clean Architecture 🏗️

```
migrations/schema/teller-account-table.sql  ← Table definition
            ↓
    node init-schema.js                     ← Creates tables
            ↓
    node server.js                          ← Starts server
```

### Why This Is Better

✅ **Separation of Concerns**
- `server.js` = Server only (routes, middleware, etc.)
- `init-schema.js` = Database schema only (tables, structure)
- Clean, maintainable code!

✅ **Easy to Add Tables**
1. Create `my-table.sql` in `migrations/schema/`
2. Run `node init-schema.js`
3. Done! No server.js changes needed!

✅ **Version Control Friendly**
- All tables in SQL files
- Easy to see what changed
- Git-friendly diffs

## Verify It's Working

### Test 1: Check Tables Were Created
```bash
cd backend
node init-schema.js
```

Look for:
```
✅ teller-account-table.sql → Table 'teller_account' created
```

### Test 2: Check Server is Running
```bash
node server.js
```

Then open browser:
```
http://localhost:3000/api/teller
```

Should return:
```json
[]
```

### Test 3: Create a Teller
1. Open Settings page in admin app
2. Click "Add Teller"
3. Fill in form
4. Click "Create Teller"
5. Success! 🎉

## File Structure

```
backend/
├── migrations/
│   └── schema/
│       ├── teller-account-table.sql    ← Your table definition
│       ├── accounts-table.sql
│       ├── audit-logs-table.sql
│       └── ...
├── init-schema.js                      ← Run this to create tables
└── server.js                           ← Run this to start server
```

## What We Fixed

### Before ❌
```javascript
// server.js - WRONG! Mixing concerns
async function initializeDatabase() {
  await db.run(`CREATE TABLE teller_account (...)`); // NO!
}
```

### After ✅
```sql
-- migrations/schema/teller-account-table.sql - RIGHT!
CREATE TABLE IF NOT EXISTS teller_account (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teller_name TEXT NOT NULL,
    ...
);
```

```javascript
// server.js - Clean!
async function initializeDatabase() {
  await dbManager.runMigrations(); // Only migrations
  // No table creation here!
}
```

## Daily Workflow

### First Time / Adding New Tables
```bash
cd backend
node init-schema.js    # Create/update tables
node server.js         # Start server
```

### Regular Development
```bash
cd backend
node server.js         # Just start server (tables already exist)
```

## Common Issues

### Issue: "Not found" Error
**Cause:** Server not running or routes not loaded
**Solution:** 
```bash
cd backend
node server.js
```

### Issue: "Table doesn't exist"
**Cause:** Schema not initialized
**Solution:**
```bash
cd backend
node init-schema.js
```

### Issue: "EADDRINUSE"
**Cause:** Port 3000 already in use
**Solution:**
```bash
taskkill /F /IM node.exe
```

## Documentation

For more details, see:
- `backend/doc/PROPER_SCHEMA_MANAGEMENT.md` - Full explanation
- `backend/doc/HOW_TO_CREATE_TABLES.md` - Table creation guide
- `backend/migrations/schema/README.md` - Schema directory info

---

## TL;DR

```bash
# Setup (first time or when adding tables)
cd backend
node init-schema.js

# Start server (always)
node server.js
```

That's it! Clean separation of concerns! 😎

**Server.js = Server stuff**
**init-schema.js = Database stuff**

Much better! Hahahaha! 😂

