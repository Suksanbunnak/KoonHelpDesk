/**
 * TicketCard.tsx — คอมโพเนนต์การ์ดแสดงตัวอย่างตั๋วแต่ละใบ
 * แสดงหัวข้อ, สถานะ, ความสำคัญ, หมวดหมู่, ผู้รับผิดชอบ, และวันที่สร้าง
 * มีเอฟเฟกต์ hover ยกขึ้นพร้อมเงาเรืองแสง
 */

import React from 'react';
import type { Ticket } from '../../models/ticket';
import { STATUS_LABELS, PRIORITY_LABELS, CATEGORY_LABELS } from '../../models/ticket';
import Badge from '../Badge/Badge';

// กำหนด Props — รับข้อมูลตั๋วและ callback เมื่อคลิก
interface TicketCardProps {
  ticket: Ticket;
  onClick: (ticket: Ticket) => void;
}

// ฟังก์ชันจัดรูปแบบวันที่เป็นภาษาไทย
const formatDate = (date: Date): string => {
  return date.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const TicketCard: React.FC<TicketCardProps> = ({ ticket, onClick }) => {
  return (
    <div
      className="bg-bg-card border border-white/6 rounded-[14px] p-5 cursor-pointer
        transition-all duration-200 animate-fade-in
        hover:bg-bg-card-hover hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:border-accent/20"
      onClick={() => onClick(ticket)}
      id={`ticket-card-${ticket.id}`}
    >
      {/* แถวบน — แสดง ID ตั๋วและป้ายสถานะ */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[0.7rem] text-text-muted font-mono">{ticket.id}</span>
        <Badge variant={ticket.status} label={STATUS_LABELS[ticket.status]} />
      </div>

      {/* หัวข้อตั๋ว — ตัดข้อความไม่ให้เกิน 2 บรรทัด */}
      <h3 className="text-[0.95rem] font-semibold text-text-primary mb-2 leading-snug line-clamp-2">
        {ticket.title}
      </h3>

      {/* รายละเอียด — แสดงแค่ 2 บรรทัดแรก */}
      <p className="text-[0.8rem] text-text-secondary mb-4 leading-relaxed line-clamp-2">
        {ticket.description}
      </p>

      {/* แถวป้ายความสำคัญและหมวดหมู่ */}
      <div className="flex items-center gap-2 mb-4">
        <Badge variant={ticket.priority} label={PRIORITY_LABELS[ticket.priority]} />
        <Badge variant={ticket.category} label={CATEGORY_LABELS[ticket.category]} />
      </div>

      {/* แถวล่าง — ผู้รับผิดชอบและวันที่ */}
      <div className="flex items-center justify-between pt-3 border-t border-white/6">
        {/* อวาตาร์และชื่อผู้รับผิดชอบ */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent to-accent-blue flex items-center justify-center text-white text-[0.55rem] font-bold">
            {/* ใช้ตัวอักษรแรกของชื่อผู้รับผิดชอบเป็นอวาตาร์ */}
            {ticket.assignee ? ticket.assignee[0] : '?'}
          </div>
          <span className="text-[0.75rem] text-text-secondary">
            {ticket.assignee || 'ยังไม่มอบหมาย'}
          </span>
        </div>
        {/* วันที่สร้างตั๋ว */}
        <span className="text-[0.7rem] text-text-muted">{formatDate(ticket.createdAt)}</span>
      </div>
    </div>
  );
};

export default TicketCard;
