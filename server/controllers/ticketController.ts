import { Request, Response } from 'express';
import mysqlDb from '../config/db-mysql';

const sendLineMessage = async (token: string | undefined, to: string | undefined, messages: any[]) => {
  if (!token || !to) return;

  try {
    const res = await fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ to, messages })
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('LINE API Error Response:', res.status, errorText);
    }
  } catch (err) {
    console.error('LINE Messaging API Error:', err);
  }
};

/**
 * ดึงรายการตั๋วทั้งหมด (รองรับการกรอง)
 */
export const getAllTickets = async (req: Request, res: Response) => {
  try {
    const { status, priority, department_id, reporter_id } = req.query;
    let query = `
      SELECT t.*, 
             /* [แก้ไขล่าสุด]: เพิ่มการดึง u.role มาด้วย เพื่อใช้ตรวจสอบว่าผู้แจ้งเป็นบทบาทไหน (เช่น เจ้าหน้าที่ IT) */
             u.first_name, u.last_name, u.department_id as reporter_department_id, u.phone as reporter_phone, u.role as reporter_role,
             d.name as reporter_department_name,
             a.first_name as assignee_first_name, a.last_name as assignee_last_name,
             c.name as category_name,
             sc.name as sub_category_name
      FROM tickets t
      LEFT JOIN users u ON t.reporter_id = u.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN users a ON t.assignee_id = a.id
      LEFT JOIN ticket_categories c ON t.category_id = c.id
      LEFT JOIN ticket_sub_categories sc ON t.sub_category_id = sc.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }
    if (priority) {
      query += ' AND t.priority = ?';
      params.push(priority);
    }
    if (department_id) {
      // สำหรับ Admin/Technician ดูของแผนกเป้าหมาย
      query += ' AND t.department_id = ?';
      params.push(department_id);
    }
    if (reporter_id) {
      // สำหรับกรองตามผู้แจ้ง
      query += ' AND t.reporter_id = ?';
      params.push(reporter_id);
    }

    query += ' ORDER BY t.created_at DESC';

    const [rows] = await mysqlDb.query(query, params);
    return res.json(rows);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * ดึงข้อมูลตั๋วรายรายการ พร้อมประวัติการแก้ไข
 */
export const getTicketById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const [rows]: any = await mysqlDb.query(`
      SELECT t.*, 
             /* [แก้ไขล่าสุด]: ดึง u.role ออกมาเพื่อใช้งานใน Frontend (เช่น แสดงในใบแจ้งซ่อม) */
             u.first_name, u.last_name, u.department_id as reporter_department_id, u.phone as reporter_phone, u.role as reporter_role,
             d.name as reporter_department_name,
             a.first_name as assignee_first_name, a.last_name as assignee_last_name,
             c.name as category_name,
             sc.name as sub_category_name
      FROM tickets t
      LEFT JOIN users u ON t.reporter_id = u.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN users a ON t.assignee_id = a.id
      LEFT JOIN ticket_categories c ON t.category_id = c.id
      LEFT JOIN ticket_sub_categories sc ON t.sub_category_id = sc.id
      WHERE t.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'ไม่พบตั๋วที่ระบุ' });
    }

    const ticket = rows[0];

    // ดึงประวัติการแก้ไข
    const [edits]: any = await mysqlDb.query(`
      SELECT e.*, u.first_name, u.last_name
      FROM ticket_edits e
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.ticket_id = ?
      ORDER BY e.created_at ASC
    `, [id]);

    ticket.edits = edits;

    return res.json(ticket);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * ดึงรายการเบอร์โทรจากตาราง telephone
 */
export const getTelephones = async (_req: Request, res: Response) => {
  try {
    const [rows]: any = await mysqlDb.query('SELECT id, telephone_num FROM telephone ORDER BY telephone_num ASC');
    res.json(rows);
  } catch (error: any) {
    console.error('Error fetching telephones:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * สร้างตั๋วใหม่
 */
export const createTicket = async (req: Request, res: Response) => {
  try {
    const { 
      title, description, priority, category_id, sub_category_id, 
      reporter_id, department_id,
      asset_code, asset_name, brand, model_name, serial_no, received_date, accessories, needed_date,
      contact_phone
    } = req.body;
    // สร้าง Ticket ID แบบ YYYYMMDD-XXX
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}${mm}${dd}`;

    // ค้นหาเลขรันล่าสุดของวันนี้
    const [latestRows]: any = await mysqlDb.query(
      `SELECT id FROM tickets WHERE id LIKE ? ORDER BY id DESC LIMIT 1`,
      [`${dateStr}-%`]
    );

    let runningNum = 1;
    if (latestRows && latestRows.length > 0) {
      const lastId = latestRows[0].id;
      const parts = lastId.split('-'); // ["20260518", "001"]
      if (parts.length === 2) {
        runningNum = parseInt(parts[1], 10) + 1;
      }
    }

    const ticketId = `${dateStr}-${String(runningNum).padStart(3, '0')}`;

    const [result]: any = await mysqlDb.query(`
      INSERT INTO tickets (
        id, title, description, status, priority, 
        category_id, sub_category_id, 
        reporter_id, department_id,
        asset_code, asset_name, brand, model_name, serial_no, received_date, accessories, needed_date,
        contact_phone
      )
      VALUES (?, ?, ?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      ticketId, title, description, priority, category_id || null, sub_category_id || null, 
      reporter_id || null, department_id || 1,
      asset_code || null, asset_name || null, brand || null, model_name || null, 
      serial_no || null, received_date || null, accessories || null, needed_date || null,
      contact_phone || null
    ]);

    res.status(201).json({ message: 'สร้างตั๋วสำเร็จ', id: ticketId });

    // ดึงข้อมูลผู้แจ้ง
    const [userRows]: any = await mysqlDb.query(
      `SELECT first_name, last_name FROM users WHERE id = ?`,
      [reporter_id]
    );
    const reporterName = userRows.length > 0 ? `${userRows[0].first_name} ${userRows[0].last_name}` : 'ไม่ทราบชื่อ';

    const flexMessage = {
      type: "flex",
      altText: `แจ้งซ่อมใหม่: ${title}`,
      contents: {
        type: "bubble",
        header: {
          type: "box",
          layout: "vertical",
          contents: [
            { type: "text", text: "📢 มีรายการแจ้งซ่อมใหม่!", weight: "bold", size: "lg", color: "#ffffff" }
          ],
          backgroundColor: priority === 'high' || priority === 'critical' ? "#E11D48" : "#2563EB"
        },
        body: {
          type: "box",
          layout: "vertical",
          contents: [
            {
              type: "box", layout: "baseline", contents: [
                { type: "text", text: "เลขที่", color: "#aaaaaa", size: "sm", flex: 1 },
                { type: "text", text: ticketId, wrap: true, color: "#666666", size: "sm", flex: 3 }
              ]
            },
            {
              type: "box", layout: "baseline", margin: "md", contents: [
                { type: "text", text: "หัวข้อ", color: "#aaaaaa", size: "sm", flex: 1 },
                { type: "text", text: title, wrap: true, color: "#666666", size: "sm", flex: 3, weight: "bold" }
              ]
            },
            {
              type: "box", layout: "baseline", margin: "md", contents: [
                { type: "text", text: "ผู้แจ้ง", color: "#aaaaaa", size: "sm", flex: 1 },
                { type: "text", text: reporterName, wrap: true, color: "#666666", size: "sm", flex: 3 }
              ]
            },
            {
              type: "box", layout: "baseline", margin: "md", contents: [
                { type: "text", text: "รายละเอียด", color: "#aaaaaa", size: "sm", flex: 1 },
                { type: "text", text: description, wrap: true, color: "#666666", size: "sm", flex: 3 }
              ]
            },
            {
              type: "box", layout: "baseline", margin: "md", contents: [
                { type: "text", text: "ความสำคัญ", color: "#aaaaaa", size: "sm", flex: 1 },
                { type: "text", text: priority, wrap: true, color: priority === 'high' || priority === 'critical' ? "#E11D48" : "#2563EB", size: "sm", flex: 3, weight: "bold" }
              ]
            }
          ]
        }
      }
    };

    const itToken = process.env.LINE_CHANNEL_ACCESS_TOKEN_IT;
    const itGroupId = process.env.LINE_GROUP_ID_IT;
    const techToken = process.env.LINE_CHANNEL_ACCESS_TOKEN_TECHNICIAN;
    const techGroupId = process.env.LINE_GROUP_ID_TECHNICIAN;

    // แจ้งเตือนเฉพาะแผนกที่รับผิดชอบ
    // 1 = IT, 2 = Technician (อ้างอิงจาก init_db.sql)
    if (Number(department_id) === 1 && itGroupId) {
      sendLineMessage(itToken, itGroupId, [flexMessage]);
    } else if (Number(department_id) === 2 && techGroupId) {
      sendLineMessage(techToken, techGroupId, [flexMessage]);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * อัปเดตตั๋ว (สถานะ, ผู้รับผิดชอบ)
 */
export const updateTicket = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, assignee_id } = req.body;

    let updates = [];
    let params = [];

    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }

    if (assignee_id !== undefined) {
      updates.push('assignee_id = ?');
      params.push(assignee_id);
    }

    if (updates.length > 0) {
      params.push(id);
      const query = `UPDATE tickets SET ${updates.join(', ')} WHERE id = ?`;
      await mysqlDb.query(query, params);
    }

    res.json({ message: `อัปเดตตั๋ว ${id} สำเร็จ` });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * เพิ่มประวัติการแก้ไขเพิ่มเติม (Edits)
 */
export const addTicketEdit = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // ticket_id
    const { user_id, detail } = req.body;

    await mysqlDb.query(
      'INSERT INTO ticket_edits (ticket_id, user_id, detail) VALUES (?, ?, ?)',
      [id, user_id, detail]
    );

    res.status(201).json({ message: 'เพิ่มข้อมูลอัปเดตสำเร็จ' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * ดึงหมวดหมู่ทั้งหมด
 */
export const getCategories = async (req: Request, res: Response) => {
  try {
    const [categories] = await mysqlDb.query('SELECT * FROM ticket_categories');
    const [subCategories] = await mysqlDb.query('SELECT * FROM ticket_sub_categories');
    res.json({ categories, subCategories });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * สรุป KPI Dashboard
 */
export const getKPISummary = async (req: Request, res: Response) => {
  try {
    const [rows]: any = await mysqlDb.query(`
      SELECT 
        COUNT(*) as total_tickets,
        SUM(CASE WHEN status = 'resolved' OR status = 'closed' THEN 1 ELSE 0 END) as completed_tickets,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_tickets
      FROM tickets
    `);
    res.json(rows[0] || {});
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * AI Evaluation (Mock)
 */
export const aiEvaluateTicket = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // Mock response for AI evaluation
    const evaluation = {
      analysis: "ปัญหาเกิดจากฮาร์ดแวร์เสื่อมสภาพตามการใช้งาน",
      recommendation: "แนะนำให้เปลี่ยนอะไหล่ใหม่เพื่อป้องกันปัญหาเกิดซ้ำ",
      risk_level: "Medium",
      trend: "ปัญหานี้พบได้บ่อยในอุปกรณ์รุ่นเดียวกันที่มีอายุมากกว่า 3 ปี"
    };
    res.json(evaluation);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
