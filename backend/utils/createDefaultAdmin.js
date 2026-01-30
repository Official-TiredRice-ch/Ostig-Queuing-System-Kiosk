const bcrypt = require('bcrypt');

/**
 * Creates a default admin account if no accounts exist
 * Default credentials:
 *   Username: admin
 *   Password: admin123
 */
async function createDefaultAdmin(db) {
  return new Promise((resolve, reject) => {
    // First, check if any accounts exist
    db.get('SELECT COUNT(*) as count FROM accounts', async (err, row) => {
      if (err) {
        console.error('Error checking accounts:', err);
        reject(err);
        return;
      }

      // If accounts exist, skip creation
      if (row.count > 0) {
        console.log(`✅ Found ${row.count} existing admin account(s)`);
        resolve();
        return;
      }

      // No accounts exist, create default admin
      console.log('📝 No admin accounts found. Creating default admin...');

      try {
        // Default admin credentials
        const defaultAdmin = {
          name: 'Default Admin',
          email: 'admin@teller.local',
          username: 'admin',
          password: 'admin123',
        };

        // Hash the password
        const hashedPassword = await bcrypt.hash(defaultAdmin.password, 10);

        // Insert default admin
        db.run(
          `INSERT INTO accounts (name, email, username, password) VALUES (?, ?, ?, ?)`,
          [defaultAdmin.name, defaultAdmin.email, defaultAdmin.username, hashedPassword],
          function (err) {
            if (err) {
              console.error('❌ Error creating default admin:', err);
              reject(err);
              return;
            }

            console.log('✅ Default admin account created successfully!');
            console.log('');
            console.log('========================================');
            console.log('🔑 DEFAULT ADMIN CREDENTIALS');
            console.log('========================================');
            console.log('Username: admin');
            console.log('Password: admin123');
            console.log('');
            console.log('⚠️  IMPORTANT: Change this password after first login!');
            console.log('========================================');
            console.log('');

            resolve();
          }
        );
      } catch (error) {
        console.error('❌ Error hashing password:', error);
        reject(error);
      }
    });
  });
}

module.exports = { createDefaultAdmin };
