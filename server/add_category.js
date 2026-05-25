require('ts-node/register');
const db = require('./config/db-mysql').default;
db.query("INSERT INTO ticket_categories (name, target_department_id) VALUES ('ซ่อมแซมทรัพย์สิน', 2)").then(([result]) => {
  console.log('Category inserted with ID:', result.insertId);
  process.exit(0);
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
