# Database Schema Management

This document explains how to manage database tables using the automated schema system.

## Overview

The schema management system automatically creates database tables from SQL files stored in `backend/migrations/schema/`. This keeps your database structure organized and version-controlled.

## Directory Structure

```
backend/
├── migrations/
│   └── schema/
│       ├── accounts-table.sql      # Admin accounts table
│       ├── audit-logs-table.sql    # Audit logging table
│       ├── queue-table.sql         # Queue management table
│       ├── users-table.sql         # Users table
│       └── README.md               # Schema documentation
├── utils/
│   └── schemaManager.js            # Schema management utility
└── init-schema.js                  # Schema initialization script
```

## How It Works

1. **SQL Files**: Each table has its own `.sql` file in `migrations/schema/`
2. **Auto-Detection**: The system automatically finds all `.sql` files
3. **Execution**: Each SQL file is executed to create its table
4. **Verification**: The system verifies all tables were created successfully

## Usage

### Initialize All Tables

Run this command to create all tables from schema files:

```bash
node backend/init-schema.js
```

**Output Example:**
```
🚀 Database Schema Initializer

Database: backend/database/teller.db
Schema Directory: backend/migrations/schema
==================================================

📋 Schema Manager: Reading schema files...

Found 4 schema file(s):

✅ accounts-table.sql → Table 'accounts' created
✅ audit-logs-table.sql → Table 'audit_logs' created
✅ queue-table.sql → Table 'queue' created
✅ users-table.sql → Table 'users' created

==================================================
📊 Summary: 4 created, 0 failed, 0 skipped
==================================================

📋 Tables in database:
   - accounts
   - audit_logs
   - queue
   - users

✅ Database schema initialization complete!
```

### Add a New Table

1. **Create SQL File**: Add a new `.sql` file in `migrations/schema/`
   ```sql
   -- Example: my-new-table.sql
   CREATE TABLE IF NOT EXISTS my_table(
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       name TEXT NOT NULL,
       created_at DATETIME DEFAULT CURRENT_TIMESTAMP
   );
   ```

2. **Run Initialization**: Execute the schema script
   ```bash
   node backend/init-schema.js
   ```

3. **Done!** Your new table is created automatically

## SQL File Format

### Required Format

```sql
-- Comments are allowed and will be ignored
-- Use CREATE TABLE IF NOT EXISTS to avoid errors

CREATE TABLE IF NOT EXISTS table_name(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    column1 TEXT NOT NULL,
    column2 INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Best Practices

1. **Use IF NOT EXISTS**: Prevents errors if table already exists
2. **Add Comments**: Explain what the table is for
3. **Primary Key**: Always include an `id` column
4. **Timestamps**: Add `created_at` and `updated_at` columns
5. **NOT NULL**: Specify which columns are required

### Example: Good SQL File

```sql
-- User accounts table
-- Stores admin and user account information

CREATE TABLE IF NOT EXISTS accounts(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Troubleshooting

### Table Already Exists

**Error**: `table X already exists`

**Solution**: Use `CREATE TABLE IF NOT EXISTS` in your SQL file

### SQL Syntax Error

**Error**: `near "X": syntax error`

**Solution**: Check your SQL syntax. Common issues:
- Missing commas between columns
- Missing semicolon at the end
- Invalid data types

### File Not Found

**Error**: `No SQL schema files found`

**Solution**: 
- Check that `.sql` files are in `backend/migrations/schema/`
- Ensure files have `.sql` extension
- Don't put SQL in subdirectories

## Integration with Server

To automatically create tables when the server starts, add this to `server.js`:

```javascript
const { createAllTables } = require('./utils/schemaManager');
const path = require('path');

// After database connection
const schemaDir = path.join(__dirname, 'migrations', 'schema');
createAllTables(db, schemaDir)
  .then(() => console.log('✅ Database schema initialized'))
  .catch(err => console.error('❌ Schema initialization failed:', err));
```

## Verification

### Check Tables Exist

```bash
node backend/manage-database.js schema
```

### View Table Data

```bash
node backend/manage-database.js data table_name
```

### Inspect Database Directly

Use SQLite browser or command line:
```bash
sqlite3 backend/database/teller.db
.tables
.schema table_name
```

## Related Files

- `backend/utils/schemaManager.js` - Core schema management logic
- `backend/init-schema.js` - CLI tool for initializing schema
- `backend/migrations/schema/` - SQL schema files directory
- `backend/manage-database.js` - Database management tool

## Tips

1. **Version Control**: Always commit `.sql` files to git
2. **Backup First**: Backup database before running schema changes
3. **Test Locally**: Test schema changes on local database first
4. **Document Changes**: Add comments explaining table purpose
5. **Consistent Naming**: Use snake_case for table and column names

## Need Help?

- Check `backend/migrations/schema/README.md` for schema documentation
- See `backend/doc/HOW_TO_CREATE_TABLES.md` for detailed examples
- Review existing `.sql` files for reference patterns
