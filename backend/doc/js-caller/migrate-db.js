const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'teller.db');
const db = new sqlite3.Database(dbPath);

console.log('Starting database migration...');

db.serialize(() => {
  // Check if service_number column exists
  db.all("PRAGMA table_info(queue)", (err, columns) => {
    if (err) {
      console.error('Error checking table info:', err);
      return;
    }
    
    console.log('Current columns:', columns.map(col => col.name));
    
    const hasServiceNumber = columns.some(col => col.name === 'service_number');
    
    if (!hasServiceNumber) {
      console.log('Adding service_number column...');
      db.run("ALTER TABLE queue ADD COLUMN service_number TEXT DEFAULT ''", (alterErr) => {
        if (alterErr) {
          console.error('Error adding column:', alterErr);
        } else {
          console.log('✅ service_number column added successfully');
        }
        db.close();
      });
    } else {
      console.log('✅ service_number column already exists');
      db.close();
    }
  });
});