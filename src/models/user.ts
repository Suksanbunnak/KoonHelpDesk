/**
 * user.ts — โมเดลข้อมูลผู้ใช้งานและบทบาท (User & Role)
 * ใช้กำหนดประเภทผู้ใช้ 3 บทบาท: IT, ช่าง (Technician), ผู้ใช้ทั่วไป (User)
 * แต่ละบทบาทมีสิทธิ์เข้าถึงหน้าต่าง ๆ ที่แตกต่างกัน
 */

// บทบาทของผู้ใช้ — กำหนดสิทธิ์การเข้าถึงหน้าต่าง ๆ
export type UserRole ='it' |'technician' | 'user' | 'admin' | 'supervisor';

// โมเดลข้อมูลผู้ใช้งาน
export interface User {
  id: string;              // รหัสเฉพาะของผู้ใช้ (PK ในตาราง users)
  employeeId?: string;     // รหัสพนักงาน เช่น EMP-001
  username: string;        // ชื่อผู้ใช้สำหรับล็อกอิน
  password: string;        // รหัสผ่าน (ในระบบจริงควรเข้ารหัส)
  displayName: string;     // ชื่อที่แสดงในระบบ (อาจสร้างจาก firstName + lastName)
  firstName?: string;      // ชื่อ
  lastName?: string;       // นามสกุล
  departmentId?: number;   // รหัสแผนกที่สังกัด (FK → departments)
  departmentName?: string; // ชื่อแผนกที่สังกัด (join มาจาก departments)
  phone?: string;          // เบอร์โทรติดต่อกลับ
  role: UserRole;          // บทบาทของผู้ใช้
}

// ค่าคงที่สำหรับแสดงชื่อบทบาทเป็นภาษาไทย
export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'IT Admin',
  it: 'เจ้าหน้าที่ IT',
  supervisor: 'หัวหน้าช่าง',
  technician: 'ช่างเทคนิค',
  user: 'ผู้ใช้งาน',
};

/**
 * ============================================================
 * ROLE COLORS
 * ============================================================
 * สี badge ของแต่ละ role
 */

export const ROLE_COLORS: Record<UserRole, string> = {
  admin: 'text-red-400',
  it: 'text-accent',
  supervisor: 'text-orange-400',
  technician: 'text-status-progress',
  user: 'text-status-open',
};