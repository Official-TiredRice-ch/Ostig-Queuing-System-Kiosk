-- Queue Table Schema (Initial Version)
-- Created in: server.js (createBasicTables function)
-- Purpose: Store customer queue entries for the teller system

CREATE TABLE IF NOT EXISTS queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  priority TEXT DEFAULT 'regular',
  status TEXT DEFAULT 'waiting',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  served_at DATETIME
);

-- Migrations Applied:
-- 1. 001-add-service-number.js - Added service_number TEXT field
-- 2. 002-add-phone-number.js - Added phone_number TEXT field

-- Current Schema (after migrations):
CREATE TABLE IF NOT EXISTS queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  priority TEXT DEFAULT 'regular',
  status TEXT DEFAULT 'waiting',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  served_at DATETIME,
  service_number TEXT,
  phone_number TEXT
);

-- Indexes (recommended):
-- CREATE INDEX idx_queue_status ON queue(status);
-- CREATE INDEX idx_queue_priority ON queue(priority);
-- CREATE INDEX idx_queue_created_at ON queue(created_at);

-- Notes:
-- - priority: 'regular' or 'priority'
-- - status: 'waiting', 'serving', 'completed', 'cancelled'
-- - service_number: Auto-generated ticket number (e.g., 'P001', 'R001')
-- - phone_number: Optional customer contact number
