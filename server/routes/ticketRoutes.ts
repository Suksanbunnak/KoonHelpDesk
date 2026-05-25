import express from 'express';
import {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  addTicketEdit,
  getCategories,
  getTelephones,
  getKPISummary,
  aiEvaluateTicket
} from '../controllers/ticketController';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/telephones', getTelephones);
router.get('/kpi', getKPISummary);

router.get('/', getAllTickets);
// [แก้ไขล่าสุด]: เพิ่ม route สำหรับ GET /:id เพื่อให้ Frontend ดึงข้อมูลตั๋วแบบเต็ม (รวมถึง edits) ได้ ป้องกันการเกิด 404 ตอนสั่งพิมพ์ใบแจ้งซ่อม
router.get('/:id', getTicketById);
router.post('/', createTicket);
router.patch('/:id', updateTicket);
router.post('/:id/edits', addTicketEdit);
router.get('/:id/ai-eval', aiEvaluateTicket);

export default router;
