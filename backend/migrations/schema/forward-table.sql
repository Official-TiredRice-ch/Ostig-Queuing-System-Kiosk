CREATE TABLE IF NOT EXISTS forward_service (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    forward_by TEXT NOT NULL,
    service_id INTEGER, 
    service_ticket TEXT NOT NULL,
    service_type TEXT NOT NULL,
    message TEXT NOT NULL,
    group_by TEXT NOT NULL,
    waiting_time Timestamp,
    forwarded_at DATETIME

);