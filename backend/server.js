const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'database', 'teller.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Make database available to routes
app.locals.db = db;

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Queue table for teller system
    db.run(`CREATE TABLE IF NOT EXISTS queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      service_type TEXT NOT NULL,
      service_number TEXT NOT NULL,
      priority TEXT DEFAULT 'regular',
      status TEXT DEFAULT 'waiting',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      served_at DATETIME
    )`, (err) => {
      if (err) {
        console.log('Queue table already exists, checking for service_number column...');
        // Try to add service_number column if it doesn't exist
        db.run(`ALTER TABLE queue ADD COLUMN service_number TEXT`, (alterErr) => {
          if (alterErr && !alterErr.message.includes('duplicate column name')) {
            console.error('Error adding service_number column:', alterErr.message);
          } else {
            console.log('service_number column added or already exists');
          }
        });
      }
    });

    console.log('Database tables initialized');
  });
}

// Routes
const queueRoutes = require('./routes/queue');
app.use('/api/queue', queueRoutes);

// Basic routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Teller Backend API is running!',
    endpoints: {
      queue: '/api/queue',
      stats: '/api/queue/stats'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
  console.log(`Mobile API available at http://192.168.101.12:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});