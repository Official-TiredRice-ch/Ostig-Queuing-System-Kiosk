const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const logger = require('../utils/logger');

// Helper function to promisify database operations
function dbAll(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function dbRun(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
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

// Get all tellers
router.get('/', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const tellers = await dbAll(db, 'SELECT id, teller_name, teller_username, is_active, created_at FROM teller_account ORDER BY created_at DESC');
    
    logger.info(`Retrieved ${tellers.length} teller accounts`);
    res.json(tellers);
  } catch (error) {
    logger.error('Error fetching tellers:', error);
    res.status(500).json({ error: 'Failed to fetch tellers' });
  }
});

// Teller login endpoint
router.post('/login', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Find teller by username
    const teller = await dbGet(db,
      'SELECT id, teller_name, teller_username, teller_password, is_active FROM teller_account WHERE teller_username = ?',
      [username]
    );

    if (!teller) {
      logger.warn(`Login attempt with invalid username: ${username}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if teller is active
    if (teller.is_active !== 'Active') {
      logger.warn(`Login attempt with inactive account: ${username}`);
      return res.status(401).json({ error: 'Account is not active' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, teller.teller_password);
    if (!isPasswordValid) {
      logger.warn(`Login attempt with invalid password for username: ${username}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Log successful login to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'LOGIN',
        'teller_account',
        teller.id,
        teller.teller_username,
        `Teller login: ${teller.teller_name} (${teller.teller_username})`
      ]
    );

    logger.info(`Successful teller login: ${teller.teller_name} (${teller.teller_username})`);

    // Return success response (excluding password)
    res.json({
      success: true,
      message: 'Login successful',
      teller: {
        id: teller.id,
        name: teller.teller_name,
        username: teller.teller_username,
        is_active: teller.is_active
      }
    });
  } catch (error) {
    logger.error('Error during teller login:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Create new teller
router.post('/', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { teller_name, teller_username, teller_password } = req.body;

    // Validation
    if (!teller_name || !teller_username || !teller_password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (teller_password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if username already exists
    const existingTeller = await dbGet(db,
      'SELECT id FROM teller_account WHERE teller_username = ?',
      [teller_username]
    );

    if (existingTeller) {
      logger.warn(`Attempt to create teller with duplicate username: ${teller_username}`);
      return res.status(409).json({ error: 'Username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(teller_password, 10);

    // Insert new teller
    const result = await dbRun(db,
      'INSERT INTO teller_account (teller_name, teller_username, teller_password, is_active) VALUES (?, ?, ?, ?)',
      [teller_name, teller_username, hashedPassword, 'Active']
    );

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'CREATE',
        'teller_account',
        result.lastID,
        'admin',
        `Created teller account: ${teller_name} (${teller_username})`
      ]
    );

    logger.info(`Teller account created: ${teller_name} (ID: ${result.lastID})`);

    res.status(201).json({
      message: 'Teller account created successfully',
      id: result.lastID,
      teller_name,
      teller_username
    });
  } catch (error) {
    logger.error('Error creating teller:', error);
    res.status(500).json({ error: 'Failed to create teller account' });
  }
});

// Update teller
router.put('/:id', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { teller_name, teller_username, teller_password, is_active } = req.body;

    // Check if teller exists
    const existingTeller = await dbGet(db, 'SELECT * FROM teller_account WHERE id = ?', [id]);
    if (!existingTeller) {
      return res.status(404).json({ error: 'Teller not found' });
    }

    // Check for duplicate username (excluding current teller)
    if (teller_username && teller_username !== existingTeller.teller_username) {
      const duplicateUsername = await dbGet(db,
        'SELECT id FROM teller_account WHERE teller_username = ? AND id != ?',
        [teller_username, id]
      );
      if (duplicateUsername) {
        return res.status(409).json({ error: 'Username already exists' });
      }
    }

    // Build update query
    const updates = [];
    const values = [];

    if (teller_name) {
      updates.push('teller_name = ?');
      values.push(teller_name);
    }
    if (teller_username) {
      updates.push('teller_username = ?');
      values.push(teller_username);
    }
    if (teller_password) {
      const hashedPassword = await bcrypt.hash(teller_password, 10);
      updates.push('teller_password = ?');
      values.push(hashedPassword);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);

    await dbRun(db,
      `UPDATE teller_account SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'UPDATE',
        'teller_account',
        id,
        'admin',
        `Updated teller account: ${teller_name || existingTeller.teller_name}`
      ]
    );

    logger.info(`Teller account updated: ID ${id}`);

    res.json({ message: 'Teller account updated successfully' });
  } catch (error) {
    logger.error('Error updating teller:', error);
    res.status(500).json({ error: 'Failed to update teller account' });
  }
});

// Delete teller
router.delete('/:id', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { id } = req.params;

    // Check if teller exists
    const teller = await dbGet(db, 'SELECT * FROM teller_account WHERE id = ?', [id]);
    if (!teller) {
      return res.status(404).json({ error: 'Teller not found' });
    }

    // Delete teller
    await dbRun(db, 'DELETE FROM teller_account WHERE id = ?', [id]);

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'DELETE',
        'teller_account',
        id,
        'admin',
        `Deleted teller account: ${teller.teller_name} (${teller.teller_username})`
      ]
    );

    logger.info(`Teller account deleted: ${teller.teller_name} (ID: ${id})`);

    res.json({ message: 'Teller account deleted successfully' });
  } catch (error) {
    logger.error('Error deleting teller:', error);
    res.status(500).json({ error: 'Failed to delete teller account' });
  }
});

module.exports = router;
