import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

/**
 * ไฟล์ตั้งค่าการเชื่อมต่อฐานข้อมูล Microsoft SQL Server
 * ใช้ไลบรารี mssql
 */

const config: sql.config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER || "localhost",
  database: process.env.DB_DATABASE,
  options: {
    encrypt: process.env.MSSQL_ENCRYPT === 'true', 
    trustServerCertificate: process.env.MSSQL_TRUST_SERVER_CERTIFICATE === 'true',
  }
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('✅ เชื่อมต่อ Microsoft SQL Server สำเร็จ!');
    return pool;
  })
  .catch(err => {
    console.error('❌ ไม่สามารถเชื่อมต่อ Microsoft SQL Server ได้:', err.message);
    throw err;
  });

export { sql, poolPromise };
