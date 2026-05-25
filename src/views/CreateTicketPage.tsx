/**
 * CreateTicketPage.tsx — หน้าแจ้งซ่อมออนไลน์ (Green Theme)
 * Layout: ซ้าย = ฟอร์มแจ้งซ่อม, ขวา = ประวัติของฉัน
 * ตามแบบ HTML Helpdesk System
 */

import React, { useState, useEffect } from 'react';
import type { TicketFormData, CategoryItem, SubCategoryItem, TicketPriority } from '../models/ticket';
import { useAuth } from '../contexts/AuthContext';
import * as ticketService from '../services/ticketService';



const CreateTicketPage: React.FC = () => {
  const { user } = useAuth();

  // ============================================================
  // STATE
  // ============================================================
  const [selectedDept, setSelectedDept] = useState('');
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryItem[]>([]);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [selectedSubCatId, setSelectedSubCatId] = useState('');
  const [details, setDetails] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Technician Extra Fields ---
  const [assetCode, setAssetCode] = useState('');
  const [assetName, setAssetName] = useState('');
  const [brand, setBrand] = useState('');
  const [modelName, setModelName] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [receivedDate, setReceivedDate] = useState('');
  const [accessories, setAccessories] = useState('');
  const [neededDate, setNeededDate] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [telephones, setTelephones] = useState<{ id: number; telephone_num: string }[]>([]);

  // โหลดหมวดหมู่
  useEffect(() => {
    const load = async () => {
      const data = await ticketService.getCategories();
      setCategories(data.categories || []);
      setSubCategories(data.subCategories || []);
      // โหลดรายการเบอร์โทรด้วย
      const phones = await ticketService.getTelephones();
      setTelephones(phones);
    };
    load();
  }, [user]);

  // ============================================================
  // SUCCESS MODAL
  // ============================================================
  const [successTicketId, setSuccessTicketId] = useState<string | null>(null);

  const isAssetRepairCategory = categories.find(c => c.id.toString() === selectedCatId)?.name === 'ซ่อมแซมทรัพย์สิน';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDept || !selectedCatId || (!isAssetRepairCategory && !selectedSubCatId) || !details.trim()) return;

    setIsSubmitting(true);
    try {
      const targetDept = selectedDept === '1' ? 'it' : 'technician';
      const subCatName = isAssetRepairCategory ? 'ซ่อมแซมทรัพย์สิน' : (subCategories.find(s => s.id.toString() === selectedSubCatId)?.name || 'ปัญหาอื่นๆ');

      const submitData: TicketFormData = {
        title: subCatName,
        description: details,
        priority: priority,
        category_id: Number(selectedCatId),
        sub_category_id: isAssetRepairCategory ? undefined : Number(selectedSubCatId),
        reporter_id: user?.id ? Number(user.id) : undefined,
        reporter: user?.displayName || '',
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phone: user?.phone || '',
        employeeId: user?.employeeId || '',
        reporterDepartmentId: user?.departmentId,
        reporterDepartmentName: user?.departmentName || '',
        department: targetDept,
        department_id: Number(selectedDept),
        
        // แนบข้อมูลสำหรับแผนกช่างซ่อมบำรุง
        asset_code: isAssetRepairCategory ? assetCode : undefined,
        asset_name: isAssetRepairCategory ? assetName : undefined,
        brand: isAssetRepairCategory ? brand : undefined,
        model_name: isAssetRepairCategory ? modelName : undefined,
        serial_no: isAssetRepairCategory ? serialNo : undefined,
        received_date: isAssetRepairCategory ? receivedDate : undefined,
        accessories: isAssetRepairCategory ? accessories : undefined,
        needed_date: isAssetRepairCategory ? neededDate : undefined,
        contact_phone: isAssetRepairCategory ? contactPhone : undefined,
      };
      const ticket = await ticketService.createTicket(submitData);
      setSuccessTicketId(ticket.id);

      // Reset form
      setSelectedDept('');
      setSelectedCatId('');
      setSelectedSubCatId('');
      setDetails('');
      setPriority('medium');
      setAssetCode('');
      setAssetName('');
      setBrand('');
      setModelName('');
      setSerialNo('');
      setReceivedDate('');
      setAccessories('');
      setNeededDate('');
      setContactPhone('');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="max-w-7xl mx-auto" id="create-ticket-page">
      {/* Success Card Modal */}
      {successTicketId && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-[380px] max-w-[90%] text-center animate-scale-up">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-5 border-4 border-emerald-100">
              <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 mb-2">ส่งข้อมูลสำเร็จ!</h3>
            <p className="text-sm font-medium text-slate-500 mb-1">ระบบได้รับใบแจ้งซ่อมของคุณเรียบร้อยแล้ว</p>
            <div className="mt-4 mb-6 py-3 px-5 bg-emerald-50 border border-emerald-100 rounded-2xl inline-block">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">เลขที่ใบแจ้งซ่อม</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{successTicketId}</div>
            </div>
            <p className="text-xs text-slate-400 mb-6">เจ้าหน้าที่จะดำเนินการโดยเร็วที่สุด กรุณาแจ้งเลขที่ใบงานนี้หากต้องการติดตามงาน</p>
            <button
              onClick={() => setSuccessTicketId(null)}
              className="w-full py-3.5 bg-slate-800 text-white font-extrabold rounded-2xl hover:bg-slate-900 transition-colors text-sm cursor-pointer"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto">
        {/* ============================================================ */}
        {/* ฟอร์มแจ้งซ่อม */}
        {/* ============================================================ */}
        <div>
          <div className="bg-white/85 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] border border-white sticky top-28 animate-fade-in">
            <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-500 flex items-center justify-center shadow-inner">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              </div>
              แจ้งซ่อมออนไลน์
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ส่งถึงหน่วยงาน */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">ส่งถึงหน่วยงาน <span className="text-red-500">*</span></label>
                <div className="relative group">
                  <select
                    value={selectedDept}
                    onChange={(e) => { 
                      setSelectedDept(e.target.value); 
                      setSelectedCatId(''); 
                      setSelectedSubCatId(''); 
                    }}
                    required
                    className="w-full p-4 rounded-xl bg-slate-50/50 text-sm font-semibold border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all cursor-pointer appearance-none group-hover:border-emerald-300 text-slate-700"
                    id="form-dept-to"
                  >
                  <option value="" disabled>-- เลือกฝ่ายที่รับผิดชอบ --</option>
                  <option value="1">ฝ่าย IT Support</option>
                  <option value="2">ฝ่าย ช่างซ่อมบำรุง</option>
                </select>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 group-hover:text-emerald-500 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
              </div>

              {/* เลือกหมวดหมู่อุปกรณ์ */}
              {selectedDept && (
                <div className="space-y-2 animate-fade-in">
                  <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">เลือกหมวดหมู่อุปกรณ์ <span className="text-red-500">*</span></label>
                  <div className="relative group">
                    <select
                      value={selectedCatId}
                      onChange={(e) => { setSelectedCatId(e.target.value); setSelectedSubCatId(''); }}
                      required
                      className="w-full p-4 rounded-xl bg-emerald-50/50 text-sm font-semibold border border-emerald-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all cursor-pointer appearance-none text-emerald-800"
                      id="form-category"
                    >
                      <option value="" disabled>-- เลือกหมวดหมู่ --</option>
                      {categories
                        .filter((c) => c.target_department_id.toString() === selectedDept)
                        .map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))
                      }
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-emerald-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
              )}

              {/* เลือกปัญหาย่อย (ซ่อนถ้าเป็นซ่อมแซมทรัพย์สิน) */}
              {selectedCatId && !isAssetRepairCategory && (
                <div className="space-y-2 animate-fade-in">
                  <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">เลือกอาการเสีย / ปัญหาย่อย <span className="text-red-500">*</span></label>
                  <div className="relative group">
                    <select
                      value={selectedSubCatId}
                      onChange={(e) => setSelectedSubCatId(e.target.value)}
                      required
                      className="w-full p-4 rounded-xl bg-blue-50/50 text-sm font-semibold border border-blue-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all cursor-pointer appearance-none text-blue-800"
                      id="form-sub-category"
                    >
                      <option value="" disabled>-- เลือกปัญหาย่อย --</option>
                      {subCategories
                        .filter((s) => s.category_id.toString() === selectedCatId)
                        .map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))
                      }
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-blue-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">เบอร์โทรติดต่อ <span className="text-red-500">*</span></label>
                <div className="relative group">
                  <select
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                    className="w-full p-4 rounded-xl bg-white text-sm font-semibold border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none appearance-none cursor-pointer text-slate-700 group-hover:border-emerald-300 transition-all"
                  >
                    {/* เบอร์โทรติดต่อ (ย้ายออกมานอกเงื่อนไข เพื่อให้ทุกหมวดหมู่สามารถเลือกได้) */}
                    <option value="" disabled>-- เลือกเบอร์โทร --</option>
                    {telephones.map((t) => (
                      <option key={t.id} value={t.telephone_num}>{t.telephone_num}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 group-hover:text-emerald-500 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              {/* === ข้อมูลเพิ่มเติมสำหรับช่าง (Technician) === */}
              {isAssetRepairCategory && (
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 animate-fade-in">
                  <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-2">
                    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                    ข้อมูลทรัพย์สิน (Asset Information)
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">รหัสทรัพย์สิน</label>
                      <input type="text" value={assetCode} onChange={(e) => setAssetCode(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" placeholder="เช่น 100-KA-BLR-0002/00" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">ชื่อทรัพย์สิน</label>
                      <input type="text" value={assetName} onChange={(e) => setAssetName(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" placeholder="ชื่อหรือประเภททรัพย์สิน" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">ยี่ห้อ</label>
                      <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" placeholder="เช่น Electrolux" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">รุ่น/Model</label>
                      <input type="text" value={modelName} onChange={(e) => setModelName(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" placeholder="เช่น E3TB1-411S" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">Serial No</label>
                      <input type="text" value={serialNo} onChange={(e) => setSerialNo(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" placeholder="Serial Number" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">วันที่รับทรัพย์สิน</label>
                      <input type="date" value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-700" />
                    </div>
                  </div>
                  
                  <div className="space-y-1 mt-4">
                    <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">อุปกรณ์ที่ส่งมาด้วย</label>
                    <input type="text" value={accessories} onChange={(e) => setAccessories(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" placeholder="เช่น สายไฟ, รีโมท" />
                  </div>
                  
                  <div className="space-y-1 mt-4">
                    <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">วันที่ต้องการใช้งาน</label>
                    <input type="date" value={neededDate} onChange={(e) => setNeededDate(e.target.value)} className="w-full p-3 rounded-xl bg-white text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-700" />
                  </div>
                </div>
              )}

              
              {/* รายละเอียด */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">รายละเอียดอาการ / สถานที่ <span className="text-red-500">*</span></label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  required
                  rows={4}
                  placeholder="โปรดระบุรายละเอียด อาการเสีย หรือสถานที่..."
                  className="w-full p-4 rounded-xl bg-slate-50/50 text-sm font-medium border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none text-slate-700 placeholder:text-slate-400 hover:border-emerald-300"
                  id="form-details"
                />
              </div>
              {/* ระดับความสำคัญ */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 ml-1 uppercase tracking-wide">ระดับความสำคัญ <span className="text-red-500">*</span></label>
                <div className="relative group">
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    required
                    className="w-full p-4 rounded-xl bg-slate-50/50 text-sm font-semibold border border-slate-200 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all cursor-pointer appearance-none group-hover:border-amber-300 text-slate-700"
                    id="form-priority"
                  >
                    <option value="low">ต่ำ (Low)</option>
                    <option value="medium">ปานกลาง (Medium)</option>
                    <option value="high">สูง (High)</option>
                    <option value="critical">วิกฤต (Critical)</option>
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 group-hover:text-amber-500 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              {/* ปุ่มส่ง */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4.5 bg-slate-800 text-white font-bold rounded-xl shadow-lg shadow-slate-200 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm mt-4 flex items-center justify-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed hover:bg-slate-900"
                id="form-submit-btn"
              >
                {isSubmitting ? '⏳ กำลังบันทึก...' : 'ยืนยันการแจ้งซ่อม'}
                {!isSubmitting && <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTicketPage;
