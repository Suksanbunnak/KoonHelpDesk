import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import cors from 'cors';

import authRoutes from './routes/authRoutes';
import ticketRoutes from './routes/ticketRoutes';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // อนุญาตให้ Frontend (React) เรียกใช้งาน API ข้ามโดเมนได้
app.use(express.json()); // ช่วยให้ระบบอ่านข้อมูล JSON จาก req.body ได้

// ทดสอบว่าเซิร์ฟเวอร์รันปกติหรือไม่
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'ยินดีต้อนรับสู่ KoonHelpDesk API (TypeScript)!' });
});

// กำหนดเส้นทาง (Routes) ของ API
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);

// เส้นทางสำหรับรับ Webhook จาก LINE (เอาไว้ดักดู Group ID หรือ User ID)
app.post('/webhook', (req: Request, res: Response) => {
  const events = req.body.events;
  if (events && events.length > 0) {
    events.forEach((event: any) => {
      console.log('--- รับ LINE Webhook Event ---');
      console.log('Event Type:', event.type);
      console.log('Source Type:', event.source.type);
      if (event.source.groupId) {
        console.log('📢 GROUP ID (นำไปใส่ใน .env ได้เลย):', event.source.groupId);
      } else if (event.source.userId) {
        console.log('👤 USER ID:', event.source.userId);
      }
      console.log('----------------------------');
    });
  }
  res.sendStatus(200);
});

// รันเซิร์ฟเวอร์
app.listen(PORT, () => {
  console.log(`🚀 เซิร์ฟเวอร์ Backend รันอยู่ที่: http://localhost:${PORT}`);
});
