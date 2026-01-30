// Script to inspect database tables and columns
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'teller.db');
const db = new sqlite3.Database(dbPath);

console.log('\n========================================');
console.log('📊 DATABASE INSPECTION');
console.log('========================================\n');
console.log(`Database: ${dbPath}\n`);

// Get all tables
db.all(`
  SELECT name FROM sqlite_master 
  WHERE type='table' 
  ORDER BY name
`, [], (err, tables) => {
  if (err) {
    console.error('Error getting tables:', err);
    db.close();
    return;
  }

  console.log(`Found ${tables.length} table(s):\n`);

  let processed = 0;

  tables.forEach((table, index) => {
    console.log(`\n${index + 1}. TABLE: ${table.name}`);
    console.log('─'.repeat(50));

    // Get table info (columns)
    db.all(`PRAGMA table_info(${table.name})`, [], (err, columns) => {
      if (err) {
        console.error(`Error getting columns for ${table.name}:`, err);
      } else {
        console.log('\nColumns:');
        columns.forEach(col => {
          const pk = col.pk ? ' [PRIMARY KEY]' : '';
          const notNull = col.notnull ? ' NOT NULL' : '';
          const defaultVal = col.dflt_value ? ` DEFAULT ${col.dflt_value}` : '';
          console.log(`  - ${col.name}: ${col.type}${pk}${notNull}${defaultVal}`);
        });

        // Get row count
        db.get(`SELECT COUNT(*) as count FROM ${table.name}`, [], (err, result) => {
          if (err) {
            console.error(`Error counting rows in ${table.name}:`, err);
          } else {
            console.log(`\nTotal rows: ${result.count}`);
          }

          processed++;
          if (processed === tables.length) {
            console.log('\n========================================');
            console.log('✅ Inspection complete!');
            console.log('========================================\n');
            db.close();
          }
        });
      }
    });
  });

  if (tables.length === 0) {
    console.log('No tables found in database.');
    db.close();
  }
});
