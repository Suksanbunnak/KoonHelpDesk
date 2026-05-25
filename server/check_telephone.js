require('ts-node/register');
const db = require('./config/db-mysql').default;
db.query('DESCRIBE telephone_num').then(([rows]) => {
  console.log('=== STRUCTURE ===');
  console.log(rows);
  return db.query('SELECT * FROM telephone_num LIMIT 10');
}).then(([rows]) => {
  console.log('=== DATA ===');
  console.log(rows);
  process.exit(0);
}).catch(console.error);
