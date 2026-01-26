const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { getLocalIPAddress } = require('./utils/network');
const DatabaseManager = require('./utils/database');
const logger = require('./utils/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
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
    logger.error('Error opening database', err);
    console.error('Error opening database:', err.message);
  } else {
    logger.info('Connected to SQLite database');
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Make database available to routes
app.locals.db = db;

// Initialize database tables and run migrations
async function initializeDatabase() {
  try {
    // Create database manager
    const dbManager = new DatabaseManager(db);
    
    // First create basic tables
    await createBasicTables();
    
    // Then run migrations for schema updates
    await dbManager.runMigrations();
    
    logger.info('Database initialization completed');
    console.log('Database initialization completed');
  } catch (error) {
    logger.error('Database initialization error', error);
    console.error('Database initialization error:', error);
  }
}

// Create basic tables
function createBasicTables() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Queue table for teller system (without service_number initially)
      db.run(`CREATE TABLE IF NOT EXISTS queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        service_type TEXT NOT NULL,
        priority TEXT DEFAULT 'regular',
        status TEXT DEFAULT 'waiting',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        served_at DATETIME
      )`, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Basic tables created');
          resolve();
        }
      });
    });
  });
}

// Routes
const queueRoutes = require('./routes/queue');
const discoveryRoutes = require('./routes/discovery');
const ticketRoutes = require('./routes/tickets');
app.use('/api/queue', queueRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/tickets', ticketRoutes);

// Test discovery route directly
app.get('/api/test-discovery', (req, res) => {
  const localIP = getLocalIPAddress();
  const port = process.env.PORT || 3000;
  
  res.json({
    server: 'teller-backend',
    version: '1.0.0',
    ip: localIP,
    port: port,
    baseUrl: `http://${localIP}:${port}`,
    timestamp: new Date().toISOString()
  });
});

// Basic routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Teller Backend API is running!',
    endpoints: {
      queue: '/api/queue',
      stats: '/api/queue/stats',
      discovery: '/api/discovery'
    }
  });
});

// Discovery endpoint
app.get('/api/discovery', (req, res) => {
  const localIP = getLocalIPAddress();
  const port = process.env.PORT || 3000;
  
  res.json({
    server: 'teller-backend',
    version: '1.0.0',
    ip: localIP,
    port: port,
    baseUrl: `http://${localIP}:${port}`,
    endpoints: {
      queue: '/api/queue',
      stats: '/api/queue/stats',
      health: '/health'
    },
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
const localIP = getLocalIPAddress();
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server started on port ${PORT}`, {
    localAPI: `http://localhost:${PORT}`,
    networkAPI: `http://${localIP}:${PORT}`,
    mobileAPI: `http://${localIP}:${PORT}`
  });
  
  console.log(`Server running on port ${PORT}`);
  console.log(`Local API: http://localhost:${PORT}`);
  console.log(`Network API: http://${localIP}:${PORT}`);
  console.log(`Mobile/External API: http://${localIP}:${PORT}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  ${localIP}:${PORT}/api/queue`);
  console.log(`  POST ${localIP}:${PORT}/api/queue`);
  console.log(`  GET  ${localIP}:${PORT}/api/queue/stats`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down server gracefully');
  db.close((err) => {
    if (err) {
      logger.error('Error closing database', err);
      console.error(err.message);
    }
    logger.info('Database connection closed');
    console.log('Database connection closed.');
    process.exit(0);
  });
});