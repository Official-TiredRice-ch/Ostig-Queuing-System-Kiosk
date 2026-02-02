const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();

// Helper function to log audit events (with Philippine time UTC+8)
function logAudit(db, { action, table, recordId, performedBy, description }) {
  return new Promise((resolve, reject) => {
    db.run(`
      INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp)
      VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))
    `, [action, table, recordId, performedBy, description], function(err) {
      if (err) {
        console.error('Error logging audit:', err);
        reject(err);
      } else {
        resolve(this.lastID);
      }
    });
  });
}

// Get all admin accounts
router.get('/', (req, res) => {
  const db = req.app.locals.db;
  
  db.all(`
    SELECT id, name, email, username, created_at 
    FROM accounts 
    ORDER BY created_at DESC
  `, [], (err, rows) => {
    if (err) {
      console.error('Error fetching accounts:', err);
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Create new admin account
router.post('/', async (req, res) => {
  const db = req.app.locals.db;
  const { name, email, username, password } = req.body;
  
  // Validation
  if (!name || !email || !username || !password) {
    return res.status(400).json({ 
      error: 'All fields are required',
      details: 'name, email, username, and password must be provided'
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Validate password strength (minimum 6 characters)
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  try {
    // Check if username already exists
    const existingUser = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM accounts WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    // Check if email already exists
    const existingEmail = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM accounts WHERE email = ?', [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (existingEmail) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    // Hash password with bcrypt (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert new account
    db.run(`
      INSERT INTO accounts (name, email, username, password)
      VALUES (?, ?, ?, ?)
    `, [name, email, username, hashedPassword], async function(err) {
      if (err) {
        console.error('Error creating account:', err);
        res.status(500).json({ error: err.message });
        return;
      }
      
      const newAdminId = this.lastID;
      
      // Log audit event
      try {
        await logAudit(db, {
          action: 'CREATE',
          table: 'accounts',
          recordId: newAdminId,
          performedBy: 'admin',
          description: `Created new admin account: ${username} (${name})`
        });
      } catch (auditError) {
        console.error('Error logging audit:', auditError);
      }
      
      res.status(201).json({ 
        id: newAdminId,
        name,
        email,
        username,
        message: 'Admin account created successfully'
      });
    });
  } catch (error) {
    console.error('Error in account creation:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update admin account
router.put('/:id', async (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  const { name, email, username, password } = req.body;
  
  try {
    // Check if account exists
    const account = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM accounts WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (email) {
      updates.push('email = ?');
      values.push(email);
    }
    if (username) {
      updates.push('username = ?');
      values.push(username);
    }
    if (password) {
      // Hash new password
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.push('password = ?');
      values.push(hashedPassword);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);

    db.run(`
      UPDATE accounts 
      SET ${updates.join(', ')}
      WHERE id = ?
    `, values, async function(err) {
      if (err) {
        console.error('Error updating account:', err);
        res.status(500).json({ error: err.message });
        return;
      }
      
      // Log audit event
      try {
        const updatedFields = [];
        if (name) updatedFields.push('name');
        if (email) updatedFields.push('email');
        if (username) updatedFields.push('username');
        if (password) updatedFields.push('password');
        
        await logAudit(db, {
          action: 'UPDATE',
          table: 'accounts',
          recordId: id,
          performedBy: 'admin',
          description: `Updated admin account (ID: ${id}). Fields changed: ${updatedFields.join(', ')}`
        });
      } catch (auditError) {
        console.error('Error logging audit:', auditError);
      }
      
      res.json({ 
        message: 'Account updated successfully',
        changes: this.changes
      });
    });
  } catch (error) {
    console.error('Error in account update:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete admin account
router.delete('/:id', async (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  
  // First get the admin details before deleting
  try {
    const admin = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM accounts WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!admin) {
      return res.status(404).json({ error: 'Account not found' });
    }

    // Delete the account
    db.run('DELETE FROM accounts WHERE id = ?', [id], async function(err) {
      if (err) {
        console.error('Error deleting account:', err);
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (this.changes === 0) {
        res.status(404).json({ error: 'Account not found' });
        return;
      }
      
      // Log audit event
      try {
        await logAudit(db, {
          action: 'DELETE',
          table: 'accounts',
          recordId: id,
          performedBy: 'admin', // You can pass the current admin username if available
          description: `Deleted admin account: ${admin.username} (${admin.name})`
        });
      } catch (auditError) {
        console.error('Error logging audit:', auditError);
      }
      
      res.json({ 
        message: 'Account deleted successfully',
        changes: this.changes
      });
    });
  } catch (error) {
    console.error('Error in account deletion:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login endpoint (verify credentials)
router.post('/login', async (req, res) => {
  const db = req.app.locals.db;
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    // Find user by username
    const user = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM accounts WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Compare password with hashed password
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Return user data (without password)
    // Log audit event
    try {
      await logAudit(db, {
        action: 'LOGIN',
        table: 'accounts',
        recordId: user.id,
        performedBy: user.username,
        description: `User ${user.username} logged in successfully`
      });
    } catch (auditError) {
      console.error('Error logging audit:', auditError);
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  const db = req.app.locals.db;
  const { username } = req.body;
  
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  try {
    // Find user by username to get their ID
    const user = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM accounts WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (user) {
      // Log audit event
      try {
        await logAudit(db, {
          action: 'LOGOUT',
          table: 'accounts',
          recordId: user.id,
          performedBy: username,
          description: `User ${username} logged out`
        });
      } catch (auditError) {
        console.error('Error logging audit:', auditError);
      }
    }

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Error in logout:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
