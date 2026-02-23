const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { spawn } = require('child_process');
const { getLocalIPAddress } = require('./utils/network');
const DatabaseManager = require('./utils/database');
const { createDefaultAdmin } = require('./utils/createDefaultAdmin');
const logger = require('./utils/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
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
    
    // Run migrations to create/update all tables
    await dbManager.runMigrations();
    
    // Create default admin account if none exists
    await createDefaultAdmin(db);
    
    logger.info('Database initialization completed');
    console.log('Database initialization completed');
  } catch (error) {
    logger.error('Database initialization error', error);
    console.error('Database initialization error:', error);
  }
}

// Routes
const queueRoutes = require('./routes/queue');
const discoveryRoutes = require('./routes/discovery');
const ticketRoutes = require('./routes/tickets');
const adminRoutes = require('./routes/admin');
const auditLogsRoutes = require('./routes/audit-logs');
const tellerRoutes = require('./routes/teller');
const servicesRoutes = require('./routes/services');
const servingRoutes = require('./routes/serving');
const heldRoutes = require('./routes/held');
const forwardRoutes = require('./routes/forward');
const historyRoutes = require('./routes/history');
app.use('/api/queue', queueRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/audit-logs', auditLogsRoutes);
app.use('/api/teller', tellerRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/serving', servingRoutes);
app.use('/api/held', heldRoutes);
app.use('/api/forward', forwardRoutes);
app.use('/api/history', historyRoutes);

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
const adminPort = 8081; // Default Expo web port

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server started on port ${PORT}`, {
    localAPI: `http://localhost:${PORT}`,
    networkAPI: `http://${localIP}:${PORT}`,
    mobileAPI: `http://${localIP}:${PORT}`
  });
  
  console.log('\n========================================');
  console.log('🚀 BACKEND SERVER RUNNING');
  console.log('========================================');
  console.log(`Server running on port ${PORT}`);
  console.log(`Local API:    http://localhost:${PORT}`);
  console.log(`Network API:  http://${localIP}:${PORT}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  ${localIP}:${PORT}/api/queue`);
  console.log(`  POST ${localIP}:${PORT}/api/queue`);
  console.log(`  GET  ${localIP}:${PORT}/api/queue/stats`);
  console.log('');
  console.log('========================================');
  console.log('📱 STARTING ADMIN DASHBOARD...');
  console.log('========================================\n');
  
  // Automatically start the admin web server
  const adminPath = path.join(__dirname, '..', 'admin');
  
  console.log('Starting admin dashboard in 3 seconds...\n');
  
  setTimeout(() => {
    const adminProcess = spawn('npm', ['run', 'start:web'], {
      cwd: adminPath,
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, EXPO_DEVTOOLS_LISTEN_ADDRESS: '0.0.0.0' }
    });

    adminProcess.on('error', (err) => {
      console.error('\n❌ Failed to start admin dashboard:', err.message);
      console.log('\nYou can start it manually:');
      console.log('  cd admin');
      console.log('  npm run start:web\n');
    });

    // Store the process so we can kill it on shutdown
    global.adminProcess = adminProcess;
    
    console.log('========================================');
    console.log('Admin Dashboard will be available at:');
    console.log(`  Local:    http://localhost:${adminPort}`);
    console.log(`  Network:  http://${localIP}:${adminPort}`);
    console.log('');
    console.log('Login credentials:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('========================================\n');
  }, 3000);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down server gracefully');
  console.log('\n\nShutting down...');
  
  // Kill admin process if it exists
  if (global.adminProcess) {
    console.log('Stopping admin dashboard...');
    global.adminProcess.kill();
  }
  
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