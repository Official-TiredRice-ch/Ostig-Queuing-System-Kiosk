CREATE TABLE IF NOT EXISTS held_service (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    held_by TEXT NOT NULL,
    service_name TEXT NOT NULL,
    service_ticket TEXT NOT NULL,
    serve_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    waiting_time Timestamp,
    status TEXT NOT NULL DEFAULT held,

);