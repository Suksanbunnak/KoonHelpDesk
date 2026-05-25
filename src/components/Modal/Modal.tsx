/**
 * Modal.tsx — คอมโพเนนต์หน้าต่างป๊อปอัพ (Modal)
 * ใช้แสดงฟอร์มสร้างตั๋ว, ยืนยันการลบ, และอื่น ๆ
 * มี backdrop เบลอ, ปิดด้วย ESC, และล็อก body scroll
 */

import React, { useEffect } from 'react';

// กำหนดประเภท Props ของ Modal
interface ModalProps {
  isOpen: boolean;            // ควบคุมการแสดง/ซ่อน modal
  onClose: () => void;        // ฟังก์ชันปิด modal
  title: string;              // หัวข้อของ modal
  children: React.ReactNode;  // เนื้อหาภายใน modal
  size?: 'sm' | 'md' | 'lg';  // ขนาดของ modal
}

// แมปขนาด modal กับ Tailwind max-width
const sizeClasses: Record<string, string> = {
  sm: 'max-w-[420px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[720px]',
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  // ล็อก body scroll เมื่อ modal เปิดอยู่ และปลดล็อกเมื่อปิด
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // ฟังปุ่ม Escape เพื่อปิด modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // ไม่แสดงอะไรเลยถ้า modal ปิดอยู่
  if (!isOpen) return null;

  return (
    /* overlay พื้นหลังมืดเบลอ — คลิกเพื่อปิด */
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-5 animate-fade-in"
      onClick={onClose}
      id="modal-overlay"
    >
      {/* ตัว modal — ป้องกันไม่ให้การคลิกภายในปิดตัวเอง */}
      <div
        className={`
          w-full ${sizeClasses[size]} bg-bg-card border border-white/6
          rounded-[14px] shadow-[0_10px_40px_rgba(0,0,0,0.5)]
          animate-scale-in flex flex-col overflow-hidden max-h-[85vh]
        `}
        onClick={(e) => e.stopPropagation()}
        id="modal-content"
      >
        {/* ส่วนหัวของ modal */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/6">
          <h2 className="text-lg font-bold text-text-primary">{title}</h2>
          <button
            className="w-8 h-8 flex items-center justify-center bg-white/5 text-text-secondary rounded-md cursor-pointer text-sm transition-all duration-150 hover:bg-white/10 hover:text-text-primary"
            onClick={onClose}
            aria-label="ปิด"
            id="modal-close-btn"
          >
            ✕
          </button>
        </div>
        {/* ส่วนเนื้อหาหลัก — scroll ได้ถ้าเนื้อหายาว */}
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
