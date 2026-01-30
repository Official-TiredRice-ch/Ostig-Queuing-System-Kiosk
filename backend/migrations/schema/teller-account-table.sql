

CREATE TABLE IF NOT EXISTS teller_account (
    id INTEGER PRIMARY KEY AUTOINCREMENT ,
    teller_name TEXT NOT NULL,
    teller_username TEXT NOT NULL,
    teller_password TEXT NOT NULL,
    is_active TEXT NOT NULL DEFAULT Active,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);