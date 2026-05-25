/**
 * TicketForm.tsx — คอมโพเนนต์ฟอร์มสร้างตั๋วใหม่
 * มีช่องกรอกข้อมูลครบถ้วน: หัวข้อ, รายละเอียด, ความสำคัญ, หมวดหมู่, ผู้แจ้ง, ผู้รับผิดชอบ
 * มีการ validate ข้อมูลเบื้องต้นก่อนส่ง
 */

import React, { useState } from 'react';
import type { TicketFormData, TicketPriority } from '../../models/ticket';
import { PRIORITY_LABELS } from '../../models/ticket';
import Button from '../Button/Button';

// กำหนด Props ของ TicketForm
interface TicketFormProps {
  onSubmit: (data: TicketFormData) => void; // callback เมื่อส่งฟอร์ม
  onCancel: () => void;                     // callback เมื่อยกเลิก
}

// สไตล์ร่วมสำหรับ input และ select — ใช้ซ้ำทุกช่อง
const inputClass = 'w-full px-4 py-2.5 bg-bg-input border border-white/6 rounded-[10px] text-text-primary font-sans text-sm outline-none transition-all duration-150 placeholder:text-text-muted focus:border-accent/40 focus:shadow-[0_0_0_3px_rgba(124,58,237,0.1)]';
const labelClass = 'block text-[0.8rem] font-semibold text-text-secondary mb-1.5';

const TicketForm: React.FC<TicketFormProps> = ({ onSubmit, onCancel }) => {
  // เก็บค่าฟอร์มทั้งหมดใน state เดียว
  const [form, setForm] = useState<TicketFormData>({
    title: '',
    description: '',
    priority: 'medium',
    reporter: '',
    department: 'it',
  });

  // เก็บข้อผิดพลาดจากการ validate
  const [errors, setErrors] = useState<Record<string, string>>({});

  // อัปเดตค่าฟิลด์ในฟอร์ม — ใช้ชื่อฟิลด์เป็น key
  const handleChange = (field: keyof TicketFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // ล้างข้อผิดพลาดเมื่อผู้ใช้แก้ไขค่า
    if (errors[field]) {
      setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
    }
  };

  // ตรวจสอบความถูกต้องของข้อมูลก่อนส่ง
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) newErrors.title = 'กรุณากรอกหัวข้อ';
    if (!form.description.trim()) newErrors.description = 'กรุณากรอกรายละเอียด';
    if (!form.reporter.trim()) newErrors.reporter = 'กรุณากรอกชื่อผู้แจ้ง';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // จัดการการส่งฟอร์ม — validate ก่อนแล้วค่อยเรียก callback
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" id="ticket-form">
      {/* ช่องหัวข้อตั๋ว */}
      <div>
        <label className={labelClass}>หัวข้อ *</label>
        <input
          className={inputClass}
          type="text"
          value={form.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="ระบุหัวข้อปัญหา..."
          id="form-title"
        />
        {errors.title && <p className="text-red-400 text-[0.75rem] mt-1">{errors.title}</p>}
      </div>

      {/* ช่องรายละเอียด */}
      <div>
        <label className={labelClass}>รายละเอียด *</label>
        <textarea
          className={`${inputClass} min-h-[100px] resize-y`}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="อธิบายรายละเอียดปัญหา..."
          id="form-description"
        />
        {errors.description && <p className="text-red-400 text-[0.75rem] mt-1">{errors.description}</p>}
      </div>

      {/* แถว 2 คอลัมน์: ความสำคัญ + หมวดหมู่ */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>ความสำคัญ</label>
          <select
            className={inputClass}
            value={form.priority}
            onChange={(e) => handleChange('priority', e.target.value as TicketPriority)}
            id="form-priority"
          >
            {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>ส่งไปที่แผนก</label>
          <select
            className={inputClass}
            value={form.department}
            onChange={(e) => handleChange('department', e.target.value as 'it' | 'technician')}
            id="form-department"
          >
            <option value="it">IT (ฝ่ายไอที)</option>
            <option value="technician">Technician (ฝ่ายช่าง)</option>
          </select>
        </div>
      </div>

      {/* ผู้แจ้ง */}
      <div>
        <label className={labelClass}>ผู้แจ้งปัญหา *</label>
        <input
          className={inputClass}
          type="text"
          value={form.reporter}
          onChange={(e) => handleChange('reporter', e.target.value)}
          placeholder="ชื่อผู้แจ้ง..."
          id="form-reporter"
        />
        {errors.reporter && <p className="text-red-400 text-[0.75rem] mt-1">{errors.reporter}</p>}
      </div>

      {/* ปุ่มส่งและยกเลิก */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/6">
        <Button variant="ghost" onClick={onCancel} id="form-cancel-btn">ยกเลิก</Button>
        <Button variant="primary" type="submit" id="form-submit-btn">สร้างตั๋ว</Button>
      </div>
    </form>
  );
};

export default TicketForm;
