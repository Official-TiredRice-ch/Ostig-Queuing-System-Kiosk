const express = require('express');
const router = express.Router();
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

// Get all services
router.get('/', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const services = await dbAll(db, 'SELECT * FROM kiosk_services ORDER BY created_at DESC');
    
    logger.info(`Retrieved ${services.length} services`);
    res.json(services);
  } catch (error) {
    logger.error('Error fetching services:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Create new service
router.post('/', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { service_name, short_Name, reg, prio, status } = req.body;

    // Validation
    if (!service_name || !short_Name || !reg || !prio) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if service already exists
    const existingService = await dbGet(db,
      'SELECT id FROM kiosk_services WHERE service_name = ?',
      [service_name]
    );

    if (existingService) {
      logger.warn(`Attempt to create duplicate service: ${service_name}`);
      return res.status(409).json({ error: 'Service already exists' });
    }

    // Insert new service (default status is 'on')
    const result = await dbRun(db,
      'INSERT INTO kiosk_services (service_name, short_Name, reg, prio, status) VALUES (?, ?, ?, ?, ?)',
      [service_name, short_Name, reg, prio, status || 'on']
    );

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'CREATE',
        'kiosk_services',
        result.lastID,
        'admin',
        `Created service: ${service_name}`
      ]
    );

    logger.info(`Service created: ${service_name} (ID: ${result.lastID})`);

    res.status(201).json({
      message: 'Service created successfully',
      id: result.lastID,
      service_name,
      short_Name,
      reg,
      prio,
      status: status || 'on'
    });
  } catch (error) {
    logger.error('Error creating service:', error);
    res.status(500).json({ error: 'Failed to create service' });
  }
});

// Update service
router.put('/:id', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { service_name, short_Name, reg, prio, status } = req.body;

    // Check if service exists
    const existingService = await dbGet(db, 'SELECT * FROM kiosk_services WHERE id = ?', [id]);
    if (!existingService) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Build update query
    const updates = [];
    const values = [];

    if (service_name !== undefined) {
      updates.push('service_name = ?');
      values.push(service_name);
    }
    if (short_Name !== undefined) {
      updates.push('short_Name = ?');
      values.push(short_Name);
    }
    if (reg !== undefined) {
      updates.push('reg = ?');
      values.push(reg);
    }
    if (prio !== undefined) {
      updates.push('prio = ?');
      values.push(prio);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);

    await dbRun(db,
      `UPDATE kiosk_services SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'UPDATE',
        'kiosk_services',
        id,
        'admin',
        `Updated service: ${service_name || existingService.service_name}`
      ]
    );

    logger.info(`Service updated: ID ${id}`);

    res.json({ message: 'Service updated successfully' });
  } catch (error) {
    logger.error('Error updating service:', error);
    res.status(500).json({ error: 'Failed to update service' });
  }
});

// Toggle service status
router.patch('/:id/toggle', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { id } = req.params;

    // Get current service
    const service = await dbGet(db, 'SELECT * FROM kiosk_services WHERE id = ?', [id]);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Toggle status between 'on' and 'off'
    const newStatus = service.status === 'on' ? 'off' : 'on';

    await dbRun(db,
      'UPDATE kiosk_services SET status = ? WHERE id = ?',
      [newStatus, id]
    );

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'UPDATE',
        'kiosk_services',
        id,
        'admin',
        `Toggled service status: ${service.service_name} (${service.status} → ${newStatus})`
      ]
    );

    logger.info(`Service status toggled: ${service.service_name} (ID: ${id}) → ${newStatus}`);

    res.json({ 
      message: 'Service status updated successfully',
      status: newStatus
    });
  } catch (error) {
    logger.error('Error toggling service status:', error);
    res.status(500).json({ error: 'Failed to toggle service status' });
  }
});

// Delete service
router.delete('/:id', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { id } = req.params;

    // Check if service exists
    const service = await dbGet(db, 'SELECT * FROM kiosk_services WHERE id = ?', [id]);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Delete service
    await dbRun(db, 'DELETE FROM kiosk_services WHERE id = ?', [id]);

    // Log to audit_logs (with Philippine time UTC+8)
    await dbRun(db,
      `INSERT INTO audit_logs (action_taken, table_changes, record_id, perform_by, description, date_timestamp) 
       VALUES (?, ?, ?, ?, ?, datetime('now', '+8 hours'))`,
      [
        'DELETE',
        'kiosk_services',
        id,
        'admin',
        `Deleted service: ${service.service_name}`
      ]
    );

    logger.info(`Service deleted: ${service.service_name} (ID: ${id})`);

    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    logger.error('Error deleting service:', error);
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

module.exports = router;
