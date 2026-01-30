
-- audit logs for history of log in and deleting 

CREATE TABLE IF NOT EXISTS audit_logs(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action_taken TEXT NOT NULL,
    table_changes TEXT NOT NULL,
    record_id INTEGER NOT NULL,
    perform_by TEXT NOT NULL,
    description TEXT NOT NULL,
    date_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);