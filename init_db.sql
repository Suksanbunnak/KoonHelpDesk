-- ==========================================================
-- โครงสร้างฐานข้อมูลสำหรับ Koon HelpDesk System
-- ==========================================================

-- 1. ตารางแผนก (Departments)
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ตารางผู้ใช้งาน (Users)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50) UNIQUE,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    department_id INT,
    phone VARCHAR(20),
    role ENUM('it', 'technician', 'user', 'admin', 'supervisor') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- 3. ตารางหมวดหมู่หลักของตั๋ว (Ticket Categories)
CREATE TABLE IF NOT EXISTS ticket_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    target_department_id INT NOT NULL, -- แผนกที่รับผิดชอบ (เช่น IT หรือ ช่าง)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (target_department_id) REFERENCES departments(id)
);

-- 4. ตารางหมวดหมู่ย่อยของตั๋ว (Ticket Sub-Categories)
CREATE TABLE IF NOT EXISTS ticket_sub_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES ticket_categories(id) ON DELETE CASCADE
);

-- 5. ตารางตั๋ว (Tickets)
CREATE TABLE IF NOT EXISTS tickets (
    id VARCHAR(20) PRIMARY KEY, -- เช่น TK-001
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
    priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    category_id INT,
    sub_category_id INT,
    reporter_id INT NOT NULL, -- ผู้แจ้ง
    assignee_id INT, -- ผู้รับผิดชอบ (อาจยังไม่มี)
    department_id INT NOT NULL, -- ส่งไปที่แผนกไหน
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES ticket_categories(id),
    FOREIGN KEY (sub_category_id) REFERENCES ticket_sub_categories(id),
    FOREIGN KEY (reporter_id) REFERENCES users(id),
    FOREIGN KEY (assignee_id) REFERENCES users(id),
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- 6. ตารางประวัติการแก้ไขตั๋ว (Ticket Edits)
-- รองรับกรณีผู้ใช้ต้องการเพิ่มเติมข้อมูลหลังจากเปิดตั๋วไปแล้ว
CREATE TABLE IF NOT EXISTS ticket_edits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id VARCHAR(20) NOT NULL,
    user_id INT NOT NULL,
    detail TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 7. ตารางความคิดเห็น (Comments)
CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id VARCHAR(20) NOT NULL,
    author_id INT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

-- ==========================================================
-- ข้อมูลตัวอย่าง (Seed Data)
-- ==========================================================

-- เพิ่มแผนก
INSERT INTO departments (name) VALUES ('IT (เทคโนโลยีสารสนเทศ)'), ('Technician (ช่างซ่อมบำรุง)'), ('HR (ทรัพยากรบุคคล)'), ('Sales (ฝ่ายขาย)');

-- เพิ่มผู้ใช้
INSERT INTO users (employee_id, username, password, first_name, last_name, department_id, phone, role) VALUES 
('EMP-001', 'admin', 'password', 'สมชาย', 'ใจดี', 1, '081-111-1111', 'admin'),
('EMP-002', 'tech1', 'password', 'ณัฐพล', 'เก่งงาน', 2, '082-222-2222', 'technician'),
('EMP-003', 'user1', 'password', 'วิภา', 'สวยงาม', 3, '083-333-3333', 'user');

-- เพิ่มหมวดหมู่หลัก (ผูกกับแผนก)
INSERT INTO ticket_categories (name, target_department_id) VALUES 
('ฮาร์ดแวร์ (Hardware)', 1), 
('ซอฟต์แวร์ (Software)', 1), 
('เครือข่าย (Network)', 1),
('ซ่อมแซมอาคารสถานที่', 2),
('ระบบไฟฟ้า', 2),
('ระบบประปา', 2);

-- เพิ่มหมวดหมู่ย่อย
INSERT INTO ticket_sub_categories (category_id, name) VALUES 
(1, 'คอมพิวเตอร์เปิดไม่ติด'), (1, 'หน้าจอพัง'), (1, 'เมาส์/คีย์บอร์ดเสีย'),
(2, 'ติดตั้งโปรแกรม'), (2, 'ระบบใช้งานไม่ได้ (Error)'), (2, 'ขอสิทธิ์เข้าถึงข้อมูล'),
(3, 'อินเทอร์เน็ตใช้งานไม่ได้'), (3, 'สัญญาณ Wi-Fi อ่อน'),
(4, 'แอร์ไม่เย็น'), (4, 'ประตูล็อกชำรุด'),
(5, 'หลอดไฟขาด'), (5, 'ปลั๊กไฟชำรุด'),
(6, 'ก๊อกน้ำรั่ว'), (6, 'ท่อตัน');
