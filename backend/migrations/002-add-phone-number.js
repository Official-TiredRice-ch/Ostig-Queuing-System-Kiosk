// Migration: Add phone_number column to queue table (example for future use)

const addPhoneNumberColumn = (db) => {
  return new Promise((resolve, reject) => {
    // First check if column exists
    db.all("PRAGMA table_info(queue)", (err, columns) => {
      if (err) {
        reject(err);
        return;
      }
      
      const hasPhoneNumber = columns.some(col => col.name === 'phone_number');
      
      if (!hasPhoneNumber) {
        console.log('Adding phone_number column to queue table...');
        db.run("ALTER TABLE queue ADD COLUMN phone_number TEXT", (alterErr) => {
          if (alterErr) {
            reject(alterErr);
          } else {
            console.log('✅ phone_number column added successfully');
            resolve();
          }
        });
      } else {
        console.log('✅ phone_number column already exists');
        resolve();
      }
    });
  });
};

module.exports = { addPhoneNumberColumn };