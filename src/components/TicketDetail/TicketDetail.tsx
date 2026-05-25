/**
 * TicketDetail.tsx — แผงรายละเอียดตั๋ว (Green Light Theme)
 * ============================================================
 * - เลื่อนเข้ามาจากด้านขวา
 * - Tabs: ข้อมูล / แก้ไขเพิ่มเติม / ความเห็น / AI วิเคราะห์
 * - ข้อมูลจัดรูปแบบแบบ Light Theme ตามต้นฉบับ HTML
 * ============================================================
 */

import React, { useState, useEffect } from 'react';
import type { Ticket, TicketStatus, TicketEdit } from '../../models/ticket';
import { STATUS_LABELS } from '../../models/ticket';
import * as ticketService from '../../services/ticketService';
import { printTicket } from '../../utils/printTicket';

interface TicketDetailProps {
  ticket: Ticket;
  onClose: () => void;
  onStatusChange: (id: string, status: TicketStatus) => void;
  onAddComment: (ticketId: string, author: string, content: string) => void;
  onDelete: (id: string) => void;
  currentUserRole?: string;
  readOnly?: boolean; // ถ้าเป็น true: ดูได้อย่างเดียว ไม่มีปุ่มแก้ไขหรือพิมพ์
}

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('th-TH', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const formatTimestamp = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleDateString('th-TH', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const statusOptions: TicketStatus[] = ['open', 'in_progress', 'resolved', 'closed'];

const getStatusBadgeStyle = (status: string) => {
  switch (status) {
    case 'resolved': return 'bg-green-100 text-green-600 border-green-200';
    case 'in_progress': return 'bg-blue-100 text-blue-600 border-blue-200';
    case 'closed': return 'bg-red-100 text-red-600 border-red-200';
    default: return 'bg-amber-100 text-amber-600 border-amber-200';
  }
};

const TicketDetail: React.FC<TicketDetailProps> = ({
  ticket, onClose, onStatusChange, onAddComment, onDelete, currentUserRole, readOnly = false
}) => {
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [editDetail, setEditDetail] = useState('');
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [localEdits, setLocalEdits] = useState<TicketEdit[]>(ticket.edits || []);

  const [activeTab, setActiveTab] = useState<'info' | 'edits' | 'comments' | 'ai'>('info');
  const isStaff = ['it', 'technician', 'admin', 'supervisor'].includes(currentUserRole || '');

  useEffect(() => { setLocalEdits(ticket.edits || []); }, [ticket]);

  const handleSubmitEdit = async () => {
    if (!editDetail.trim()) return;
    setIsSubmittingEdit(true);
    try {
      const newEdit = await ticketService.addTicketEdit(ticket.id, 1, 'ผู้แจ้ง', editDetail.trim());
      if (newEdit) {
        setLocalEdits((prev) => [...prev, newEdit]);
        setEditDetail('');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmittingEdit(false);
    }
  };


  const handleSubmitComment = () => {
    if (commentAuthor.trim() && commentContent.trim()) {
      onAddComment(ticket.id, commentAuthor.trim(), commentContent.trim());
      setCommentAuthor('');
      setCommentContent('');
    }
  };

  const handlePrint = () => {
    // ใช้ ticket.edits หรือ localEdits จาก state ส่งเข้าไปให้ฟังก์ชันพิมพ์
    printTicket({ ...ticket, edits: localEdits });
  };

  const tabs = [
    { key: 'info' as const, label: '📋 ข้อมูล' },
    { key: 'edits' as const, label: `📝 แก้ไข (${localEdits.length})` },
    { key: 'comments' as const, label: `💬 ความเห็น (${ticket.comments.length})` },
  ];

  const inputClass = "w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-[12px] font-bold outline-none focus:ring-4 focus:ring-green-100 transition-all text-slate-700 placeholder:text-slate-400";

  return (
    <>
      <div className="fixed inset-0 z-[900] bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      
      <div className="fixed right-0 top-0 h-full w-full max-w-[500px] md:max-w-[600px] z-[901] bg-white border-l border-slate-100 shadow-2xl animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-white/95 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold text-accent">{ticket.id}</span>
            <span className={`px-3 py-1 rounded-full text-[9px] font-extrabold border uppercase ${getStatusBadgeStyle(ticket.status)}`}>
              {STATUS_LABELS[ticket.status] || ticket.status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!readOnly && (
              <button 
                onClick={handlePrint} 
                className="px-3 py-1.5 flex items-center gap-1 rounded-xl bg-slate-50 text-slate-500 hover:bg-blue-50 hover:text-blue-600 border border-slate-200 transition-colors cursor-pointer text-[10px] font-extrabold uppercase"
                title="พิมพ์ใบแจ้งซ่อม"
              >
                🖨️ พิมพ์
              </button>
            )}
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer text-lg">
              ✕
            </button>
          </div>
        </div>

        <div className="px-6 py-5 bg-slate-50 border-b border-slate-100">
          <h2 className="text-lg font-extrabold text-slate-800 mb-2">{ticket.title}</h2>
          <p className="text-xs font-medium text-slate-500 leading-relaxed">{ticket.description}</p>
        </div>

        {/* Tabs */}
        <div className="px-6 border-b border-slate-100 flex gap-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-4 text-[11px] font-extrabold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.key ? 'border-accent text-accent' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {activeTab === 'info' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-slate-50 rounded-[1.5rem] border border-slate-100 divide-y divide-slate-100 overflow-hidden shadow-sm">
                {[
                  { label: 'แผนกเป้าหมาย', val: ticket.department === 'it' ? 'เทคโนโลยีสารสนเทศ' : 'ช่างซ่อมบำรุง' },
                  ...(ticket.categoryName ? [{ label: 'หมวดหมู่', val: ticket.categoryName }] : []),
                  ...(ticket.subCategoryName ? [{ label: 'ประเภทย่อย', val: ticket.subCategoryName }] : []),
                  { label: 'ผู้แจ้ง', val: ticket.reporter },
                  ...(ticket.reporterPhone ? [{ label: 'เบอร์โทร', val: ticket.reporterPhone }] : []),
                  ...(ticket.reporterDepartment ? [{ label: 'แผนกผู้แจ้ง', val: ticket.reporterDepartment }] : []),
                  { label: 'วันที่สร้าง', val: formatDate(ticket.createdAt) }
                ].map((row, i) => (
                  <div key={i} className="flex justify-between items-center p-4">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{row.label}</span>
                    <span className="text-[12px] font-bold text-slate-700">{row.val}</span>
                  </div>
                ))}


              </div>

              {/* Status Change Buttons - ซ่อนเมื่อ readOnly */}
              {isStaff && !readOnly && (
                <div>
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3">อัปเดตสถานะงาน</p>
                  <div className="flex flex-wrap gap-2">
                    {statusOptions.map((s) => (
                      <button
                        key={s}
                        onClick={() => onStatusChange(ticket.id, s)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                          ticket.status === s
                            ? 'bg-accent text-white shadow-md shadow-green-100'
                            : 'bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Delete Button - ซ่อนเมื่อ readOnly */}
              {isStaff && !readOnly && (
                <div className="pt-4 mt-6 border-t border-slate-100">
                  {!showDeleteConfirm ? (
                    <button onClick={() => setShowDeleteConfirm(true)} className="text-[10px] text-red-500 font-extrabold uppercase hover:underline cursor-pointer">
                      🗑️ ลบตั๋วแจ้งซ่อม
                    </button>
                  ) : (
                    <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-red-600">แน่ใจหรือไม่ที่จะลบตั๋วนี้?</span>
                      <div className="flex gap-2">
                        <button onClick={() => setShowDeleteConfirm(false)} className="px-3 py-1.5 text-[10px] font-extrabold bg-white text-slate-500 rounded-lg border border-slate-200 cursor-pointer">ยกเลิก</button>
                        <button onClick={() => onDelete(ticket.id)} className="px-3 py-1.5 text-[10px] font-extrabold bg-red-500 text-white rounded-lg shadow-sm cursor-pointer">ยืนยัน</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'edits' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                {localEdits.length > 0 ? localEdits.map((edit) => (
                  <div key={edit.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center text-[10px]">📝</span>
                        <span className="text-[11px] font-extrabold text-slate-700">{edit.user_name}</span>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm">{formatTimestamp(edit.created_at)}</span>
                    </div>
                    <p className="text-[12px] font-medium text-slate-600">{edit.detail}</p>
                  </div>
                )) : (
                  <p className="text-center py-6 text-sm text-slate-400 font-medium italic">ยังไม่มีประวัติการอัปเดตงาน</p>
                )}
              </div>

              {/* เพิ่มความคืบหน้า - ซ่อนเมื่อ readOnly */}
              {isStaff && !readOnly && (
                <div className="bg-green-50/50 p-5 rounded-3xl border border-green-100 mt-4">
                  <p className="text-[10px] font-extrabold text-green-600 uppercase tracking-widest mb-3">เพิ่มความคืบหน้า</p>
                  <textarea
                    value={editDetail}
                    onChange={(e) => setEditDetail(e.target.value)}
                    placeholder="ระบุข้อมูลที่ต้องการเพิ่มเติม..."
                    className={`${inputClass} mb-3 resize-none min-h-[80px]`}
                  />
                  <button
                    onClick={handleSubmitEdit}
                    disabled={isSubmittingEdit || !editDetail.trim()}
                    className="w-full py-3 bg-accent text-white font-extrabold rounded-xl shadow-md shadow-green-100 text-[11px] uppercase disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmittingEdit ? '⏳ กำลังบันทึก...' : '💾 บันทึกการอัปเดต'}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                {ticket.comments.length > 0 ? ticket.comments.map((comment) => (
                  <div key={comment.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center text-[10px] font-extrabold text-orange-600">{comment.author[0]}</span>
                        <span className="text-[11px] font-extrabold text-slate-700">{comment.author}</span>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400">{formatTimestamp(comment.createdAt.toISOString())}</span>
                    </div>
                    <p className="text-[12px] font-medium text-slate-600">{comment.content}</p>
                  </div>
                )) : (
                  <p className="text-center py-6 text-sm text-slate-400 font-medium italic">ยังไม่มีความคิดเห็น</p>
                )}
              </div>

              {/* กล่องความคิดเห็น - ซ่อนเมื่อ readOnly */}
              {!readOnly && (
                <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-3">แสดงความคิดเห็น</p>
                  <input
                    type="text"
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="ชื่อของคุณ..."
                    className={`${inputClass} mb-3`}
                  />
                  <textarea
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    placeholder="ข้อความ..."
                    className={`${inputClass} mb-3 resize-none min-h-[60px]`}
                  />
                  <button
                    onClick={handleSubmitComment}
                    disabled={!commentAuthor.trim() || !commentContent.trim()}
                    className="w-full py-3 bg-slate-800 text-white font-extrabold rounded-xl shadow-md text-[11px] uppercase disabled:opacity-50 cursor-pointer"
                  >
                    💬 ส่งความคิดเห็น
                  </button>
                </div>
              )}
            </div>
          )}


        </div>
      </div>
    </>
  );
};

export default TicketDetail;
