/**
 * ไฟล์นี้เก็บ TypeScript interfaces และ types ทั้งหมดที่ใช้ในระบบ Help Desk
 * ครอบคลุมโมเดลข้อมูลของตั๋ว, ความคิดเห็น, ฟอร์มข้อมูล, ตัวกรอง,
 * หมวดหมู่/หมวดหมู่ย่อย จาก DB, และประวัติการแก้ไข
 */

// สถานะของตั๋ว — ใช้กำหนดขั้นตอนการทำงานของตั๋วแต่ละใบ
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

// ระดับความสำคัญ — ใช้จัดลำดับความเร่งด่วนของตั๋ว
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

// หมวดหมู่ของตั๋ว (legacy — ใช้ร่วมกับ in-memory fallback)
export type TicketCategory = 'bug' | 'feature_request' | 'support' | 'documentation' | 'other';

// แผนกที่รับผิดชอบตั๋ว
export type TicketDepartment = 'it' | 'technician';

// ============================================================
// หมวดหมู่จาก DB — ใช้สำหรับ dropdown ในฟอร์มเปิดตั๋ว
// ============================================================
export interface CategoryItem {
  id: number;
  name: string;
  target_department_id: number;
}

export interface SubCategoryItem {
  id: number;
  category_id: number;
  name: string;
}

// ============================================================
// ประวัติการแก้ไข/เพิ่มเติมข้อมูลหลังเปิดตั๋ว
// ============================================================
export interface TicketEdit {
  id: number;
  ticket_id: string;
  user_id: number;
  user_name?: string;   // join มาจาก users
  detail: string;
  created_at: string;    // ISO timestamp
}

// โมเดลข้อมูลของความคิดเห็นในตั๋ว
export interface Comment {
  id: string;           // รหัสเฉพาะของความคิดเห็น
  ticketId: string;     // รหัสตั๋วที่ความคิดเห็นนี้สังกัดอยู่
  author: string;       // ชื่อผู้เขียนความคิดเห็น
  content: string;      // เนื้อหาของความคิดเห็น
  createdAt: Date;      // วันเวลาที่สร้างความคิดเห็น
}

// โมเดลข้อมูลหลักของตั๋วแจ้งปัญหา
export interface Ticket {
  id: string;                       // รหัสเฉพาะของตั๋ว
  title: string;                    // หัวข้อของตั๋ว — อธิบายปัญหาโดยสรุป
  description: string;              // รายละเอียดของปัญหาหรือคำร้องขอ
  status: TicketStatus;             // สถานะปัจจุบันของตั๋ว
  priority: TicketPriority;         // ระดับความสำคัญของตั๋ว
  category: TicketCategory;         // หมวดหมู่ (legacy)
  category_id?: number;             // FK → ticket_categories
  categoryName?: string;            // ชื่อหมวดหมู่ (join)
  sub_category_id?: number;         // FK → ticket_sub_categories
  subCategoryName?: string;         // ชื่อหมวดหมู่ย่อย (join)
  createdAt: Date;                  // วันเวลาที่สร้างตั๋ว
  updatedAt: Date;                  // วันเวลาที่อัปเดตตั๋วล่าสุด
  assignee: string | null;          // ผู้รับผิดชอบ (อาจยังไม่มีการมอบหมาย)
  reporter: string;                 // ชื่อผู้แจ้งปัญหา
  reporterPhone?: string;           // เบอร์โทรผู้แจ้ง
  reporterDepartment?: string;      // แผนกของผู้แจ้ง
  // [แก้ไขล่าสุด]: เพิ่มฟิลด์ reporterRole เพื่ออ้างอิง Role (เช่น 'it') สำหรับเอาไปโชว์ในช่องแผนกผู้แจ้ง
  reporterRole?: string;            // บทบาท (Role) ของผู้แจ้ง
  department: TicketDepartment;     // แผนกรับผิดชอบ (ปลายทาง)
  department_id?: number;           // FK → departments (ปลายทาง)
  comments: Comment[];              // รายการความคิดเห็นทั้งหมดในตั๋ว
  edits?: TicketEdit[];             // ประวัติการแก้ไข (Audit log)
  
  // สำหรับใบแจ้งซ่อมช่าง (Technician)
  asset_code?: string;
  asset_name?: string;
  brand?: string;
  model_name?: string;
  serial_no?: string;
  received_date?: string;
  accessories?: string;
  needed_date?: string;
  contact_phone?: string;
}

// ข้อมูลที่ใช้ในฟอร์มสร้างตั๋ว — มีข้อมูลผู้แจ้งครบถ้วน
export interface TicketFormData {
  title: string;                    // หัวข้อของตั๋ว
  description: string;              // รายละเอียดของปัญหา
  priority: TicketPriority;         // ระดับความสำคัญ
  category?: TicketCategory;        // หมวดหมู่ (legacy fallback)
  category_id?: number;             // FK → ticket_categories
  sub_category_id?: number;         // FK → ticket_sub_categories
  assignee?: string;                // ผู้รับผิดชอบ (ซ่อนไว้)
  reporter: string;                 // ผู้แจ้งปัญหา (ชื่อ-นามสกุล)
  reporter_id?: number;             // FK → users
  employeeId?: string;              // รหัสพนักงาน
  firstName?: string;               // ชื่อ
  lastName?: string;                // นามสกุล
  phone?: string;                   // เบอร์โทรติดต่อกลับ
  reporterDepartmentId?: number;    // แผนกของผู้แจ้ง (FK → departments)
  reporterDepartmentName?: string;  // ชื่อแผนกผู้แจ้ง
  department: TicketDepartment;     // แผนกปลายทางรับงาน
  department_id?: number;           // FK → departments (ปลายทาง)

  // สำหรับใบแจ้งซ่อมช่าง (Technician)
  asset_code?: string;
  asset_name?: string;
  brand?: string;
  model_name?: string;
  serial_no?: string;
  received_date?: string;
  accessories?: string;
  needed_date?: string;
  contact_phone?: string;
}

// ตัวกรองที่ใช้ค้นหาและกรองตั๋ว — ทุกฟิลด์เป็น optional
export interface TicketFilter {
  status?: TicketStatus | 'all';     // กรองตามสถานะ
  priority?: TicketPriority | 'all'; // กรองตามความสำคัญ
  searchQuery?: string;              // คำค้นหาอิสระ
  category?: TicketCategory | 'all'; // กรองตามหมวดหมู่
}

// ============================================================
// ค่าคงที่สำหรับแสดงผลข้อความภาษาไทย
// ============================================================
export const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'เปิดอยู่',
  in_progress: 'กำลังดำเนินการ',
  resolved: 'แก้ไขแล้ว',
  closed: 'ปิดแล้ว',
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'ต่ำ',
  medium: 'ปานกลาง',
  high: 'สูง',
  critical: 'วิกฤต',
};

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  bug: 'บั๊ก',
  feature_request: 'คำขอฟีเจอร์',
  support: 'สนับสนุน',
  documentation: 'เอกสาร',
  other: 'อื่น ๆ',
};
