const express = require('express');
const router = express.Router();

// Helper function to promisify db operations
function dbAll(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Get history (completed, cancelled, forwarded services)
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  const { service_by } = req.query;
  
  try {
    let query = `
      SELECT * FROM serving 
      WHERE status IN ('completed', 'cancelled', 'forwarded')
    `;
    let params = [];
    
    // Filter by service_by (teller name) if provided
    if (service_by) {
      query += ` AND service_by = ?`;
      params.push(service_by);
    }
    
    query += ` ORDER BY created_at DESC`;
    
    const rows = await dbAll(db, query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
