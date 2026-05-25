/**
 * HistoryPage.tsx — หน้าประวัติตั๋วแจ้งปัญหา (Green Theme)
 * ============================================================
 * - IT/Admin: เห็นตั๋วทั้งหมดในระบบ (ย้อนหลัง)
 * - Technician/Supervisor: เห็นตั๋วที่มอบหมายให้ตัวเอง
 * - User: เห็นตั๋วของ "แผนกตัวเอง" ทั้งหมด
 * ============================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import type { Ticket, TicketStatus } from '../models/ticket';
import { useAuth } from '../contexts/AuthContext';
import * as ticketService from '../services/ticketService';
import TicketDetail from '../components/TicketDetail/TicketDetail';

// กำหนดป้ายกำกับสถานะ
const STATUS_LABELS: Record<string, string> = {
  open: 'รอรับเรื่อง',
  in_progress: 'กำลังดำเนินการ',
  resolved: 'เสร็จสิ้น',
  closed: 'ยกเลิก',
};

const getStatusStyle = (status: string): string => {
  switch (status) {
    case 'resolved': case 'เสร็จสิ้น': return 'bg-emerald-50 text-emerald-600 border border-emerald-200/60';
    case 'in_progress': case 'กำลังดำเนินการ': return 'bg-blue-50 text-blue-600 border border-blue-200/60';
    case 'closed': case 'ยกเลิก': return 'bg-slate-100 text-slate-500 border border-slate-200';
    default: return 'bg-amber-50 text-amber-600 border border-amber-200/60';
  }
};

const HistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Resolve Modal State
  const [resolveModal, setResolveModal] = useState<{ id: string, oldStatus: TicketStatus } | null>(null);
  const [resolveDetail, setResolveDetail] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // โหลดตั๋ว
  const loadTickets = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      let result: Ticket[];
      const filter = { status: statusFilter, searchQuery };

      if (user.role === 'it' || user.role === 'admin') {
        result = await ticketService.getTickets(filter);
      } else if (user.role === 'technician' || user.role === 'supervisor') {
        result = await ticketService.getTicketsByAssignee(user.displayName, filter);
      } else {
        const deptName = user.departmentName || '';
        if (deptName) {
          result = await ticketService.getTicketsByReporterDepartment(deptName, filter);
        } else {
          result = await ticketService.getTicketsByReporter(user.displayName, filter);
        }
      }
      setTickets(result);
    } catch (error) {
      console.error('เกิดข้อผิดพลาด:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, statusFilter, searchQuery]);

  // Reset หน้าแรกเมื่อมีการโหลดตั๋วใหม่ (เช่น เปลี่ยน filter)
  useEffect(() => { 
    setCurrentPage(1);
    loadTickets(); 
  }, [loadTickets]);

  // คำนวณข้อมูลสำหรับ Pagination
  const totalPages = Math.ceil(tickets.length / itemsPerPage);
  const paginatedTickets = tickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const handleStatusChange = async (id: string, status: TicketStatus) => {
    if (status === 'resolved') {
      const ticket = tickets.find((t) => t.id === id);
      setResolveModal({ id, oldStatus: ticket?.status || 'in_progress' });
      setResolveDetail('');
      return;
    }
    await proceedStatusUpdate(id, status, '');
  };

  const proceedStatusUpdate = async (id: string, newStatus: TicketStatus, detail: string) => {
    const updated = await ticketService.updateTicket(id, { status: newStatus });
    
    if (newStatus === 'resolved' && detail.trim()) {
      await ticketService.addTicketEdit(id, user?.id ? parseInt(user.id) : 1, user?.displayName || 'System', `สรุปการแก้ไข: ${detail}`);
    }
    
    if (updated && selectedTicket?.id === id) setSelectedTicket(updated);
    setResolveModal(null);
    await loadTickets();
  };

  const handleAddComment = async (ticketId: string, author: string, content: string) => {
    await ticketService.addComment(ticketId, author, content);
    const updated = await ticketService.getTicketById(ticketId);
    if (updated) setSelectedTicket(updated);
    await loadTickets();
  };

  const handleDeleteTicket = async (id: string) => {
    await ticketService.deleteTicket(id);
    setSelectedTicket(null);
    await loadTickets();
  };



  const scopeText = (user?.role === 'it' || user?.role === 'admin')
    ? 'แสดงตั๋วทั้งหมดในระบบ (ย้อนหลัง)'
    : (user?.role === 'technician' || user?.role === 'supervisor')
      ? `แสดงเฉพาะตั๋วที่มอบหมายให้ ${user.displayName}`
      : `แสดงตั๋วทั้งหมดของแผนก ${user?.departmentName || user?.displayName}`;

  return (
    <div className="max-w-7xl mx-auto space-y-6" id="history-page">
      <div className="bg-white/85 backdrop-blur-xl p-6 md:p-8 rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] border border-white animate-fade-in">
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-500 flex items-center justify-center shadow-inner">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
              </div>
              ประวัติการแจ้งซ่อม
            </h2>
            <p className="text-xs text-slate-500 mt-2 ml-13 font-medium">{scopeText}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-[300px] group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาตั๋ว..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-700 placeholder:text-slate-400 hover:border-emerald-300"
              />
            </div>
            <div className="relative group min-w-[160px]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as TicketStatus | 'all')}
                  className="w-full pl-4 pr-10 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-700 cursor-pointer appearance-none hover:border-emerald-300"
                >
                  <option value="all">สถานะทั้งหมด</option>
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400 group-hover:text-emerald-500 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-3 border-accent/30 border-t-accent rounded-full animate-spin" />
            </div>
          ) : tickets.length > 0 ? (
            <table className="w-full text-left min-w-[700px]">
              <thead className="bg-slate-50/50 text-[11px] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-100/50">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">JobID / วันที่</th>
                  <th className="px-6 py-4">อุปกรณ์ / รายละเอียด</th>
                  <th className="px-6 py-4">ผู้แจ้ง / แผนก</th>
                  <th className="px-6 py-4 text-center rounded-tr-xl">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50">
                {paginatedTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    {/* JobID / Date */}
                    <td className="px-6 py-5 align-top">
                      <div className="font-bold text-slate-800 text-sm group-hover:text-emerald-600 transition-colors">{ticket.id}</div>
                      <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1 mt-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {ticket.createdAt.toLocaleDateString('th-TH')}
                      </div>
                    </td>

                    {/* Item / Details */}
                    <td className="px-6 py-5 align-top">
                      <div className="font-bold text-slate-800 text-sm">{ticket.title}</div>
                      <div className="text-[11px] text-slate-500 mt-1 max-w-[250px] leading-relaxed" title={ticket.description}>
                        {ticket.description || '—'}
                      </div>
                    </td>

                    {/* Reporter */}
                    <td className="px-6 py-5 align-top">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs flex-shrink-0">
                                {ticket.reporter.charAt(0)}
                            </div>
                            <div>
                                <div className="font-bold text-slate-700 text-sm">{ticket.reporter}</div>
                                <div className="text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 inline-block px-1.5 py-0.5 rounded mt-0.5">จาก: {ticket.reporterDepartment || '—'}</div>
                            </div>
                        </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5 text-center align-top">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm mt-2 ${getStatusStyle(ticket.status)}`}>
                        {STATUS_LABELS[ticket.status] || ticket.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                    <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                </div>
              <p className="text-sm font-medium italic">ไม่พบประวัติตั๋วที่ตรงกับเงื่อนไข</p>
            </div>
          )}
          
          {/* Pagination UI */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50">
              <span className="text-[11px] font-bold text-slate-500">
                แสดง {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, tickets.length)} จากทั้งหมด {tickets.length} รายการ
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 font-bold cursor-pointer"
                >
                  &lt;
                </button>
                {/* แสดงหมายเลขหน้า */}
                {[...Array(totalPages)].map((_, i) => {
                  if (
                    totalPages <= 5 ||
                    i === 0 ||
                    i === totalPages - 1 ||
                    Math.abs(currentPage - 1 - i) <= 1
                  ) {
                    return (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`w-8 h-8 flex items-center justify-center rounded-xl text-[11px] font-black border cursor-pointer transition-all ${
                          currentPage === i + 1
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-200'
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  } else if (
                    (i === 1 && currentPage > 3) ||
                    (i === totalPages - 2 && currentPage < totalPages - 2)
                  ) {
                    return <span key={i} className="w-8 h-8 flex items-center justify-center text-slate-400">...</span>;
                  }
                  return null;
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 font-bold cursor-pointer"
                >
                  &gt;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ticket Detail Panel */}
      {selectedTicket && (
        <TicketDetail
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onStatusChange={handleStatusChange}
          onAddComment={handleAddComment}
          onDelete={handleDeleteTicket}
          currentUserRole={user?.role}
          readOnly={true}
        />
      )}

      {/* Resolve Modal */}
      {resolveModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl p-6 w-[400px] max-w-[90%] animate-scale-up">
            <h3 className="text-lg font-extrabold text-slate-800 mb-2">✅ ปิดงานแจ้งซ่อม</h3>
            <p className="text-xs font-medium text-slate-500 mb-4">กรุณาระบุรายละเอียดการแก้ไขปัญหา สำหรับตั๋ว {resolveModal.id}</p>
            
            <textarea
              value={resolveDetail}
              onChange={(e) => setResolveDetail(e.target.value)}
              placeholder="เช่น เปลี่ยนอะไหล่ใหม่, ตั้งค่าระบบใหม่..."
              className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none min-h-[100px] mb-6"
            />
            
            <div className="flex gap-3">
              <button 
                onClick={() => setResolveModal(null)} 
                className="flex-1 py-3 bg-white text-slate-500 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer text-sm"
              >
                ยกเลิก
              </button>
              <button 
                onClick={() => proceedStatusUpdate(resolveModal.id, 'resolved', resolveDetail)} 
                disabled={!resolveDetail.trim()}
                className="flex-1 py-3 bg-emerald-500 text-white font-bold rounded-xl shadow-md hover:bg-emerald-600 transition-colors disabled:opacity-50 cursor-pointer text-sm"
              >
                ยืนยันการปิดงาน
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
