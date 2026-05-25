import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT),

    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,

    database: process.env.MYSQL_DATABASE,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection()
  .then(connection => {
    console.log('✅ เชื่อมต่อ MySQL สำเร็จ!');
    connection.release();
  })
  .catch(err => {
    console.error('❌ MySQL Error:', err.message);
  });

export default pool;