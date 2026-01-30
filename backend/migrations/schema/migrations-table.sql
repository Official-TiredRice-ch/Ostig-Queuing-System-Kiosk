-- Migrations Table Schema
-- Created in: utils/database.js (DatabaseManager.createMigrationsTable)
-- Purpose: Track which database migrations have been executed

CREATE TABLE IF NOT EXISTS migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes (recommended):
-- CREATE INDEX idx_migrations_name ON migrations(name);
-- CREATE INDEX idx_migrations_executed_at ON migrations(executed_at);

-- Notes:
-- - This table is automatically created by DatabaseManager
-- - name: The filename of the migration (e.g., '001-add-service-number.js')
-- - executed_at: Timestamp when the migration was run
-- - name must be unique to prevent running the same migration twice
-- - Used by the migration system to track which migrations have been applied
