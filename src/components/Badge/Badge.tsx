/**
 * Badge.tsx — คอมโพเนนต์แสดงป้ายสถานะและระดับความสำคัญ
 * ใช้สีที่แตกต่างกันตาม variant เพื่อให้ผู้ใช้แยกแยะได้ง่าย
 * ใช้ Tailwind CSS สำหรับจัดสไตล์ทั้งหมด
 */

import React from 'react';

// กำหนด Props — variant ระบุรูปแบบสี, label ระบุข้อความที่แสดง
interface BadgeProps {
  variant:
    | 'open'
    | 'in_progress'
    | 'resolved'
    | 'closed'
    | 'low'
    | 'medium'
    | 'high'
    | 'critical'
    | 'bug'
    | 'feature_request'
    | 'support'
    | 'documentation'
    | 'other';
  label: string;
}

// แมปสีพื้นหลัง, สีข้อความ, และสีจุดตาม variant แต่ละตัว
const variantStyles: Record<string, { bg: string; text: string; dot: string }> = {
  // สถานะ
  open:        { bg: 'bg-status-open/12',     text: 'text-status-open',     dot: 'bg-status-open' },
  in_progress: { bg: 'bg-status-progress/12', text: 'text-status-progress', dot: 'bg-status-progress' },
  resolved:    { bg: 'bg-status-resolved/12', text: 'text-status-resolved', dot: 'bg-status-resolved' },
  closed:      { bg: 'bg-status-closed/12',   text: 'text-status-closed',   dot: 'bg-status-closed' },
  // ความสำคัญ
  low:         { bg: 'bg-priority-low/12',      text: 'text-priority-low',      dot: 'bg-priority-low' },
  medium:      { bg: 'bg-priority-medium/12',   text: 'text-priority-medium',   dot: 'bg-priority-medium' },
  high:        { bg: 'bg-priority-high/12',     text: 'text-priority-high',     dot: 'bg-priority-high' },
  critical:    { bg: 'bg-priority-critical/12', text: 'text-priority-critical', dot: 'bg-priority-critical' },
  // หมวดหมู่
  bug:             { bg: 'bg-red-500/12',    text: 'text-red-400',    dot: 'bg-red-400' },
  feature_request: { bg: 'bg-violet-500/12', text: 'text-violet-400', dot: 'bg-violet-400' },
  support:         { bg: 'bg-blue-500/12',   text: 'text-blue-400',   dot: 'bg-blue-400' },
  documentation:   { bg: 'bg-emerald-500/12',text: 'text-emerald-400',dot: 'bg-emerald-400' },
  other:           { bg: 'bg-slate-500/12',  text: 'text-slate-400',  dot: 'bg-slate-400' },
};

// คอมโพเนนต์ Badge — แสดงป้ายพร้อมจุดสีเล็ก ๆ หน้าข้อความ
const Badge: React.FC<BadgeProps> = ({ variant, label }) => {
  // ดึงสไตล์ตาม variant ที่ส่งเข้ามา (ถ้าไม่พบใช้ค่า default)
  const style = variantStyles[variant] || variantStyles.other;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.72rem] font-semibold tracking-wide whitespace-nowrap ${style.bg} ${style.text}`}
    >
      {/* จุดสีเล็ก ๆ ใช้แสดงสถานะด้วยสีชัดเจน */}
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
      {label}
    </span>
  );
};

export default Badge;
