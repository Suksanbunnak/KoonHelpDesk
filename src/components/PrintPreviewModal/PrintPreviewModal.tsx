/**
 * PrintPreviewModal.tsx — ป็อปอัปแสดงตัวอย่างใบรายการแจ้งซ่อมก่อนพิมพ์
 */

import React, { useRef } from 'react';
import type { Ticket } from '../../models/ticket';
import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import { STATUS_LABELS, PRIORITY_LABELS, CATEGORY_LABELS } from '../../models/ticket';

interface PrintPreviewModalProps {
  ticket: Ticket;
  onClose: () => void;
}

const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({ ticket, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // ซ่อน element อื่นๆ และสั่ง print เฉพาะเนื้อหาใน printRef
    const printContent = printRef.current?.innerHTML;
    if (!printContent) return;

    const originalContent = document.body.innerHTML;
    
    // กำหนดเนื้อหาสำหรับพิมพ์
    document.body.innerHTML = `
      <div style="padding: 40px; font-family: sans-serif; color: black; background: white;">
        ${printContent}
      </div>
    `;
    
    window.print();
    
    // คืนค่าหน้าเว็บเดิมกลับมา
    document.body.innerHTML = originalContent;
    window.location.reload(); // รีโหลดเพื่อคืนค่าสถานะ event listeners ทั้งหมด
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="ตัวอย่างก่อนพิมพ์ (Print Preview)">
      <div className="space-y-6">
        
        {/* บริเวณจำลองกระดาษ A4 สำหรับพรีวิว */}
        <div 
          className="bg-white text-black p-8 rounded-lg shadow-inner max-h-[60vh] overflow-y-auto"
          ref={printRef}
        >
          {/* ส่วนหัวใบแจ้งซ่อม */}
          <div className="text-center border-b-2 border-gray-300 pb-6 mb-6">
            <h1 className="text-2xl font-bold mb-2">ใบรายการแจ้งซ่อม / ปัญหา</h1>
            <p className="text-gray-500">KoonHelpDesk System</p>
          </div>

          {/* รายละเอียดข้อมูลตั๋ว */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-8 mb-8 text-sm">
            <div>
              <span className="font-bold text-gray-600">รหัสตั๋ว (Ticket ID):</span> 
              <span className="ml-2">{ticket.id}</span>
            </div>
            <div>
              <span className="font-bold text-gray-600">วันที่แจ้ง:</span> 
              <span className="ml-2">{ticket.createdAt.toLocaleString('th-TH')}</span>
            </div>
            
            <div>
              <span className="font-bold text-gray-600">ผู้แจ้งปัญหา (Reporter):</span> 
              <span className="ml-2">{ticket.reporter}</span>
            </div>
            <div>
              <span className="font-bold text-gray-600">หมวดหมู่ (Category):</span> 
              <span className="ml-2">{CATEGORY_LABELS[ticket.category] || ticket.category}</span>
            </div>

            <div>
              <span className="font-bold text-gray-600">ความสำคัญ (Priority):</span> 
              <span className="ml-2">{PRIORITY_LABELS[ticket.priority] || ticket.priority}</span>
            </div>
            <div>
              <span className="font-bold text-gray-600">สถานะปัจจุบัน:</span> 
              <span className="ml-2">{STATUS_LABELS[ticket.status] || ticket.status}</span>
            </div>
          </div>

          {/* หัวข้อเรื่อง */}
          <div className="mb-6">
            <h3 className="font-bold text-lg border-b border-gray-200 pb-2 mb-3">เรื่อง: {ticket.title}</h3>
            <div className="bg-gray-50 p-4 rounded min-h-[100px] whitespace-pre-wrap text-sm">
              {ticket.description}
            </div>
          </div>

          {/* ส่วนผู้รับผิดชอบ */}
          <div className="mb-10">
            <h3 className="font-bold border-b border-gray-200 pb-2 mb-3">ผู้รับผิดชอบ (Assignee)</h3>
            <p className="text-sm">{ticket.assignee ? `มอบหมายให้: ${ticket.assignee}` : 'ยังไม่มีผู้รับผิดชอบ'}</p>
          </div>

          {/* ลายเซ็น */}
          <div className="grid grid-cols-2 gap-8 mt-16 pt-8 text-center text-sm">
            <div>
              <div className="border-b border-gray-400 w-48 mx-auto mb-2"></div>
              <p>( {ticket.reporter} )</p>
              <p className="text-gray-500 mt-1">ผู้แจ้งปัญหา</p>
            </div>
            <div>
              <div className="border-b border-gray-400 w-48 mx-auto mb-2"></div>
              <p>( {ticket.assignee || '.......................................'} )</p>
              <p className="text-gray-500 mt-1">ช่างเทคนิคผู้รับผิดชอบ</p>
            </div>
          </div>
        </div>

        {/* ปุ่มดำเนินการ */}
        <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
          <Button variant="secondary" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button variant="primary" onClick={handlePrint} className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            สั่งพิมพ์ใบแจ้งซ่อม
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PrintPreviewModal;
