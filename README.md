# 🎫 KoonHelpDesk — ระบบจัดการตั๋วแจ้งปัญหา

ระบบ Help Desk Ticket ที่สร้างด้วย **React**, **TypeScript** และ **Tailwind CSS v4**
พร้อม UI ทันสมัย, dark theme, glassmorphism effects และ micro-animations

---

## 📋 คุณสมบัติหลัก

- ✅ **สร้างตั๋วใหม่** — ฟอร์มกรอกข้อมูลครบถ้วนพร้อม validation
- ✅ **ดูรายการตั๋ว** — แสดงเป็น grid พร้อมค้นหาและกรองผล
- ✅ **ดูรายละเอียดตั๋ว** — แผงเลื่อนเข้ามาจากด้านขวาพร้อมข้อมูลครบ
- ✅ **เปลี่ยนสถานะ** — Open → In Progress → Resolved → Closed
- ✅ **เพิ่มความคิดเห็น** — thread ความคิดเห็นในแต่ละตั๋ว
- ✅ **ลบตั๋ว** — พร้อมยืนยันก่อนลบ
- ✅ **แดชบอร์ดสถิติ** — แสดงจำนวนตั๋วแต่ละสถานะ
- ✅ **กรองตามสถานะ/ความสำคัญ/หมวดหมู่** — หลายเงื่อนไขพร้อมกัน
- ✅ **ค้นหาด้วยคำอิสระ** — พร้อม debounce

---

## 🏗️ สถาปัตยกรรมโปรเจค

```
src/
├── components/              ← คอมโพเนนต์ UI ทั้งหมด
│   ├── Badge/               ← ป้ายสถานะ/ความสำคัญ
│   ├── Button/              ← ปุ่มที่ใช้ซ้ำได้
│   ├── Modal/               ← หน้าต่างป๊อปอัพ
│   ├── SearchBar/           ← ช่องค้นหาพร้อม debounce
│   ├── Sidebar/             ← แถบนำทางด้านซ้าย
│   ├── StatsBar/            ← การ์ดสถิติ
│   ├── TicketCard/          ← การ์ดตัวอย่างตั๋ว
│   ├── TicketDetail/        ← แผงรายละเอียดตั๋ว
│   ├── TicketForm/          ← ฟอร์มสร้างตั๋ว
│   └── TicketList/          ← รายการตั๋วพร้อมตัวกรอง
├── models/                  ← TypeScript interfaces & types
│   └── ticket.ts            ← Ticket, Comment, TicketFormData, TicketFilter
├── services/                ← ชั้นบริการข้อมูล (Business Logic)
│   └── ticketService.ts     ← CRUD operations + in-memory store
├── App.tsx                  ← คอมโพเนนต์หลัก
├── index.css                ← Tailwind CSS v4 + custom theme
└── main.tsx                 ← จุดเริ่มต้น
```

---

## 🛠️ เทคโนโลยีที่ใช้

| เทคโนโลยี | เวอร์ชัน | หน้าที่ |
|---|---|---|
| React | 19.x | UI Library |
| TypeScript | 6.x | Type Safety |
| Tailwind CSS | 4.x | Utility-First CSS |
| Vite | 8.x | Build Tool & Dev Server |

---

## 🚀 การติดตั้งและรัน

### ข้อกำหนดเบื้องต้น
- **Node.js** เวอร์ชัน 18 ขึ้นไป
- **npm** เวอร์ชัน 9 ขึ้นไป

### ขั้นตอนการติดตั้ง

```bash
# 1. โคลนโปรเจคหรือเข้าไปที่โฟลเดอร์โปรเจค
cd KoonHelpDesk

# 2. ติดตั้ง dependencies ทั้งหมด
npm install

# 3. รัน development server
npm run dev

# 4. เปิดเบราว์เซอร์ไปที่ URL ที่แสดง (ปกติคือ http://localhost:5173)
```

### คำสั่งที่ใช้ได้

| คำสั่ง | คำอธิบาย |
|---|---|
| `npm run dev` | เริ่ม development server พร้อม hot reload |
| `npm run build` | สร้าง production build |
| `npm run preview` | ดูตัวอย่าง production build |
| `npm run lint` | ตรวจสอบ code ด้วย ESLint |

---

## 📐 โมเดลข้อมูล

### Ticket (ตั๋ว)
| ฟิลด์ | ประเภท | คำอธิบาย |
|---|---|---|
| `id` | `string` | รหัสเฉพาะของตั๋ว |
| `title` | `string` | หัวข้อปัญหา |
| `description` | `string` | รายละเอียดปัญหา |
| `status` | `TicketStatus` | สถานะ: open, in_progress, resolved, closed |
| `priority` | `TicketPriority` | ความสำคัญ: low, medium, high, critical |
| `category` | `TicketCategory` | หมวดหมู่: bug, feature_request, support, documentation, other |
| `assignee` | `string \| null` | ผู้รับผิดชอบ |
| `reporter` | `string` | ผู้แจ้งปัญหา |
| `comments` | `Comment[]` | ความคิดเห็นทั้งหมด |
| `createdAt` | `Date` | วันที่สร้าง |
| `updatedAt` | `Date` | วันที่อัปเดตล่าสุด |

### Comment (ความคิดเห็น)
| ฟิลด์ | ประเภท | คำอธิบาย |
|---|---|---|
| `id` | `string` | รหัสเฉพาะ |
| `ticketId` | `string` | รหัสตั๋วที่สังกัด |
| `author` | `string` | ผู้เขียน |
| `content` | `string` | เนื้อหา |
| `createdAt` | `Date` | วันที่สร้าง |

---

## 🎨 ระบบออกแบบ (Design System)

- **Theme**: Dark mode เป็นหลัก (`#0b0b14` พื้นหลัง)
- **สี Accent**: ไล่เฉดม่วง-น้ำเงิน (`#7c3aed → #2563eb`)
- **ฟอนต์**: Inter จาก Google Fonts
- **เอฟเฟกต์**: Glassmorphism, backdrop blur, micro-animations
- **Responsive**: รองรับ desktop และ tablet

---

## 👨‍💻 ผู้พัฒนา

สร้างด้วย ❤️ โดยทีม KoonHelpDesk

---

## 📄 ใบอนุญาต

โปรเจคนี้เป็นส่วนตัว (Private) สงวนลิขสิทธิ์ทุกประการ
"# KoonHelpDesk" 
