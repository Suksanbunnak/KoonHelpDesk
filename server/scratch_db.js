require('ts-node/register');
const db = require('./config/db-mysql').default;
const query = `
  ALTER TABLE tickets 
  ADD COLUMN asset_code VARCHAR(255) NULL,
  ADD COLUMN asset_name VARCHAR(255) NULL,
  ADD COLUMN brand VARCHAR(255) NULL,
  ADD COLUMN model_name VARCHAR(255) NULL,
  ADD COLUMN serial_no VARCHAR(255) NULL,
  ADD COLUMN received_date DATE NULL,
  ADD COLUMN accessories TEXT NULL,
  ADD COLUMN needed_date DATE NULL
`;
db.query(query).then(() => {
  console.log('Database altered successfully');
  process.exit(0);
}).catch((err) => {
  if (err.code === 'ER_DUP_FIELDNAME') {
    console.log('Columns already exist.');
    process.exit(0);
  } else {
    console.error(err);
    process.exit(1);
  }
});
