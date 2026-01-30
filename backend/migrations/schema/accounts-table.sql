-- Accounts Table Schema
-- Created: Unknown (exists in database but not found in code)
-- Purpose: Store admin user accounts for authentication

-- Current Schema (from database inspection):
CREATE TABLE IF NOT EXISTS accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  username TEXT,
  password TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes (recommended):
-- CREATE UNIQUE INDEX idx_accounts_email ON accounts(email);
-- CREATE UNIQUE INDEX idx_accounts_username ON accounts(username);

-- Notes:
-- - This table exists in the database but is not created in server.js
-- - May have been created manually or through a migration that was removed
-- - Used for admin authentication in the admin dashboard
-- - Password should be hashed (bcrypt recommended)
-- - Currently has 0 rows (no accounts created yet)
-- 
-- TODO:
-- - Add this table creation to server.js or create a migration
-- - Add password hashing before storing
-- - Add role/permissions field for access control
-- - Consider adding last_login timestamp
-- - Add email verification status
