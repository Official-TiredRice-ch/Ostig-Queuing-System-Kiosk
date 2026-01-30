-- Users Table Schema
-- Created in: server.js (createBasicTables function)
-- Purpose: Store user information for the system

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
-- CREATE INDEX idx_users_email ON users(email);

-- Notes:
-- - Email must be unique
-- - created_at automatically set to current timestamp
-- - No password field (authentication may be handled separately)
