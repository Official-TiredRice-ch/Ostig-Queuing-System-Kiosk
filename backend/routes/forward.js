const express = require('express');
const router = express.Router();

// Helper function to promisify db operations
function dbRun(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function dbAll(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Get all forwarded services (with optional filter by group_by)
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  const { group_by } = req.query;
  
  try {
    let query = `SELECT * FROM forward_service`;
    let params = [];
    
    // Filter by group_by if provided
    if (group_by) {
      query += ` WHERE group_by = ?`;
      params.push(group_by);
    }
    
    query += ` ORDER BY forwarded_at DESC`;
    
    const rows = await dbAll(db, query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new forward service record
router.post('/', async (req, res) => {
  const db = req.app.locals.db;
  const { forward_by, service_id, service_ticket, service_type, message, group_by, waiting_time } = req.body;
  
  if (!forward_by || !service_ticket || !service_type || !message || !group_by) {
    return res.status(400).json({ 
      error: 'forward_by, service_ticket, service_type, message, and group_by are required' 
    });
  }
  
  try {
    // Get Philippine time (UTC+8)
    const now = new Date();
    const philippineTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
    const philippineTimeString = philippineTime.toISOString().replace('T', ' ').substring(0, 19);
    
    const result = await dbRun(db,
      `INSERT INTO forward_service (forward_by, service_id, service_ticket, service_type, message, group_by, waiting_time, forwarded_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [forward_by, service_id || null, service_ticket, service_type, message, group_by, waiting_time || null, philippineTimeString]
    );
    
    res.json({ 
      id: result.lastID,
      message: 'Forward service record created',
      forward_by,
      group_by,
      service_ticket,
      service_type,
      forwarded_at: philippineTimeString
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete forward service record
router.delete('/:id', async (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  
  try {
    const result = await dbRun(db, 'DELETE FROM forward_service WHERE id = ?', [id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Forward service record not found' });
    }
    
    res.json({ message: 'Forward service record deleted', id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
