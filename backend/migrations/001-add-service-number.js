// Migration: Add service_number column to queue table

const addServiceNumberColumn = (db) => {
  return new Promise((resolve, reject) => {
    // First check if column exists
    db.all("PRAGMA table_info(queue)", (err, columns) => {
      if (err) {
        reject(err);
        return;
      }
      
      const hasServiceNumber = columns.some(col => col.name === 'service_number');
      
      if (!hasServiceNumber) {
        console.log('Adding service_number column to queue table...');
        db.run("ALTER TABLE queue ADD COLUMN service_number TEXT", (alterErr) => {
          if (alterErr) {
            reject(alterErr);
          } else {
            console.log('✅ service_number column added successfully');
            resolve();
          }
        });
      } else {
        console.log('✅ service_number column already exists');
        resolve();
      }
    });
  });
};

module.exports = { addServiceNumberColumn };