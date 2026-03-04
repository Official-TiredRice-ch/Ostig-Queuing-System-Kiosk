CREATE TABLE IF NOT EXISTS serving(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER,
    service_by TEXT NOT NULL,
    service_type TEXT NOT NULL,
    service_ticket TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT serving,
    duration timestamp,
    call_rec TEXT,
    is_calling TEXT
);