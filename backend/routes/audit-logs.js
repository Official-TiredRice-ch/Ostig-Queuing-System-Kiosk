const express = require('express');
const router = express.Router();

// Get all audit logs
router.get('/', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT 
      id,
      action_taken,
      table_changes,
      record_id,
      perform_by,
      description,
      date_timestamp
    FROM audit_logs 
    ORDER BY date_timestamp DESC
    LIMIT 100
  `, [], (err, rows) => {
    if (err) {
      console.error('Error fetching audit logs:', err);
      res.status(500).json({ error: err.message });
      return;
    }
    
    // Convert timestamps to ISO format with UTC indicator
    const rowsWithISOTimestamp = rows.map(row => ({
      ...row,
      date_timestamp: row.date_timestamp ? row.date_timestamp.replace(' ', 'T') + 'Z' : null
    }));
    
    res.json(rowsWithISOTimestamp);
  });
});

// Get audit logs for a specific record
router.get('/record/:table/:id', (req, res) => {
  const db = req.app.locals.db;
  const { table, id } = req.params;
  
  db.all(`
    SELECT 
      id,
      action_taken,
      table_changes,
      record_id,
      perform_by,
      description,
      date_timestamp
    FROM audit_logs 
    WHERE table_changes = ? AND record_id = ?
    ORDER BY date_timestamp DESC
  `, [table, id], (err, rows) => {
    if (err) {
      console.error('Error fetching audit logs:', err);
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

module.exports = router;
