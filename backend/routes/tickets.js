const express = require('express');
const router = express.Router();

// Get next ticket number for a service type
router.get('/next/:serviceCode', (req, res) => {
  const db = req.app.locals.db;
  const { serviceCode } = req.params;
  
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  
  // Get the highest ticket number for this service type today
  // Handle both regular (T) and priority (PR-T) formats
  db.get(`
    SELECT MAX(CAST(SUBSTR(service_number, LENGTH(?) + 2) AS INTEGER)) as last_number
    FROM queue 
    WHERE service_number LIKE ? 
    AND DATE(created_at) = ?
  `, [serviceCode, `${serviceCode}-%`, today], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    // If no tickets today, start from 1, otherwise increment
    const nextNumber = (row && row.last_number) ? row.last_number + 1 : 1;
    const ticketNumber = `${serviceCode}-${nextNumber}`;
    
    res.json({
      serviceCode,
      nextNumber,
      ticketNumber,
      date: today
    });
  });
});

// Get ticket statistics for today
router.get('/stats/today', (req, res) => {
  const db = req.app.locals.db;
  const today = new Date().toISOString().split('T')[0];
  
  db.all(`
    SELECT 
      SUBSTR(service_number, 1, INSTR(service_number, '-') - 1) as service_code,
      COUNT(*) as count,
      MAX(CAST(SUBSTR(service_number, INSTR(service_number, '-') + 1) AS INTEGER)) as last_number
    FROM queue 
    WHERE DATE(created_at) = ?
    AND service_number IS NOT NULL
    GROUP BY SUBSTR(service_number, 1, INSTR(service_number, '-') - 1)
  `, [today], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    // Convert to object format
    const stats = {};
    rows.forEach(row => {
      stats[row.service_code] = {
        count: row.count,
        lastNumber: row.last_number
      };
    });
    
    res.json({
      date: today,
      services: stats
    });
  });
});

// Reset daily counters (for testing or manual reset)
router.post('/reset-daily', (req, res) => {
  const db = req.app.locals.db;
  const today = new Date().toISOString().split('T')[0];
  
  // This doesn't delete data, just shows what would be reset
  db.all(`
    SELECT COUNT(*) as count
    FROM queue 
    WHERE DATE(created_at) = ?
  `, [today], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    res.json({
      message: 'Daily counters reset (new day will start from 1)',
      todayTickets: rows[0].count,
      date: today
    });
  });
});

module.exports = router;