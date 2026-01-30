#!/usr/bin/env node

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

console.log('🗑️ Queue Data Cleaner\n');

const command = process.argv[2];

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

async function clearAllQueue() {
  console.log('🗑️ Clearing all queue data...');
  
  const db = await connectToDatabase();
  
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM queue', (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('✅ All queue data cleared successfully!');
        
        // Reset auto-increment counter
        db.run('DELETE FROM sqlite_sequence WHERE name="queue"', (seqErr) => {
          if (seqErr) {
            console.log('⚠️ Could not reset ID counter:', seqErr.message);
          } else {
            console.log('✅ ID counter reset to 1');
          }
          db.close();
          resolve();
        });
      }
    });
  });
}

async function clearCompletedQueue() {
  console.log('🗑️ Clearing completed queue items...');
  
  const db = await connectToDatabase();
  
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM queue WHERE status = "completed"', function(err) {
      if (err) {
        reject(err);
      } else {
        console.log(`✅ Cleared ${this.changes} completed queue items!`);
        db.close();
        resolve();
      }
    });
  });
}

async function clearOldQueue() {
  console.log('🗑️ Clearing queue items older than 24 hours...');
  
  const db = await connectToDatabase();
  
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM queue WHERE created_at < datetime('now', '-1 day')`, function(err) {
      if (err) {
        reject(err);
      } else {
        console.log(`✅ Cleared ${this.changes} old queue items!`);
        db.close();
        resolve();
      }
    });
  });
}

async function showQueueData() {
  console.log('📊 Current queue data:\n');
  
  const db = await connectToDatabase();
  
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM queue ORDER BY created_at DESC LIMIT 10', (err, rows) => {
      if (err) {
        reject(err);
      } else {
        if (rows.length === 0) {
          console.log('📭 Queue is empty');
        } else {
          console.table(rows);
          console.log(`\nTotal items: ${rows.length} (showing last 10)`);
        }
        db.close();
        resolve();
      }
    });
  });
}

// Command router
async function main() {
  try {
    switch (command) {
      case 'all':
        await clearAllQueue();
        break;
      case 'completed':
        await clearCompletedQueue();
        break;
      case 'old':
        await clearOldQueue();
        break;
      case 'show':
        await showQueueData();
        break;
      default:
        console.log('Available commands:');
        console.log('  all        - Clear ALL queue data (⚠️ destructive!)');
        console.log('  completed  - Clear only completed items');
        console.log('  old        - Clear items older than 24 hours');
        console.log('  show       - Show current queue data');
        console.log('');
        console.log('Examples:');
        console.log('  node clear-queue.js all');
        console.log('  node clear-queue.js completed');
        console.log('  node clear-queue.js show');
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

main();