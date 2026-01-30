# Database Schema Documentation

## 📊 Current Database Structure

**Database File:** `backend/database/teller.db`
**Type:** SQLite 3
**Tables:** 4
**Schema Files:** `backend/migrations/schema/` (SQL reference files)

---

## 📋 Tables Overview

| # | Table Name | Rows | Purpose | Schema File |
|---|------------|------|---------|-------------|
| 1 | accounts | 0 | User accounts | `accounts-table.sql` |
| 2 | migrations | 2 | Migration tracking | `migrations-table.sql` |
| 3 | queue | 0 | Teller queue system | `queue-table.sql` |
| 4 | users | 0 | System users | `users-table.sql` |
| 5 | sqlite_sequence | 3 | SQLite internal (auto-increment) | N/A |

**Note:** Schema files in `migrations/schema/` folder contain the SQL definitions for each table.

---

## 1️⃣ Table: `accounts`

### Purpose
Stores user account information for authentication and user management.

### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY | Unique account ID |
| `name` | TEXT | NOT NULL | User's full name |
| `email` | TEXT | NOT NULL | User's email address |
| `username` | TEXT | - | Login username |
| `password` | TEXT | - | Hashed password |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Account creation date |

### Current Data
- **Rows:** 0 (empty)

### SQL Definition
```sql
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  username TEXT,
  password TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Notes
- ⚠️ No unique constraint on email (should add)
- ⚠️ No role/permission field
- 💡 Consider adding: `role`, `status`, `last_login`

---

## 2️⃣ Table: `migrations`

### Purpose
Tracks which database migrations have been executed.

### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY | Migration ID |
| `name` | TEXT | NOT NULL | Migration file name |
| `executed_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | When migration ran |

### Current Data
- **Rows:** 2 migrations executed

### SQL Definition
```sql
CREATE TABLE migrations (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Executed Migrations
1. `001-add-service-number.js`
2. `002-add-phone-number.js`

---

## 3️⃣ Table: `queue`

### Purpose
Manages the teller queue system for customer service.

### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY | Queue entry ID |
| `customer_name` | TEXT | NOT NULL | Customer's name |
| `service_type` | TEXT | NOT NULL | Type of service requested |
| `priority` | TEXT | DEFAULT 'regular' | Priority level |
| `status` | TEXT | DEFAULT 'waiting' | Current status |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Entry creation time |
| `served_at` | DATETIME | - | When service completed |
| `service_number` | TEXT | - | Queue number (e.g., "T-001") |

### Current Data
- **Rows:** 0 (empty)

### SQL Definition
```sql
CREATE TABLE queue (
  id INTEGER PRIMARY KEY,
  customer_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  priority TEXT DEFAULT 'regular',
  status TEXT DEFAULT 'waiting',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  served_at DATETIME,
  service_number TEXT
);
```

### Service Types
Based on your admin settings, these are the service types:
- `TELLER` (T)
- `SALARY_LOAN` (SL)
- `VERIFICATION` (V)
- `NEW_ACCOUNTS` (NA)
- `MDS` (M)
- `PASSBOOK_UPDATING` (PU)

### Priority Levels
- `regular` - Regular queue
- `priority` - Priority queue (seniors, PWD, pregnant)

### Status Values
- `waiting` - In queue
- `serving` - Being served
- `completed` - Service completed
- `cancelled` - Cancelled

### Notes
- ✅ Has service_number (added via migration)
- 💡 Consider adding: `phone_number`, `teller_id`, `wait_time`

---

## 4️⃣ Table: `sqlite_sequence`

### Purpose
SQLite internal table that tracks auto-increment values.

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `name` | - | Table name |
| `seq` | - | Last sequence number |

### Current Data
- **Rows:** 3 sequences tracked

### Notes
- 🔒 System table (don't modify)
- Automatically managed by SQLite

---

## 🔍 Missing Tables

Based on your admin interface, you might want to add:

### 1. `activity_logs` (For Activity Log feature)
```sql
CREATE TABLE activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL CHECK(action IN ('CREATE', 'UPDATE', 'DELETE')),
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  performed_by TEXT NOT NULL,
  description TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 2. `services` (For Service Settings)
```sql
CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_key TEXT NOT NULL UNIQUE,
  service_name TEXT NOT NULL,
  req_code TEXT NOT NULL,
  prio_code TEXT NOT NULL,
  short_name TEXT NOT NULL,
  enabled INTEGER DEFAULT 1,
  schedule TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 3. `tellers` (For Teller Management)
```sql
CREATE TABLE tellers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 4. `announcements` (For Announcements)
```sql
CREATE TABLE announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message TEXT NOT NULL,
  font_size INTEGER DEFAULT 24,
  font_weight TEXT DEFAULT 'normal',
  font_color TEXT DEFAULT '#FFFFFF',
  bg_color TEXT DEFAULT '#1400A8',
  shadow_color TEXT DEFAULT '#000000',
  enabled INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 5. `settings` (For System Settings)
```sql
CREATE TABLE settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value TEXT,
  category TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📊 Database Statistics

- **Total Tables:** 4 (3 user tables + 1 system table)
- **Total Rows:** 2 (only migrations table has data)
- **Database Size:** ~300 KB
- **Migrations Applied:** 2

---

## 🔧 Recommendations

### Immediate Improvements

1. **Add Indexes**
```sql
-- For queue table
CREATE INDEX idx_queue_status ON queue(status);
CREATE INDEX idx_queue_service_type ON queue(service_type);
CREATE INDEX idx_queue_created_at ON queue(created_at DESC);

-- For accounts table
CREATE UNIQUE INDEX idx_accounts_email ON accounts(email);
CREATE UNIQUE INDEX idx_accounts_username ON accounts(username);
```

2. **Add Missing Columns to accounts**
```sql
ALTER TABLE accounts ADD COLUMN role TEXT DEFAULT 'user';
ALTER TABLE accounts ADD COLUMN status TEXT DEFAULT 'active';
ALTER TABLE accounts ADD COLUMN last_login DATETIME;
```

3. **Add Missing Columns to queue**
```sql
ALTER TABLE queue ADD COLUMN phone_number TEXT;
ALTER TABLE queue ADD COLUMN teller_id INTEGER;
ALTER TABLE queue ADD COLUMN notes TEXT;
```

### Future Enhancements

1. **Add Foreign Keys**
```sql
-- Link queue to tellers
ALTER TABLE queue ADD COLUMN teller_id INTEGER REFERENCES tellers(id);

-- Link activity_logs to accounts
ALTER TABLE activity_logs ADD COLUMN user_id INTEGER REFERENCES accounts(id);
```

2. **Add Timestamps**
```sql
-- Add updated_at to all tables
ALTER TABLE accounts ADD COLUMN updated_at DATETIME;
ALTER TABLE queue ADD COLUMN updated_at DATETIME;
```

---

## 🛠️ How to Inspect Database

### Method 1: Use the Script
```bash
cd backend
node inspect-database.js
```

### Method 2: Use DB Browser
1. Download DB Browser for SQLite
2. Open `backend/database/teller.db`
3. Browse tables visually

### Method 3: SQLite Command Line
```bash
cd backend/database
sqlite3 teller.db
.tables
.schema table_name
```

---

## 📝 Notes

- Database is currently mostly empty (0 rows in main tables)
- Only migrations table has data (2 migrations executed)
- Ready for data population
- Consider adding the missing tables for full admin functionality

---

**Last Updated:** January 28, 2026
**Generated by:** `inspect-database.js`


---

## 📁 Schema Reference Files

All table schemas are documented in SQL files located in `backend/migrations/schema/`:

| File | Table | Created In | Status |
|------|-------|------------|--------|
| `users-table.sql` | users | server.js | ✅ Active |
| `queue-table.sql` | queue | server.js | ✅ Active (modified by migrations) |
| `accounts-table.sql` | accounts | Unknown | ⚠️ Exists but not in code |
| `migrations-table.sql` | migrations | utils/database.js | ✅ Active |

### How to Use Schema Files

1. **Reference**: Check schema files to see exact table structure
2. **Documentation**: Each file includes notes about the table purpose and usage
3. **Planning**: Use as reference when creating new migrations
4. **Version Control**: Track schema changes over time

### Creating New Tables

When adding a new table:
1. Create a migration file in `backend/migrations/`
2. Add the schema SQL file in `backend/migrations/schema/`
3. Update this document with the new table information
4. Run `node inspect-database.js` to verify

See `HOW_TO_CREATE_TABLES.md` and `DATABASE_BEST_PRACTICES.md` for detailed guides.

---
