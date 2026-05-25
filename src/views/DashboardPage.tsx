/**
 * DashboardPage.tsx — หน้าจัดการ Admin (Green Theme)
 * ============================================================
 * - ตาราง Job ทั้งหมด + ค้นหา + จัดการสถานะ
 * - Export Excel (SheetJS)
 * - เฉพาะ Admin/IT/Supervisor เท่านั้นที่เข้าถึงได้
 * ============================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import type { Ticket, TicketStatus } from '../models/ticket';
import { useAuth } from '../contexts/AuthContext';
import * as ticketService from '../services/ticketService';
import TicketDetail from '../components/TicketDetail/TicketDetail';
import { printTicket } from '../utils/printTicket';
import AIKPIPanel from '../components/AIKPIPanel/AIKPIPanel';

const STATUS_OPTIONS = ['open', 'in_progress', 'resolved', 'closed'] as const;

const STATUS_LABEL: Record<string, string> = {
  open: 'รอรับเรื่อง',
  in_progress: 'กำลังดำเนินการ',
  resolved: 'เสร็จสิ้น',
  closed: 'ยกเลิก',
};

// const getStatusStyle = (status: string): string => {
//   switch (status) {
//     case 'resolved': return 'bg-emerald-50 text-emerald-600 border border-emerald-200/60';
//     case 'in_progress': return 'bg-blue-50 text-blue-600 border border-blue-200/60';
//     case 'closed': return 'bg-slate-100 text-slate-500 border border-slate-200';
//     default: return 'bg-amber-50 text-amber-600 border border-amber-200/60';
//   }
// };

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // ============================================================
  // PAGINATION
  // ============================================================
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Track which tickets have unsaved status changes
  const [pendingChanges, setPendingChanges] = useState<Record<string, TicketStatus>>({});

  // Resolve Modal State
  const [resolveModal, setResolveModal] = useState<{ id: string, oldStatus: TicketStatus } | null>(null);
  const [resolveDetail, setResolveDetail] = useState('');

  // ============================================================
  // LOAD
  // ============================================================
  const loadTickets = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      let tickets: Ticket[];

      if (user.role === 'it' || user.role === 'admin') {
        tickets = await ticketService.getTickets();
      } else if (user.role === 'supervisor') {
        tickets = await ticketService.getTicketsByDepartment('technician');
      } else {
        tickets = await ticketService.getTicketsByDepartment('technician');
      }

      setAllTickets(tickets);
      setFilteredTickets(tickets);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { loadTickets(); }, [loadTickets]);

  // ============================================================
  // SEARCH FILTER
  // ============================================================
  useEffect(() => {
    setCurrentPage(1); // กลับไปหน้าแรกเมื่อค้นหา
    if (!searchQuery.trim()) {
      setFilteredTickets(allTickets);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredTickets(
      allTickets.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.reporter.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          (t.reporterDepartment || '').toLowerCase().includes(q)
      )
    );
  }, [searchQuery, allTickets]);

  // คำนวณข้อมูลสำหรับ Pagination
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ============================================================
  // STATUS CHANGE (pending → save)
  // ============================================================
  const handleSelectChange = (ticketId: string, newStatus: TicketStatus) => {
    const ticket = allTickets.find((t) => t.id === ticketId);
    if (!ticket) return;

    if (newStatus === ticket.status) {
      // Remove pending if same as original
      setPendingChanges((prev) => {
        const next = { ...prev };
        delete next[ticketId];
        return next;
      });
    } else {
      setPendingChanges((prev) => ({ ...prev, [ticketId]: newStatus }));
    }
  };

  const handleSaveStatus = async (ticketId: string) => {
    const newStatus = pendingChanges[ticketId];
    if (!newStatus) return;

    if (newStatus === 'resolved') {
      const ticket = allTickets.find((t) => t.id === ticketId);
      setResolveModal({ id: ticketId, oldStatus: ticket?.status || 'in_progress' });
      setResolveDetail('');
      return;
    }
    
    await proceedStatusUpdate(ticketId, newStatus, '');
  };

  // ============================================================
  // COMMENT / DELETE handlers (for TicketDetail)
  // ============================================================
  const handleStatusChange = async (id: string, status: TicketStatus) => {
    if (status === 'resolved') {
      const ticket = allTickets.find((t) => t.id === id);
      setResolveModal({ id, oldStatus: ticket?.status || 'in_progress' });
      setResolveDetail('');
      return;
    }
    
    await proceedStatusUpdate(id, status, '');
  };

  const proceedStatusUpdate = async (id: string, newStatus: TicketStatus, detail: string) => {
    try {
      const ticket = allTickets.find((t) => t.id === id);
      const updateData: Partial<Ticket> & { assignee_id?: string | number } = { status: newStatus };
      
      if (ticket?.status === 'open' && newStatus === 'in_progress' && user?.id) {
        updateData.assignee_id = user.id;
      }

      const updated = await ticketService.updateTicket(id, updateData);
      
      if (newStatus === 'resolved' && detail.trim()) {
        await ticketService.addTicketEdit(id, user?.id ? parseInt(user.id) : 1, user?.displayName || 'System', `สรุปการแก้ไข: ${detail}`);
      }

      setPendingChanges((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });

      if (updated && selectedTicket?.id === id) setSelectedTicket(updated);
      showToast('อัปเดตสถานะสำเร็จ');
      await loadTickets();
    } catch {
      showToast('บันทึกไม่สำเร็จ');
    }
    setResolveModal(null);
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



  // ============================================================
  // EXPORT EXCEL
  // ============================================================
  const handleExportExcel = () => {
    const data = allTickets.map((t) => ({
      'Job ID': t.id,
      'วันที่แจ้ง': t.createdAt.toLocaleDateString('th-TH'),
      'ผู้แจ้ง': t.reporter,
      'แผนกผู้แจ้ง': t.reporterDepartment || '',
      'ส่งถึงแผนก': t.department === 'it' ? 'เทคโนโลยีสารสนเทศ' : 'ช่างซ่อมบำรุง',
      'อุปกรณ์': t.title,
      'รายละเอียด': t.description,
      'สถานะ': STATUS_LABEL[t.status] || t.status,
    }));

    // Dynamic import XLSX
    import('xlsx').then((XLSX) => {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'MaintenanceJobs');
      XLSX.writeFile(wb, `Helpdesk_Jobs_${new Date().toLocaleDateString()}.xlsx`);
      showToast('ส่งออกข้อมูลสำเร็จ');
    }).catch(() => {
      // Fallback: download CSV
      const csv = [Object.keys(data[0]).join(','), ...data.map((r) => Object.values(r).join(','))].join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Helpdesk_Jobs_${new Date().toLocaleDateString()}.csv`;
      link.click();
      showToast('ส่งออกข้อมูลสำเร็จ (CSV)');
    });
  };

  // ============================================================
  // TOAST
  // ============================================================
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="space-y-6" id="dashboard-page">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-fade-in">
          <div className="p-4 rounded-2xl shadow-xl text-white font-bold text-[11px] bg-green-500 border-2 border-white/20 flex items-center gap-3">
            <span>✅</span> <span>{toast}</span>
          </div>
        </div>
      )}

      {/* AI KPI Panel — อยู่บนสุด */}
      <AIKPIPanel tickets={allTickets} />

      {/* ค้นหา & Export */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative group flex-1 w-full">
          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหา JobID, ชื่อผู้แจ้ง, แผนก หรืออุปกรณ์..."
            className="w-full pl-14 pr-4 py-4 rounded-[1.5rem] bg-white/70 backdrop-blur-md border border-slate-200 shadow-sm text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-700 placeholder:text-slate-400 hover:border-emerald-300"
            id="admin-search"
          />
        </div>

        <button
          onClick={handleExportExcel}
          className="bg-emerald-50 text-emerald-700 text-[11px] px-6 py-4 rounded-[1.5rem] font-bold hover:bg-emerald-100 transition-colors border border-emerald-200 flex items-center gap-2 shadow-sm uppercase cursor-pointer whitespace-nowrap h-full"
        >
          📊 Export Excel
        </button>
      </div>

      {/* ตาราง */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-3 border-accent/30 border-t-accent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white/85 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] border border-white overflow-hidden animate-fade-in">
          <div className="overflow-x-auto p-3">
            <table className="w-full text-left min-w-[900px] border-collapse">
              <thead className="bg-slate-800 text-[11px] text-slate-300 uppercase font-bold tracking-widest border-b border-slate-700">
                <tr>
                  <th className="px-6 py-5 rounded-tl-xl">ข้อมูลงาน (Job Info)</th>
                  <th className="px-6 py-5">ผู้แจ้ง (Requester)</th>
                  <th className="px-6 py-5">รายละเอียดปัญหา (Details)</th>
                  <th className="px-6 py-5 text-center rounded-tr-xl">จัดการ (Action)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTickets.map((ticket) => {
                  const isLocked = ticket.status === 'resolved' || ticket.status === 'closed';
                  return (
                    <tr
                      key={ticket.id}
                      className={`hover:bg-slate-50/80 transition-colors ${isLocked ? 'opacity-70 bg-slate-50/40' : ''}`}
                    >
                      {/* Job ID */}
                      <td
                        className="px-6 py-5 align-top cursor-pointer group"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        <div className="font-bold text-slate-800 text-sm mb-1 group-hover:text-emerald-600 transition-colors">{ticket.id}</div>
                        <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            {ticket.createdAt.toLocaleDateString('th-TH')}
                        </div>
                      </td>

                      {/* ผู้แจ้ง */}
                      <td className="px-6 py-5 align-top">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs flex-shrink-0 shadow-inner">
                                {ticket.reporter.charAt(0)}
                            </div>
                            <div>
                                <div className="font-bold text-slate-700 text-sm">{ticket.reporter}</div>
                                <div className="text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 inline-block px-1.5 py-0.5 rounded mt-0.5">จาก: {ticket.reporterDepartment || '—'}</div>
                            </div>
                        </div>
                      </td>

                      {/* อุปกรณ์ / รายละเอียด */}
                      <td className="px-6 py-5 align-top">
                        <div className="inline-flex items-center gap-1.5 mb-1 text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">
                          <span>ส่งถึง:</span> {ticket.department === 'it' ? 'เทคโนโลยีสารสนเทศ' : 'ช่างซ่อมบำรุง'}
                        </div>
                        <div className="font-bold text-slate-800 text-sm mt-1">{ticket.title}</div>
                        <div className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed" title={ticket.description}>
                          {ticket.description || '—'}
                        </div>
                      </td>

                      {/* สถานะ */}
                      <td className="px-6 py-5 align-top">
                        <div className="flex flex-col items-center gap-2 w-[140px] mx-auto">
                          <div className="relative w-full group">
                            <select
                              value={pendingChanges[ticket.id] || ticket.status}
                              onChange={(e) => handleSelectChange(ticket.id, e.target.value as TicketStatus)}
                              disabled={isLocked}
                              className={`w-full appearance-none p-2.5 pl-3 pr-8 rounded-xl text-[11px] font-bold border ${
                                isLocked
                                  ? 'bg-slate-50 text-slate-400 border-slate-200'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer'
                              } shadow-sm outline-none transition-all`}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {STATUS_LABEL[opt]}
                                </option>
                              ))}
                            </select>
                            <div className={`absolute inset-y-0 right-2 flex items-center pointer-events-none ${isLocked ? 'text-slate-300' : 'text-slate-400 group-hover:text-emerald-500'} transition-colors`}>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                          </div>

                          {!isLocked && pendingChanges[ticket.id] ? (
                            <button
                              onClick={() => handleSaveStatus(ticket.id)}
                              className="w-full bg-slate-800 text-white py-2 rounded-xl font-semibold text-xs hover:bg-slate-900 transition-all shadow-md hover-scale flex items-center justify-center gap-1 cursor-pointer animate-fade-in"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                              บันทึก
                            </button>
                          ) : isLocked ? (
                            <div className="text-[10px] text-center text-slate-400 font-bold bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg w-full flex items-center justify-center gap-1 shadow-inner">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                              ปิดงานแล้ว
                            </div>
                          ) : null}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              printTicket(ticket);
                            }}
                            className="w-full mt-1 bg-white text-slate-500 py-1.5 rounded-xl font-bold text-[10px] border border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all flex items-center justify-center gap-1 cursor-pointer uppercase"
                            title="พิมพ์ใบแจ้งซ่อม"
                          >
                            🖨️ พิมพ์
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-16 text-center text-slate-400 text-sm italic">
                      ไม่พบข้อมูลที่ตรงกับการค้นหา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination UI */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50">
              <span className="text-[11px] font-bold text-slate-500">
                แสดง {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredTickets.length)} จากทั้งหมด {filteredTickets.length} รายการ
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 font-bold cursor-pointer"
                >
                  &lt;
                </button>
                {/* แสดงหมายเลขหน้า (แบบย่อถ้าเยอะเกินไป) */}
                {[...Array(totalPages)].map((_, i) => {
                  // แสดงแค่ 5 หน้าล่าสุด หรือ หน้าแรกหน้าสุดท้าย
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
      )}

      {/* Detail Panel */}
      {selectedTicket && (
        <TicketDetail
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onStatusChange={handleStatusChange}
          onAddComment={handleAddComment}
          onDelete={handleDeleteTicket}
          currentUserRole={user?.role}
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
                onClick={() => {
                  setPendingChanges(prev => {
                    const next = {...prev};
                    delete next[resolveModal.id];
                    return next;
                  });
                  setResolveModal(null);
                }} 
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

export default DashboardPage;