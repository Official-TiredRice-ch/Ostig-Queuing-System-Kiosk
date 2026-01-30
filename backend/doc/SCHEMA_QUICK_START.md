# Schema Management - Quick Start

## 🚀 Initialize All Tables

```bash
node backend/init-schema.js
```

This automatically creates all tables from SQL files in `backend/migrations/schema/`

## ✨ Add a New Table

1. Create a new `.sql` file in `backend/migrations/schema/`
2. Write your CREATE TABLE statement
3. Run `node backend/init-schema.js`

**Example:**

```sql
-- my-table.sql
CREATE TABLE IF NOT EXISTS my_table(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 📋 View All Tables

```bash
node backend/manage-database.js schema
```

## 📖 Full Documentation

See `backend/doc/SCHEMA_MANAGEMENT.md` for complete guide

## 🎯 Current Tables

- `accounts` - Admin user accounts
- `audit_logs` - Activity logging
- `queue` - Queue management
- `users` - System users
- `migrations` - Migration tracking

---

**That's it!** The system handles everything automatically. Just add SQL files and run the init script.
