# How to Create Database Tables

## 📍 Where to Create Tables

You have **2 main options** for creating database tables:

### Option 1: In `server.js` (Simple Tables)
**Location:** `backend/server.js`
**Best for:** Basic tables that don't change often

### Option 2: Using Migrations (Recommended)
**Location:** `backend/migrations/`
**Best for:** Tables that need versioning and updates

### 📁 Schema Documentation
**Location:** `backend/migrations/schema/`
**Purpose:** SQL reference files for all tables (for documentation and future reference)

---

## 🎯 Option 1: Create in server.js

### Where to Add
Open `backend/server.js` and find the `createBasicTables()` function around line 50.

### Example - Add Activity Log Table

```javascript
function createBasicTables() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Existing tables...
      db.run(`CREATE TABLE IF NOT EXISTS users (...)`);
      db.run(`CREATE TABLE IF NOT EXISTS queue (...)`);

      // ADD YOUR NEW TABLE HERE:
      db.run(`CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action TEXT NOT NULL,
        table_name TEXT NOT NULL,
        record_id TEXT NOT NULL,
        performed_by TEXT NOT NULL,
        description TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // More tables...
      db.run(`CREATE TABLE IF NOT EXISTS another_table (...)`, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Basic tables created');
          resolve();
        }
      });
    });
  });
}
```

### Steps:
1. Open `backend/server.js`
2. Find `createBasicTables()` function
3. Add your `CREATE TABLE` statement
4. Restart the server

---

## 🎯 Option 2: Using Migrations (Recommended)

### Why Use Migrations?
- ✅ Version control for database changes
- ✅ Easy to update existing tables
- ✅ Can be rolled back if needed
- ✅ Better for team collaboration

### Where to Create
**Location:** `backend/migrations/`

### Example - Create Activity Log Migration

**File:** `backend/migrations/003-add-activity-logs.js`

```javascript
module.exports = {
  up: (db) => {
    return new Promise((resolve, reject) => {
      db.run(`
        CREATE TABLE IF NOT EXISTS activity_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          action TEXT NOT NULL,
          table_name TEXT NOT NULL,
          record_id TEXT NOT NULL,
          performed_by TEXT NOT NULL,
          description TEXT,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
        else {
          console.log('Activity logs table created');
          resolve();
        }
      });
    });
  },

  down: (db) => {
    return new Promise((resolve, reject) => {
      db.run('DROP TABLE IF EXISTS activity_logs', (err) => {
        if (err) reject(err);
        else {
          console.log('Activity logs table dropped');
          resolve();
        }
      });
    });
  }
};
```

### Steps:
1. Create new file in `backend/migrations/`
2. Name it with number prefix: `003-add-activity-logs.js`
3. Add `up` (create) and `down` (rollback) functions
4. Restart server - migration runs automatically!

---

## 📋 Complete Example: Activity Log Table

### Step-by-Step Guide

#### 1. Create Migration File
**File:** `backend/migrations/003-add-activity-logs.js`

```javascript
module.exports = {
  up: (db) => {
    return new Promise((resolve, reject) => {
      db.run(`
        CREATE TABLE IF NOT EXISTS activity_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          action TEXT NOT NULL CHECK(action IN ('CREATE', 'UPDATE', 'DELETE')),
          table_name TEXT NOT NULL,
          record_id TEXT NOT NULL,
          performed_by TEXT NOT NULL,
          description TEXT,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console.error('Error creating activity_logs table:', err);
          reject(err);
        } else {
          console.log('✅ Activity logs table created successfully');
          resolve();
        }
      });
    });
  },

  down: (db) => {
    return new Promise((resolve, reject) => {
      db.run('DROP TABLE IF EXISTS activity_logs', (err) => {
        if (err) {
          console.error('Error dropping activity_logs table:', err);
          reject(err);
        } else {
          console.log('✅ Activity logs table dropped');
          resolve();
        }
      });
    });
  }
};
```

#### 2. Create API Route
**File:** `backend/routes/activity-logs.js`

```javascript
const express = require('express');
const router = express.Router();

// Get all activity logs
router.get('/', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT * FROM activity_logs 
    ORDER BY timestamp DESC 
    LIMIT 50
  `, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Create activity log
router.post('/', (req, res) => {
  const db = req.app.locals.db;
  const { action, table_name, record_id, performed_by, description } = req.body;
  
  db.run(`
    INSERT INTO activity_logs (action, table_name, record_id, performed_by, description)
    VALUES (?, ?, ?, ?, ?)
  `, [action, table_name, record_id, performed_by, description], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID });
  });
});

module.exports = router;
```

#### 3. Register Route in server.js
**File:** `backend/server.js`

```javascript
// Add with other routes
const activityLogsRoutes = require('./routes/activity-logs');
app.use('/api/activity-logs', activityLogsRoutes);
```

#### 4. Use in Admin Frontend
**File:** `admin/app/(tabs)/settings.tsx`

```typescript
// Replace hardcoded data with API call
useEffect(() => {
  fetch('http://localhost:3000/api/activity-logs')
    .then(res => res.json())
    .then(data => setActivityLogs(data))
    .catch(err => console.error('Error fetching logs:', err));
}, []);
```

---

## 🗂️ Current Database Structure

### Existing Tables
Your project currently has these tables:

1. **users** - User accounts
   ```sql
   CREATE TABLE users (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     email TEXT UNIQUE NOT NULL,
     created_at DATETIME DEFAULT CURRENT_TIMESTAMP
   )
   ```

2. **queue** - Teller queue system
   ```sql
   CREATE TABLE queue (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     customer_name TEXT NOT NULL,
     service_type TEXT NOT NULL,
     priority TEXT DEFAULT 'regular',
     status TEXT DEFAULT 'waiting',
     service_number INTEGER,
     phone_number TEXT,
     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
     served_at DATETIME
   )
   ```

### Database Location
**File:** `backend/database/teller.db`

---

## 🛠️ Common Table Patterns

### 1. Simple Table
```sql
CREATE TABLE table_name (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### 2. Table with Foreign Key
```sql
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  total REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
)
```

### 3. Table with Constraints
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  price REAL NOT NULL CHECK(price > 0),
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

---

## 📝 Quick Reference

### Create Table Checklist
- [ ] Decide: server.js or migration?
- [ ] Define table structure (columns, types, constraints)
- [ ] Create the table (in server.js or migration file)
- [ ] Create API routes (optional)
- [ ] Test with sample data
- [ ] Connect to frontend (optional)

### File Locations
```
backend/
├── server.js              # Option 1: Add in createBasicTables()
├── migrations/            # Option 2: Create migration file
│   ├── 001-add-service-number.js
│   ├── 002-add-phone-number.js
│   └── 003-your-new-table.js  ← Create here
├── routes/                # API routes for your table
│   └── your-table.js      ← Create here
└── database/
    └── teller.db          # SQLite database file
```

---

## 🎯 Recommendation

**For Activity Logs Table:**
Use **Option 2 (Migrations)** because:
- ✅ Better organization
- ✅ Easy to update later
- ✅ Can add indexes or modify columns
- ✅ Professional approach

**Quick Start:**
1. Create `backend/migrations/003-add-activity-logs.js`
2. Copy the migration code from above
3. Restart server
4. Table is created automatically!

---

**Need help creating a specific table? Just tell me what columns you need!** 🚀


---

## 📁 Schema Documentation Files

### Purpose
After creating a table, document its schema in `backend/migrations/schema/` for future reference.

### Why Document Schemas?
- 📝 **Documentation**: Easy reference for table structure
- 🔍 **Discovery**: New developers can quickly understand the database
- 📊 **Planning**: Use as reference when creating migrations
- 🕐 **History**: Track how tables evolve over time

### How to Create Schema Files

#### Step 1: Create the SQL File
**Location:** `backend/migrations/schema/your-table-name.sql`

**Example:** `backend/migrations/schema/activity-logs-table.sql`

```sql
-- Activity Logs Table Schema
-- Created in: migrations/003-add-activity-logs.js
-- Purpose: Track all database changes and user actions

CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL CHECK(action IN ('CREATE', 'UPDATE', 'DELETE')),
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  performed_by TEXT NOT NULL,
  description TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes (recommended):
-- CREATE INDEX idx_activity_logs_timestamp ON activity_logs(timestamp DESC);
-- CREATE INDEX idx_activity_logs_table ON activity_logs(table_name);
-- CREATE INDEX idx_activity_logs_action ON activity_logs(action);

-- Notes:
-- - action: Must be 'CREATE', 'UPDATE', or 'DELETE'
-- - table_name: Which table was affected
-- - record_id: ID of the affected record
-- - performed_by: Username or user ID who performed the action
-- - description: Human-readable description of the change
```

#### Step 2: Update DATABASE_SCHEMA.md
Add your new table to the tables overview section.

#### Step 3: Update schema/README.md
Add a reference to your new schema file.

### Existing Schema Files

Current schema files in `backend/migrations/schema/`:

| File | Table | Status |
|------|-------|--------|
| `users-table.sql` | users | ✅ Documented |
| `queue-table.sql` | queue | ✅ Documented |
| `accounts-table.sql` | accounts | ✅ Documented |
| `migrations-table.sql` | migrations | ✅ Documented |

### Schema File Template

```sql
-- [Table Name] Table Schema
-- Created in: [server.js or migration file name]
-- Purpose: [Brief description of what this table stores]

CREATE TABLE IF NOT EXISTS table_name (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Add your columns here
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes (recommended):
-- CREATE INDEX idx_table_column ON table_name(column);

-- Notes:
-- - Add any important notes about the table
-- - Document constraints and business rules
-- - List related tables or foreign keys
```

---

## 🔄 Complete Workflow

When creating a new table, follow this workflow:

1. **Plan** - Decide what columns you need
2. **Create** - Use server.js or migrations to create the table
3. **Document** - Add schema file to `migrations/schema/`
4. **Verify** - Run `node inspect-database.js` to confirm
5. **Update** - Update `DATABASE_SCHEMA.md` with new table info
6. **Test** - Add sample data and test queries

---
