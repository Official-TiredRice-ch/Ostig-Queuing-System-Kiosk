const express = require('express');
const { getLocalIPAddress } = require('../utils/network');
const router = express.Router();

// Discovery endpoint that returns server info
router.get('/', (req, res) => {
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

module.exports = router;