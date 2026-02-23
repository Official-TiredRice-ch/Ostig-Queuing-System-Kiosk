CREATE TABLE IF NOT EXISTS history_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_name TEXT NOT NULL,
    teller_id INTEGER NOT NULL,
    ticket_id INTEGER NOT NULL,
    service_id INTEGER NOT NULL,
    status TEXT NOT NULL
);