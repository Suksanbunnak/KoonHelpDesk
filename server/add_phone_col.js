require('ts-node/register');
const db = require('./config/db-mysql').default;
db.query("ALTER TABLE tickets ADD COLUMN contact_phone VARCHAR(50) NULL").then(() => {
  console.log('Added contact_phone column');
  process.exit(0);
}).catch((err) => {
  if (err.code === 'ER_DUP_FIELDNAME') {
    console.log('Column already exists.');
    process.exit(0);
  }
  console.error(err);
  process.exit(1);
});
