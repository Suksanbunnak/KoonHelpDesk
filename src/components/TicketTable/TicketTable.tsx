/**
 * TicketTable.tsx — คอมโพเนนต์แสดงตั๋วในรูปแบบตาราง (Table View)
 * ตามแบบดีไซน์ต้นฉบับ
 */

import React from 'react';
import type { Ticket } from '../../models/ticket';
import { STATUS_LABELS, CATEGORY_LABELS } from '../../models/ticket';
import Badge from '../Badge/Badge';

interface TicketTableProps {
  tickets: Ticket[];
  onTicketClick: (ticket: Ticket) => void;
  onPrintClick?: (ticket: Ticket) => void;
}

const TicketTable: React.FC<TicketTableProps> = ({ tickets, onTicketClick, onPrintClick }) => {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-bg-card border border-white/6 rounded-2xl animate-fade-in">
        <div className="text-5xl mb-4 opacity-40">📭</div>
        <h3 className="text-lg font-semibold text-text-secondary mb-2">ไม่พบตั๋ว</h3>
        <p className="text-sm text-text-muted">ลองเปลี่ยนตัวกรองหรือค้นหาด้วยคำอื่น</p>
      </div>
    );
  }

  return (
    <div className="bg-bg-card border border-white/6 rounded-2xl overflow-hidden shadow-lg animate-fade-in w-full overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="border-b border-white/10 text-[0.75rem] font-semibold text-text-muted uppercase tracking-wider bg-white/[0.02]">
            <th className="px-5 py-4 w-12 text-center">
              <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-bg-input accent-accent cursor-pointer" />
            </th>
            <th className="px-4 py-4 w-[100px]">Ticket ID</th>
            <th className="px-4 py-4">Subjects</th>
            <th className="px-4 py-4 w-[140px]">Reporter</th>
            <th className="px-4 py-4 w-[140px]">Assigned to</th>
            <th className="px-4 py-4 w-[120px]">Group</th>
            <th className="px-4 py-4 w-[120px]">Status</th>
            <th className="px-5 py-4 w-[120px] text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr 
              key={ticket.id} 
              className="border-b border-white/6 last:border-b-0 hover:bg-white/[0.03] transition-colors cursor-pointer group"
              onClick={() => onTicketClick(ticket)}
            >
              {/* Checkbox */}
              <td className="px-5 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-bg-input accent-accent cursor-pointer" />
              </td>
              
              {/* Ticket ID */}
              <td className="px-4 py-4">
                <span className="text-[0.75rem] font-mono text-text-secondary">{ticket.id}</span>
              </td>
              
              {/* Subjects */}
              <td className="px-4 py-4">
                <p className="text-sm font-medium text-text-primary group-hover:text-accent-light transition-colors line-clamp-1">
                  {ticket.title}
                </p>
              </td>
              
              {/* Reporter */}
              <td className="px-4 py-4">
                <span className="text-[0.8rem] text-text-secondary">
                  {ticket.reporter}
                </span>
              </td>
              
              {/* Assigned to */}
              <td className="px-4 py-4">
                <span className="text-[0.8rem] text-text-secondary">
                  {ticket.assignee || '-'}
                </span>
              </td>
              
              {/* Group (Category) */}
              <td className="px-4 py-4">
                <span className="text-[0.8rem] text-text-secondary">
                  {CATEGORY_LABELS[ticket.category] || '-'}
                </span>
              </td>
              
              {/* Status */}
              <td className="px-4 py-4">
                <Badge variant={ticket.status} label={STATUS_LABELS[ticket.status]} />
              </td>
              
              {/* Actions */}
              <td className="px-5 py-4 text-center text-text-muted">
                <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    className="hover:text-status-open transition-colors" 
                    title="ออกใบรายการแจ้งซ่อม"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onPrintClick) onPrintClick(ticket);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                  </button>
                  <button className="hover:text-white transition-colors" title="Message">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  </button>
                  <button className="hover:text-accent-light transition-colors" title="Edit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TicketTable;
