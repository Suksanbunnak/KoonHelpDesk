/**
 * TicketList.tsx — คอมโพเนนต์แสดงรายการตั๋วทั้งหมด
 * รวมช่องค้นหา, ตัวกรองความสำคัญ/หมวดหมู่, และ grid ของ TicketCard
 * แสดงข้อความเมื่อไม่พบตั๋วที่ตรงกับเงื่อนไข
 */

import React from 'react';
import type { Ticket, TicketPriority, TicketCategory } from '../../models/ticket';
import { PRIORITY_LABELS, CATEGORY_LABELS } from '../../models/ticket';
import TicketCard from '../TicketCard/TicketCard';
import SearchBar from '../SearchBar/SearchBar';

// กำหนด Props ของ TicketList
interface TicketListProps {
  tickets: Ticket[];                          // รายการตั๋วที่จะแสดง (หลังกรองแล้ว)
  onTicketClick: (ticket: Ticket) => void;    // callback เมื่อคลิกตั๋ว
  onSearch: (query: string) => void;          // callback เมื่อค้นหา
  onPriorityFilter: (p: TicketPriority | 'all') => void; // callback เมื่อกรองตามความสำคัญ
  onCategoryFilter: (c: TicketCategory | 'all') => void; // callback เมื่อกรองตามหมวดหมู่
  activePriority: TicketPriority | 'all';     // ตัวกรองความสำคัญที่เลือกอยู่
  activeCategory: TicketCategory | 'all';     // ตัวกรองหมวดหมู่ที่เลือกอยู่
}

// สไตล์ร่วมสำหรับ select dropdown
const selectClass = 'px-3 py-2.5 bg-bg-input border border-white/6 rounded-[10px] text-text-primary text-sm outline-none cursor-pointer transition-all duration-150 focus:border-accent/40';

const TicketList: React.FC<TicketListProps> = ({
  tickets, onTicketClick, onSearch,
  onPriorityFilter, onCategoryFilter,
  activePriority, activeCategory,
}) => {
  return (
    <div className="space-y-5" id="ticket-list">
      {/* แถบเครื่องมือ — ช่องค้นหา + dropdown กรอง */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* ช่องค้นหา — ขยายเต็มพื้นที่ที่เหลือ */}
        <div className="flex-1 min-w-[200px]">
          <SearchBar onSearch={onSearch} />
        </div>

        {/* dropdown กรองตามความสำคัญ */}
        <select
          className={selectClass}
          value={activePriority}
          onChange={(e) => onPriorityFilter(e.target.value as TicketPriority | 'all')}
          id="filter-priority"
        >
          <option value="all">ความสำคัญทั้งหมด</option>
          {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>

        {/* dropdown กรองตามหมวดหมู่ */}
        <select
          className={selectClass}
          value={activeCategory}
          onChange={(e) => onCategoryFilter(e.target.value as TicketCategory | 'all')}
          id="filter-category"
        >
          <option value="all">หมวดหมู่ทั้งหมด</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {/* grid แสดงรายการตั๋ว หรือข้อความเมื่อไม่พบผลลัพธ์ */}
      {tickets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} onClick={onTicketClick} />
          ))}
        </div>
      ) : (
        /* ข้อความแสดงเมื่อไม่พบตั๋ว */
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
          <div className="text-5xl mb-4 opacity-40">📭</div>
          <h3 className="text-lg font-semibold text-text-secondary mb-2">ไม่พบตั๋ว</h3>
          <p className="text-sm text-text-muted">ลองเปลี่ยนตัวกรองหรือค้นหาด้วยคำอื่น</p>
        </div>
      )}
    </div>
  );
};

export default TicketList;
