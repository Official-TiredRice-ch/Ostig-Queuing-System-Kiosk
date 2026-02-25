const express = require('express');
const router = express.Router();

// Get next customer in queue (for Auto Call) - MUST be before other GET routes
router.get('/next', (req, res) => {
  const db = req.app.locals.db;
  
  console.log('📞 GET /queue/next - Auto Call request');
  
  // Get the next customer: priority first, then by created_at, status must be 'waiting'
  db.get(`
    SELECT * FROM queue 
    WHERE status = 'waiting'
    ORDER BY 
      CASE priority 
        WHEN 'priority' THEN 1 
        WHEN 'regular' THEN 2 
      END,
      created_at ASC
    LIMIT 1
  `, (err, row) => {
    if (err) {
      console.error('❌ Database error:', err);
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (!row) {
      console.log('⚠️ No customers waiting in queue');
      res.status(404).json({ error: 'No customers waiting in queue' });
      return;
    }
    
    console.log('✅ Found next customer:', row);
    res.json(row);
  });
});

// Get waiting queue items only
router.get('/waiting', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT * FROM queue 
    WHERE status = 'waiting'
    ORDER BY 
      CASE priority 
        WHEN 'priority' THEN 1 
        WHEN 'regular' THEN 2 
      END,
      created_at ASC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get all queue items
router.get('/', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT * FROM queue 
    WHERE status != 'completed' 
    ORDER BY 
      CASE priority 
        WHEN 'priority' THEN 1 
        WHEN 'regular' THEN 2 
      END,
      created_at ASC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Add customer to queue
router.post('/', (req, res) => {
  const db = req.app.locals.db;
  const { customer_name, service_type, service_number, priority } = req.body;
  
  console.log('Received queue request:', { customer_name, service_type, service_number, priority });
  
  if (!customer_name || !service_type) {
    console.log('Missing required fields');
    return res.status(400).json({ error: 'Customer name and service type are required' });
  }
  
  db.run(
    'INSERT INTO queue (customer_name, service_type, service_number, priority) VALUES (?, ?, ?, ?)',
    [customer_name, service_type, service_number || '', priority || 'regular'],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: err.message });
        return;
      }
      console.log('Successfully added to queue with ID:', this.lastID);
      res.json({ 
        id: this.lastID, 
        message: 'Customer added to queue',
        customer_name,
        service_type,
        service_number: service_number || '',
        priority: priority || 'regular'
      });
    }
  );
});

// Update queue item status
router.put('/:id', (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  const { status } = req.body;
  
  const validStatuses = ['waiting', 'serving', 'completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  
  const servedAt = status === 'serving' ? new Date().toISOString() : null;
  
  db.run(
    'UPDATE queue SET status = ?, served_at = ? WHERE id = ?',
    [status, servedAt, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Queue item not found' });
        return;
      }
      res.json({ message: 'Queue item updated', id, status });
    }
  );
});

// Delete queue item
router.delete('/:id', (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  
  db.run('DELETE FROM queue WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Queue item not found' });
      return;
    }
    res.json({ message: 'Queue item deleted', id });
  });
});

// Get queue statistics
router.get('/stats', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) as waiting,
      SUM(CASE WHEN status = 'serving' THEN 1 ELSE 0 END) as serving,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN priority = 'priority' THEN 1 ELSE 0 END) as priority_customers
    FROM queue
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows[0]);
  });
});

// Get queue statistics by service type
router.get('/stats/by-service', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT 
      service_type,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'waiting' AND priority = 'regular' THEN 1 ELSE 0 END) as regular_waiting,
      SUM(CASE WHEN status = 'waiting' AND priority = 'priority' THEN 1 ELSE 0 END) as priority_waiting,
      MAX(CASE WHEN status = 'completed' THEN service_number ELSE NULL END) as last_served_number,
      MAX(CASE WHEN status = 'completed' THEN created_at ELSE NULL END) as last_served_time
    FROM queue 
    GROUP BY service_type
    ORDER BY service_type
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Clear queue endpoints
router.delete('/clear/all', (req, res) => {
  const db = req.app.locals.db;
  
  db.run('DELETE FROM queue', function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    // Reset auto-increment counter
    db.run('DELETE FROM sqlite_sequence WHERE name="queue"', (seqErr) => {
      if (seqErr) {
        console.log('Could not reset ID counter:', seqErr.message);
      }
    });
    
    res.json({ 
      message: 'All queue data cleared', 
      deletedCount: this.changes 
    });
  });
});

router.delete('/clear/completed', (req, res) => {
  const db = req.app.locals.db;
  
  db.run('DELETE FROM queue WHERE status = "completed"', function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ 
      message: 'Completed queue items cleared', 
      deletedCount: this.changes 
    });
  });
});

router.delete('/clear/old', (req, res) => {
  const db = req.app.locals.db;
  
  db.run(`DELETE FROM queue WHERE created_at < datetime('now', '-1 day')`, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ 
      message: 'Old queue items cleared', 
      deletedCount: this.changes 
    });
  });
});

module.exports = router;