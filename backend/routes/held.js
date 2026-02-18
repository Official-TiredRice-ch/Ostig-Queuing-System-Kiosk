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

function dbGet(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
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

// Get all held services
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  const { helder_by_id } = req.query;
  
  try {
    let query = `SELECT * FROM held_service`;
    let params = [];
    
    // Filter by helder_by_id if provided
    if (helder_by_id) {
      query += ` WHERE helder_by_id = ?`;
      params.push(parseInt(helder_by_id));
    }
    
    query += ` ORDER BY serve_at DESC`;
    
    const rows = await dbAll(db, query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new held service record
router.post('/', async (req, res) => {
  const db = req.app.locals.db;
  const { serving_id, held_by, service_name, service_ticket, waiting_time, helder_by_id } = req.body;
  
  if (!serving_id || !held_by || !service_name || !service_ticket) {
    return res.status(400).json({ 
      error: 'serving_id, held_by, service_name, and service_ticket are required' 
    });
  }
  
  try {
    // Get Philippine time (UTC+8)
    const now = new Date();
    const philippineTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
    const philippineTimeString = philippineTime.toISOString().replace('T', ' ').substring(0, 19);
    
    // First, update the serving table status to 'held'
    await dbRun(db,
      `UPDATE serving SET status = 'held' WHERE id = ?`,
      [serving_id]
    );
    
    // Then, create the held_service record with helder_by_id
    const result = await dbRun(db,
      `INSERT INTO held_service (serving_id, held_by, service_name, service_ticket, serve_at, waiting_time, status, helder_by_id) 
       VALUES (?, ?, ?, ?, ?, ?, 'held', ?)`,
      [serving_id, held_by, service_name, service_ticket, philippineTimeString, waiting_time || null, helder_by_id || null]
    );
    
    res.json({ 
      id: result.lastID,
      message: 'Held service record created and serving status updated',
      serving_id,
      held_by,
      helder_by_id,
      service_name,
      service_ticket,
      status: 'held',
      serve_at: philippineTimeString
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete held service record
router.delete('/:id', async (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  
  try {
    const result = await dbRun(db, 'DELETE FROM held_service WHERE id = ?', [id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Held service record not found' });
    }
    
    res.json({ message: 'Held service record deleted', id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
