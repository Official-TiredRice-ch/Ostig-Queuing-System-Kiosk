#!/usr/bin/env node

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const DatabaseManager = require('./utils/database');

const command = process.argv[2];

console.log('🗄️ Database Management Tool\n');

// Database setup
const dbPath = path.join(__dirname, 'database', 'teller.db');

function connectToDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve(db);
      }
    });
  });
}

async function showSchema() {
  const db = await connectToDatabase();
  const dbManager = new DatabaseManager(db);
  
  console.log('📋 Current Database Schema:\n');
  
  // Get all tables
  db.all("SELECT name FROM sqlite_master WHERE type='table'", async (err, tables) => {
    if (err) {
      console.error('Error getting tables:', err);
      return;
    }
    
    for (const table of tables) {
      console.log(`📊 Table: ${table.name}`);
      const columns = await dbManager.getTableInfo(table.name);
      columns.forEach(col => {
        const nullable = col.notnull ? 'NOT NULL' : 'NULL';
        const defaultVal = col.dflt_value ? `DEFAULT ${col.dflt_value}` : '';
        console.log(`  - ${col.name}: ${col.type} ${nullable} ${defaultVal}`);
      });
      console.log('');
    }
    
    db.close();
  });
}

async function addColumn() {
  const tableName = process.argv[3];
  const columnName = process.argv[4];
  const columnType = process.argv[5] || 'TEXT';
  
  if (!tableName || !columnName) {
    console.log('Usage: node manage-database.js add-column <table> <column> [type]');
    console.log('Example: node manage-database.js add-column queue phone_number TEXT');
    return;
  }
  
  const db = await connectToDatabase();
  const dbManager = new DatabaseManager(db);
  
  try {
    await dbManager.addColumnIfNotExists(tableName, columnName, columnType);
    console.log(`✅ Column operation completed for ${tableName}.${columnName}`);
  } catch (error) {
    console.error('❌ Error adding column:', error.message);
  }
  
  db.close();
}

async function runMigrations() {
  const db = await connectToDatabase();
  const dbManager = new DatabaseManager(db);
  
  try {
    await dbManager.runMigrations();
    console.log('✅ All migrations completed');
  } catch (error) {
    console.error('❌ Migration error:', error.message);
  }
  
  db.close();
}

async function showData() {
  const tableName = process.argv[3] || 'queue';
  const db = await connectToDatabase();
  
  console.log(`📊 Data in ${tableName} table:\n`);
  
  db.all(`SELECT * FROM ${tableName} ORDER BY id DESC LIMIT 10`, (err, rows) => {
    if (err) {
      console.error('Error getting data:', err.message);
      return;
    }
    
    if (rows.length === 0) {
      console.log('No data found');
    } else {
      console.table(rows);
    }
    
    db.close();
  });
}

async function resetDatabase() {
  const db = await connectToDatabase();
  
  console.log('⚠️ This will delete all data! Are you sure? (This is just a demo - in real use, add confirmation)');
  
  db.serialize(() => {
    db.run('DROP TABLE IF EXISTS queue');
    db.run('DROP TABLE IF EXISTS users');
    db.run('DROP TABLE IF EXISTS migrations');
    
    console.log('✅ Database reset completed');
    console.log('Run your server to recreate tables');
    
    db.close();
  });
}

// Command router
switch (command) {
  case 'schema':
    showSchema();
    break;
  case 'add-column':
    addColumn();
    break;
  case 'migrate':
    runMigrations();
    break;
  case 'data':
    showData();
    break;
  case 'reset':
    resetDatabase();
    break;
  default:
    console.log('Available commands:');
    console.log('  schema      - Show database schema');
    console.log('  add-column  - Add a column to a table');
    console.log('  migrate     - Run pending migrations');
    console.log('  data        - Show data in a table');
    console.log('  reset       - Reset database (careful!)');
    console.log('');
    console.log('Examples:');
    console.log('  node manage-database.js schema');
    console.log('  node manage-database.js add-column queue phone_number TEXT');
    console.log('  node manage-database.js data queue');
    break;
}