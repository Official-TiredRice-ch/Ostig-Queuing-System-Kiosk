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

// Get all serving records
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  
  try {
    const rows = await dbAll(db, `
      SELECT * FROM serving 
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current serving (status = 'serving')
router.get('/current', async (req, res) => {
  const db = req.app.locals.db;
  
  try {
    const rows = await dbAll(db, `
      SELECT * FROM serving 
      WHERE status = 'serving'
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new serving record
router.post('/', async (req, res) => {
  const db = req.app.locals.db;
  const { service_id, service_by, service_type, service_ticket } = req.body;
  
  if (!service_by || !service_type || !service_ticket) {
    return res.status(400).json({ 
      error: 'service_by, service_type, and service_ticket are required' 
    });
  }
  
  try {
    // Get Philippine time (UTC+8)
    const now = new Date();
    const philippineTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
    const philippineTimeString = philippineTime.toISOString().replace('T', ' ').substring(0, 19);
    
    const result = await dbRun(db,
      `INSERT INTO serving (service_id, service_by, service_type, service_ticket, status, is_calling, created_at) 
       VALUES (?, ?, ?, ?, 'serving', 'call', ?)`,
      [service_id || null, service_by, service_type, service_ticket, philippineTimeString]
    );
    
    res.json({ 
      id: result.lastID,
      message: 'Serving record created',
      service_by,
      service_type,
      service_ticket,
      status: 'serving',
      is_calling: 'call',
      created_at: philippineTimeString
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update serving record (complete service)
router.put('/:id', async (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  const { status, duration, call_rec, is_calling } = req.body;
  
//   console.log('📝 PUT /serving/:id - Received:', { id, status, duration, call_rec, is_calling });
  
  try {
    // Get the serving record to calculate duration
    const serving = await dbGet(db, 'SELECT * FROM serving WHERE id = ?', [id]);
    
    if (!serving) {
      return res.status(404).json({ error: 'Serving record not found' });
    }
    
    // Build update query dynamically based on what's provided
    let updateFields = [];
    let updateValues = [];
    
    // Handle status update
    if (status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(status);
      console.log('  ✅ Updating status to:', status);
    }
    
    // Handle duration update
    if (duration !== undefined) {
      updateFields.push('duration = ?');
      updateValues.push(duration);
      console.log('  ✅ Updating duration to:', duration);
    } else if (status === 'completed' && !duration) {
      // Calculate duration if completing
      const startTime = new Date(serving.created_at);
      const endTime = new Date();
      const finalDuration = Math.floor((endTime - startTime) / 1000);
      updateFields.push('duration = ?');
      updateValues.push(finalDuration);
      console.log('  ✅ Calculated duration:', finalDuration);
    }
    
    // Handle call_rec update
    if (call_rec !== undefined) {
      updateFields.push('call_rec = ?');
      updateValues.push(call_rec);
    //   console.log('  ✅ Updating call_rec to:', call_rec);
    } else {
    //   console.log('  ⚠️ call_rec is undefined, not updating');
    }
    
    // Handle is_calling update
    if (is_calling !== undefined) {
      updateFields.push('is_calling = ?');
      updateValues.push(is_calling);
      console.log('  ✅ Updating is_calling to:', is_calling);
    }
    
    // If nothing to update, return error
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    // Add id to values
    updateValues.push(id);
    
    // Log the final query
    // console.log('  📝 SQL:', `UPDATE serving SET ${updateFields.join(', ')} WHERE id = ?`);
    // console.log('  📝 Values:', updateValues);
    
    // Execute update
    const result = await dbRun(db,
      `UPDATE serving SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Serving record not found' });
    }
    
    // console.log('  ✅ Update successful, changes:', result.changes);
    
    res.json({ 
      message: 'Serving record updated', 
      id,
      updated: { status, duration, call_rec, is_calling }
    });
  } catch (err) {
    console.error('  ❌ Error updating serving:', err);
    res.status(500).json({ error: err.message });
  }
});

// Delete serving record
router.delete('/:id', async (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  
  try {
    const result = await dbRun(db, 'DELETE FROM serving WHERE id = ?', [id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Serving record not found' });
    }
    
    res.json({ message: 'Serving record deleted', id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get serving statistics
router.get('/stats', async (req, res) => {
  const db = req.app.locals.db;
  
  try {
    const stats = await dbGet(db, `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'serving' THEN 1 ELSE 0 END) as currently_serving,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        AVG(CASE WHEN status = 'completed' AND duration IS NOT NULL THEN duration ELSE NULL END) as avg_duration
      FROM serving
    `);
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;