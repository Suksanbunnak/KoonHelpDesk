/**
 * AISummary.tsx — ระบบจำลอง AI สรุปข้อมูลตั๋ว
 * รับรายการตั๋วปัจจุบันมาวิเคราะห์หาข้อมูลเชิงลึก
 */

import React, { useMemo, useState, useEffect } from 'react';
import type { Ticket } from '../../models/ticket';

interface AISummaryProps {
  tickets: Ticket[];
}

const AISummary: React.FC<AISummaryProps> = ({ tickets }) => {
  const [isGenerating, setIsGenerating] = useState(true);

  // จำลองเวลาการคิดของ AI และการอัปเดตแบบ Real-time
  useEffect(() => {
    setIsGenerating(true);
    const initialTimer = setTimeout(() => setIsGenerating(false), 1500);

    // อัปเดตข้อมูลทุกๆ 15 วินาที เพื่อให้ดูเหมือน AI ตรวจสอบระบบอยู่ตลอดเวลา
    const interval = setInterval(() => {
      setIsGenerating(true);
      setTimeout(() => setIsGenerating(false), 1500);
    }, 15000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [tickets]);

  // วิเคราะห์ข้อมูลแบบง่ายๆ
  const analysis = useMemo(() => {
    if (tickets.length === 0) return 'ยังไม่มีข้อมูลตั๋วให้วิเคราะห์ในขณะนี้';

    const criticalTickets = tickets.filter(t => t.priority === 'critical');
    const unassignedTickets = tickets.filter(t => !t.assignee);
    const resolvedTickets = tickets.filter(t => t.status === 'resolved' || t.status === 'closed');
    
    // หา category ที่มีปัญหาเยอะสุด
    const categoryCount = tickets.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0];

    const lines = [];
    
    if (criticalTickets.length > 0) {
      lines.push(`🚨 มีตั๋วระดับวิกฤต (Critical) จำนวน ${criticalTickets.length} ใบที่ต้องการการดูแลทันที`);
    } else {
      lines.push(`✅ ไม่มีตั๋วระดับวิกฤตค้างอยู่ในระบบ`);
    }

    if (unassignedTickets.length > 0) {
      lines.push(`⚠️ มีตั๋ว ${unassignedTickets.length} ใบที่ยังไม่มีผู้รับผิดชอบ`);
    }

    if (topCategory && topCategory[1] > 1) {
      const catNames: Record<string, string> = { bug: 'บั๊ก', feature_request: 'คำขอฟีเจอร์', support: 'สนับสนุน', documentation: 'เอกสาร', other: 'อื่น ๆ' };
      lines.push(`📊 ปัญหาส่วนใหญ่ในกลุ่มนี้เกี่ยวกับ "${catNames[topCategory[0]] || topCategory[0]}" (${topCategory[1]} ใบ)`);
    }

    if (resolvedTickets.length > 0) {
      const percent = Math.round((resolvedTickets.length / tickets.length) * 100);
      lines.push(`📈 อัตราการแก้ไขปัญหาสำเร็จอยู่ที่ ${percent}%`);
    }

    return lines;
  }, [tickets]);

  return (
    <div className="bg-gradient-to-br from-[#1a1b2e] to-[#16172b] border border-[#7c3aed]/20 rounded-2xl p-5 shadow-[0_4px_20px_rgba(124,58,237,0.1)] relative overflow-hidden animate-fade-in">
      {/* เอฟเฟกต์แสง */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#7c3aed]/10 rounded-full blur-3xl"></div>
      
      <div className="flex items-start gap-4 relative z-10">
        <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/20 flex items-center justify-center text-xl shrink-0 border border-[#7c3aed]/30">
          🤖
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[0.9rem] font-bold text-white flex items-center gap-2">
              AI Insights 
              <span className="text-[0.65rem] font-semibold px-2 py-0.5 rounded-full bg-accent/20 text-accent-light uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-light animate-pulse"></span>
                Real-time
              </span>
            </h3>
            {isGenerating && <span className="text-[0.7rem] text-text-muted animate-pulse">กำลังตรวจสอบระบบ...</span>}
          </div>
          
          {isGenerating ? (
            <div className="flex flex-col gap-2 w-full mt-3">
              <div className="h-4 bg-white/5 rounded-md w-3/4 animate-pulse"></div>
              <div className="h-4 bg-white/5 rounded-md w-1/2 animate-pulse"></div>
            </div>
          ) : (
            <div className="space-y-1.5 mt-2">
              {Array.isArray(analysis) ? (
                analysis.map((line, i) => (
                  <p key={i} className="text-[0.8rem] text-text-secondary leading-relaxed">
                    {line}
                  </p>
                ))
              ) : (
                <p className="text-[0.8rem] text-text-secondary">{analysis}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AISummary;
