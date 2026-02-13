#!/usr/bin/env node

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const DatabaseManager = require('../../utils/database');

console.log('🔧 Fixing database schema...\n');

// Database setup
const dbPath = path.join(__dirname, 'database', 'teller.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening database:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Connected to SQLite database');
    fixDatabase();
  }
});

async function fixDatabase() {
  try {
    const dbManager = new DatabaseManager(db);
    
    console.log('📋 Current queue table structure:');
    const currentColumns = await dbManager.getTableInfo('queue');
    currentColumns.forEach(col => {
      console.log(`  - ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.dflt_value ? `DEFAULT ${col.dflt_value}` : ''}`);
    });
    
    console.log('\n🔄 Running migrations...');
    await dbManager.runMigrations();
    
    console.log('\n📋 Updated queue table structure:');
    const updatedColumns = await dbManager.getTableInfo('queue');
    updatedColumns.forEach(col => {
      console.log(`  - ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.dflt_value ? `DEFAULT ${col.dflt_value}` : ''}`);
    });
    
    // Test the database
    console.log('\n🧪 Testing database operations...');
    
    // Test insert with service_number
    db.run(`INSERT INTO queue (customer_name, service_type, service_number, priority) VALUES (?, ?, ?, ?)`, 
      ['Test Customer', 'Test Service', 'T001', 'regular'], 
      function(err) {
        if (err) {
          console.error('❌ Test insert failed:', err.message);
        } else {
          console.log('✅ Test insert successful, ID:', this.lastID);
          
          // Clean up test data
          db.run('DELETE FROM queue WHERE id = ?', [this.lastID], (deleteErr) => {
            if (deleteErr) {
              console.error('⚠️ Failed to clean up test data:', deleteErr.message);
            } else {
              console.log('✅ Test data cleaned up');
            }
            
            console.log('\n🎉 Database fix completed successfully!');
            console.log('Your database now has the service_number column.');
            
            db.close();
          });
        }
      }
    );
    
  } catch (error) {
    console.error('❌ Database fix failed:', error);
    db.close();
    process.exit(1);
  }
}