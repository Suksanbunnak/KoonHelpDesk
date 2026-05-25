import { Request, Response } from 'express';
import { poolPromise, sql } from '../config/db-mssql';
import mysqlPool from '../config/db-mysql';
import jwt from 'jsonwebtoken';

/**
 * ============================================================
 * LOGIN
 * ============================================================
 */
export const login = async (
  req: Request,
  res: Response
) => {

  try {

    /**
     * ========================================================
     * รับค่าจาก Frontend
     * ========================================================
     */
    const {
      username,
      password
    } = req.body;

    console.log(
      'BODY =',
      req.body
    );

    /**
     * ========================================================
     * CONNECT DATABASE
     * ========================================================
     */
    const pool =
      await poolPromise;

    /**
     * ========================================================
     * QUERY USER
     * ========================================================
     */
    const result =
      await pool
        .request()

        .input(
          'Username',
          sql.VarChar,
          username
        )

        .input(
          'Password',
          sql.VarChar,
          password
        )

        .query(`
          SELECT *
          FROM TABUSRPCPF

          WHERE UPPER(
            LTRIM(RTRIM(TURUSRCOD))
          )

          =

          UPPER(
            LTRIM(RTRIM(@Username))
          )

          AND

          UPPER(
            LTRIM(RTRIM(TURPASWRD))
          )

          =

          UPPER(
            LTRIM(RTRIM(@Password))
          )
        `);

    /**
     * ========================================================
     * LOGIN FAIL
     * ========================================================
     */
    if (
      result.recordset.length === 0
    ) {

      return res
        .status(401)
        .json({
          message:
            'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
        });
    }

    /**
     * ========================================================
     * USER DATA
     * ========================================================
     */
    const user =
      result.recordset[0];

    /**
     * ========================================================
     * DEPARTMENT CODE
     * ========================================================
     */
    const deptCode =
      user.TURDIVCOD
        ?.trim();

    /**
     * ========================================================
     * POSITION
     * ========================================================
     */
    const position =
      user.TURPOSITION
        ?.trim();

    /**
     * ========================================================
     * DEBUG
     * ========================================================
     */
    console.log(
      'DEPT CODE =',
      deptCode
    );

    console.log(
      'POSITION =',
      position
    );

    /**
     * ========================================================
     * MAP ROLE
     * ========================================================
     * 1103 = IT
     * 1109 = TECHNICIAN
     * อื่น ๆ = USER
     */
    let role = 'user';

    /**
     * ========================================================
     * IT
     * ========================================================
     */
    if (
      deptCode === '1103'
    ) {

      role = 'it';

      /**
       * หัวหน้า IT
       */
      if (
        position?.includes(
          'รักษาการหัวหน้าแผนก'
        )
      ) {

        role = 'admin';
      }
    }

    /**
     * ========================================================
     * TECHNICIAN
     * ========================================================
     */
    else if (
      deptCode === '1109'
    ) {

      role = 'technician';

      /**
       * หัวหน้าช่าง
       */
      if (
        position?.includes(
          'รักษาการหัวหน้าแผนก'
        )
      ) {

        role = 'supervisor';
      }
    }

    console.log(
      'ROLE =',
      role
    );

    /**
     * ========================================================
     * SYNC USER TO MYSQL (phpMyAdmin)
     * ========================================================
     */
    let mysqlUserId: number | null = null;
    try {
      // ตรวจสอบว่ามีผู้ใช้นี้ใน MySQL หรือยัง
      const [existingUsers]: any = await mysqlPool.query(
        'SELECT id FROM users WHERE username = ?',
        [user.TURUSRCOD?.trim()]
      );

      if (existingUsers.length === 0) {
        console.log(`⚠️ ไม่พบข้อมูลผู้ใช้ ${user.TURUSRCOD?.trim()} ใน MySQL กำลังทำการสร้างบัญชีใหม่...`);
        // ถ้ายังไม่มี ให้ทำการ insert
        const [insertResult]: any = await mysqlPool.query(
          `INSERT INTO users (employee_id, username, password, first_name, department_id, role)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            user.TURUSRCOD?.trim(),
            user.TURUSRCOD?.trim(),
            user.TURPASWRD?.trim(),
            user.TURUSRNAM?.trim(),
            user.TURDIVCOD?.trim(),
            role // ใช้ role ที่คำนวณไว้ ('admin', 'it', 'user', 'technician', 'supervisor')
          ]
        );
        mysqlUserId = insertResult.insertId;
        console.log(`✅ ซิงค์ข้อมูลผู้ใช้ ${user.TURUSRCOD?.trim()} ลง MySQL สำเร็จ`);
      } else {
        mysqlUserId = existingUsers[0].id;
        console.log(`ℹ️ ผู้ใช้ ${user.TURUSRCOD?.trim()} มีข้อมูลใน MySQL แล้ว (ข้ามการ Insert)`);
      }
    } catch (mysqlErr) {
      console.error('❌ เกิดข้อผิดพลาดในการซิงค์ข้อมูลกับ MySQL:', mysqlErr);
      // เราอาจจะไม่โยน error ทิ้งไปเพื่อไม่ให้กระทบกับการ login หลัก
    }

    /**
     * ========================================================
     * CREATE JWT TOKEN
     * ========================================================
     */
    const token =
      jwt.sign(

        {
          username:
            user.TURUSRCOD,

          role,
        },

        process.env.JWT_SECRET ||
        'secretkey',

        {
          // ⚠️ แก้ไขเวลาล็อกอินหมดอายุ (ไม่มีการเคลื่อนไหว) ตรงนี้!
          // ตัวอย่าง: '1h' = 1 ชั่วโมง, '30m' = 30 นาที, '1d' = 1 วัน
          expiresIn: '1d',
        }
      );

    /**
     * ========================================================
     * SUCCESS RESPONSE
     * ========================================================
     */
    return res.json({

      token,

      user: {
        /**
         * id (MySQL users table PK)
         */
        id: mysqlUserId ? mysqlUserId.toString() : '',

        /**
         * username
         */
        username:
          user.TURUSRCOD,

        /**
         * display name
         */
        displayName:
          user.TURUSRNAM,

        /**
         * department code
         */
        deptCode:
          user.TURDIVCOD,

        /**
         * position
         */
        position:
          user.TURPOSITION,

        /**
         * role
         */
        role,
      },
    });

  } catch (error) {

    console.error(
      'LOGIN ERROR =',
      error
    );

    return res
      .status(500)
      .json({
        message:
          'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์',
      });
  }
};

/**
 * ============================================================
 * GET CURRENT USER
 * ============================================================
 */
export const getMe = async (
  req: Request,
  res: Response
) => {

  res.json({
    message:
      'ระบบ Get Me พร้อมใช้งาน',
  });
};