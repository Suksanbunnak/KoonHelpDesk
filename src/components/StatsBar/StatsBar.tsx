/**
 * StatsBar.tsx — คอมโพเนนต์แถบแสดงสถิติตั๋ว
 * แสดงการ์ดสถิติ 4 ใบ: ทั้งหมด, เปิดอยู่, กำลังดำเนินการ, แก้ไขแล้ว
 * แต่ละการ์ดมีไอคอน, จำนวน, และเอฟเฟกต์เรืองแสงตามสีสถานะ
 */

import React from 'react';
import type { Ticket } from '../../models/ticket';

// กำหนด Props ของ StatsBar — รับรายการตั๋วทั้งหมดเพื่อนับจำนวน
interface StatsBarProps {
  tickets: Ticket[];
}

// กำหนดข้อมูลการ์ดสถิติแต่ละใบ
interface StatCardConfig {
  label: string;    // ป้ายชื่อ
  icon: string;     // อิโมจิไอคอน
  color: string;    // สีข้อความตัวเลข
  bgGlow: string;   // สีเรืองแสงพื้นหลังไอคอน
  getValue: (tickets: Ticket[]) => number; // ฟังก์ชันคำนวณค่า
}

// ข้อมูลการ์ดสถิติ 4 ใบ
const statCards: StatCardConfig[] = [
  {
    label: 'ตั๋วทั้งหมด',
    icon: '📊',
    color: 'text-accent',
    bgGlow: 'bg-accent/10',
    getValue: (t) => t.length,
  },
  {
    label: 'เปิดอยู่',
    icon: '📂',
    color: 'text-status-open',
    bgGlow: 'bg-status-open/10',
    getValue: (t) => t.filter((x) => x.status === 'open').length,
  },
  {
    label: 'กำลังดำเนินการ',
    icon: '⚡',
    color: 'text-status-progress',
    bgGlow: 'bg-status-progress/10',
    getValue: (t) => t.filter((x) => x.status === 'in_progress').length,
  },
  {
    label: 'แก้ไขแล้ว',
    icon: '✅',
    color: 'text-status-resolved',
    bgGlow: 'bg-status-resolved/10',
    getValue: (t) => t.filter((x) => x.status === 'resolved').length,
  },
];

const StatsBar: React.FC<StatsBarProps> = ({ tickets }) => {
  return (
    <div className="grid grid-cols-4 gap-4" id="stats-bar">
      {statCards.map((card, index) => (
        <div
          key={card.label}
          className="bg-bg-card border border-white/6 rounded-[14px] p-5 flex items-center gap-4 transition-all duration-200 hover:bg-bg-card-hover hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)] animate-fade-in"
          style={{ animationDelay: `${index * 80}ms` }}
          id={`stat-card-${index}`}
        >
          {/* ไอคอนพร้อมพื้นหลังเรืองแสง */}
          <div className={`w-11 h-11 rounded-xl ${card.bgGlow} flex items-center justify-center text-xl`}>
            {card.icon}
          </div>
          <div>
            {/* จำนวนตั๋ว — แสดงเป็นตัวเลขใหญ่ */}
            <p className={`text-2xl font-bold ${card.color} leading-none`}>
              {card.getValue(tickets)}
            </p>
            {/* ป้ายชื่อสถานะ */}
            <p className="text-[0.75rem] text-text-muted mt-1">{card.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsBar;
