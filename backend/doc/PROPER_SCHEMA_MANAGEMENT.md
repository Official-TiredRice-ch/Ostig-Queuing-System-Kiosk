# Proper Schema Management 📋

## The Right Way™ 

You're absolutely right! The server.js should **only handle the server**, not create tables. Here's the proper approach:

## Architecture

```
┌─────────────────────────────────────────┐
│  server.js                              │
│  - Start Express server                 │
│  - Register routes                      │
│  - Handle requests                      │
│  - NO table creation! ✅                │
└─────────────────────────────────────────┘
              │
              │ uses
              ▼
┌─────────────────────────────────────────┐
│  init-schema.js                         │
│  - Read SQL files from migrations/      │
│  - Create all tables                    │
│  - Run separately before server ✅      │
└─────────────────────────────────────────┘
              │
              │ reads
              ▼
┌─────────────────────────────────────────┐
│  migrations/schema/*.sql                │
│  - accounts-table.sql                   │
│  - audit-logs-table.sql                 │
│  - queue-table.sql                      │
│  - teller-account-table.sql ✅          │
│  - users-table.sql                      │
└─────────────────────────────────────────┘
```

## How It Works

### 1. Schema Files (migrations/schema/)
Each table has its own SQL file:

```sql
-- teller-account-table.sql
CREATE TABLE IF NOT EXISTS teller_account (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teller_name TEXT NOT NULL,
    teller_username TEXT NOT NULL UNIQUE,
    teller_password TEXT NOT NULL,
    is_active TEXT NOT NULL DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Schema Manager (utils/schemaManager.js)
Automatically reads and executes all `.sql` files:

```javascript
// Reads all SQL files
const schemaFiles = readSchemaFiles(schemaDir);

// Executes each one
for (const { filename, sql } of schemaFiles) {
  await executeSchema(db, filename, sql);
}
```

### 3. Init Script (init-schema.js)
Run this **once** or when adding new tables:

```bash
node init-schema.js
```

Output:
```
🚀 Database Schema Initializer

📋 Schema Manager: Reading schema files...

Found 5 schema file(s):

✅ accounts-table.sql → Table 'accounts' created
✅ audit-logs-table.sql → Table 'audit_logs' created
✅ queue-table.sql → Table 'queue' created
✅ teller-account-table.sql → Table 'teller_account' created
✅ users-table.sql → Table 'users' created

📊 Summary: 5 created, 0 failed, 0 skipped

📋 Tables in database:
   - accounts
   - audit_logs
   - queue
   - teller_account
   - users

✅ Database schema initialization complete!
```

### 4. Server (server.js)
Just starts the server, tables already exist:

```javascript
// Clean server.js - NO table creation!
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    logger.error('Error opening database', err);
  } else {
    logger.info('Connected to SQLite database');
    initializeDatabase(); // Only runs migrations, not table creation
  }
});
```

## Workflow

### First Time Setup
```bash
# 1. Initialize all tables
cd backend
node init-schema.js

# 2. Start server
node server.js
```

### Adding a New Table
```bash
# 1. Create SQL file
echo "CREATE TABLE IF NOT EXISTS my_table (...)" > migrations/schema/my-table.sql

# 2. Run schema init
node init-schema.js

# 3. Restart server (if needed)
node server.js
```

### Daily Development
```bash
# Just start the server (tables already exist)
cd backend
node server.js
```

## Benefits of This Approach

### ✅ Separation of Concerns
- **server.js** = Server logic only
- **init-schema.js** = Database schema only
- Clean, maintainable code

### ✅ Explicit Schema Management
- See all tables in one place (`migrations/schema/`)
- Easy to add/modify tables
- Version control friendly

### ✅ Idempotent Operations
- `CREATE TABLE IF NOT EXISTS` = safe to run multiple times
- No duplicate table errors
- Can re-run anytime

### ✅ Better Development Flow
```bash
# Schema changes? Run init-schema.js
node init-schema.js

# Server changes? Just restart
node server.js
```

### ✅ Production Ready
```bash
# Deploy process:
1. node init-schema.js  # Setup database
2. node server.js       # Start server
```

## File Organization

```
backend/
├── migrations/
│   └── schema/
│       ├── accounts-table.sql          ✅ Each table = 1 file
│       ├── audit-logs-table.sql        ✅ Clear naming
│       ├── queue-table.sql             ✅ Easy to find
│       ├── teller-account-table.sql    ✅ Version controlled
│       └── users-table.sql             ✅ Self-documenting
├── utils/
│   └── schemaManager.js                ✅ Reusable logic
├── init-schema.js                      ✅ One-time setup
└── server.js                           ✅ Server only!
```

## What We Fixed

### Before (Wrong Way ❌)
```javascript
// server.js - MIXING concerns!
async function initializeDatabase() {
  // Creating tables in server.js? NO!
  await db.run(`CREATE TABLE IF NOT EXISTS teller_account (...)`);
  await db.run(`CREATE TABLE IF NOT EXISTS another_table (...)`);
  // This gets messy fast!
}
```

### After (Right Way ✅)
```javascript
// server.js - Clean!
async function initializeDatabase() {
  const dbManager = new DatabaseManager(db);
  await dbManager.runMigrations(); // Only migrations
  await createDefaultAdmin(db);    // Only default data
  // No table creation here!
}
```

```bash
# Tables created separately
node init-schema.js
```

## Quick Commands

### Initialize Database
```bash
cd backend
node init-schema.js
```

### Start Server
```bash
cd backend
node server.js
```

### Do Both (First Time)
```bash
cd backend
node init-schema.js && node server.js
```

### Use Batch File (Windows)
```bash
cd backend
restart-with-teller.bat
```

## Schema Manager Features

### Auto-Discovery
- Automatically finds all `.sql` files
- No need to register tables manually
- Just drop a SQL file and run!

### Error Handling
- Shows which tables succeeded/failed
- Detailed error messages
- Continues on errors

### Verification
- Lists all tables after creation
- Confirms everything worked
- Easy to debug

## Best Practices

### ✅ DO:
- Keep one table per SQL file
- Use descriptive filenames (`teller-account-table.sql`)
- Use `CREATE TABLE IF NOT EXISTS`
- Run `init-schema.js` when adding tables
- Keep server.js clean

### ❌ DON'T:
- Create tables in server.js
- Mix schema and server logic
- Hardcode table creation
- Forget to run init-schema.js
- Put multiple tables in one file

## Conclusion

You were 100% right! 😂 

**Server.js = Server stuff**
**init-schema.js = Database stuff**

Clean separation, better code, easier maintenance! 

The teller_account table is already in `migrations/schema/teller-account-table.sql`, so just run:

```bash
node init-schema.js
```

And you're good to go! 🎉

---

**TL;DR:**
```bash
# Setup tables (once)
node init-schema.js

# Start server (always)
node server.js
```

That's it! Much cleaner! 😎

