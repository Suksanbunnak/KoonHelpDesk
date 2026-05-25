/**
 * AIKPIPanel.tsx — แผง AI วิเคราะห์ KPI สำหรับแอดมิน
 * วิเคราะห์ข้อมูลตั๋วแบบ Real-time และให้ข้อเสนอแนะอัจฉริยะ
 */

import React, { useState, useCallback } from 'react';
import type { Ticket } from '../../models/ticket';

interface AIKPIPanelProps {
  tickets: Ticket[];
}

interface KPIData {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  itTickets: number;
  techTickets: number;
  highPriority: number;
  resolvedRate: number;
  avgDaysToResolve: number;
  topCategory: string;
  topCategoryCount: number;
  topDeptReporter: string;
  slaBreached: number; // งานที่เกิน 3 วันแล้วยังไม่เสร็จ
}

interface AIInsight {
  type: 'success' | 'warning' | 'danger' | 'info';
  icon: string;
  title: string;
  detail: string;
}

const analyzeKPI = (tickets: Ticket[]): KPIData => {
  const total = tickets.length;
  const open = tickets.filter(t => t.status === 'open').length;
  const inProgress = tickets.filter(t => t.status === 'in_progress').length;
  const resolved = tickets.filter(t => t.status === 'resolved').length;
  const closed = tickets.filter(t => t.status === 'closed').length;
  const itTickets = tickets.filter(t => t.department === 'it').length;
  const techTickets = tickets.filter(t => t.department === 'technician').length;
  const highPriority = tickets.filter(t => t.priority === 'high' || t.priority === 'critical').length;

  const resolvedRate = total > 0 ? Math.round(((resolved + closed) / total) * 100) : 0;

  // คำนวณเวลาเฉลี่ยในการแก้ไข
  const resolvedTickets = tickets.filter(t => t.status === 'resolved' || t.status === 'closed');
  const avgDaysToResolve = resolvedTickets.length > 0
    ? Math.round(resolvedTickets.reduce((sum, t) => {
        const diff = (t.updatedAt.getTime() - t.createdAt.getTime()) / (1000 * 60 * 60 * 24);
        return sum + diff;
      }, 0) / resolvedTickets.length * 10) / 10
    : 0;

  // หมวดหมู่ที่เกิดปัญหาบ่อยที่สุด
  const catCount: Record<string, number> = {};
  tickets.forEach(t => {
    const cat = t.categoryName || t.title || 'ไม่ระบุ';
    catCount[cat] = (catCount[cat] || 0) + 1;
  });
  const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0];
  const topCategory = topCat ? topCat[0] : '-';
  const topCategoryCount = topCat ? topCat[1] : 0;

  // แผนกที่แจ้งซ่อมบ่อยที่สุด
  const deptCount: Record<string, number> = {};
  tickets.forEach(t => {
    const dept = t.reporterDepartment || 'ไม่ระบุ';
    deptCount[dept] = (deptCount[dept] || 0) + 1;
  });
  const topDept = Object.entries(deptCount).sort((a, b) => b[1] - a[1])[0];
  const topDeptReporter = topDept ? topDept[0] : '-';

  // SLA breach: งานที่เปิดหรือ in_progress เกิน 3 วัน
  const now = new Date();
  const slaBreached = tickets.filter(t => {
    if (t.status !== 'open' && t.status !== 'in_progress') return false;
    const age = (now.getTime() - t.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return age > 3;
  }).length;

  return { total, open, inProgress, resolved, closed, itTickets, techTickets, highPriority, resolvedRate, avgDaysToResolve, topCategory, topCategoryCount, topDeptReporter, slaBreached };
};

const generateInsights = (kpi: KPIData): AIInsight[] => {
  const insights: AIInsight[] = [];

  if (kpi.total === 0) return [{ type: 'info', icon: '📭', title: 'ยังไม่มีข้อมูล', detail: 'ยังไม่มีใบแจ้งซ่อมในระบบ' }];

  // อัตราการแก้ไข
  if (kpi.resolvedRate >= 80) {
    insights.push({ type: 'success', icon: '🏆', title: 'อัตราปิดงานดีเยี่ยม', detail: `ทีมแก้ไขปัญหาสำเร็จแล้ว ${kpi.resolvedRate}% ของงานทั้งหมด ผลงานอยู่ในระดับดีเยี่ยม` });
  } else if (kpi.resolvedRate >= 60) {
    insights.push({ type: 'info', icon: '📈', title: 'อัตราปิดงานอยู่ในเกณฑ์ดี', detail: `ปิดงานแล้ว ${kpi.resolvedRate}% ยังมีงานค้างที่ต้องเร่งดำเนินการ` });
  } else {
    insights.push({ type: 'warning', icon: '⚠️', title: 'งานค้างสูงกว่าเกณฑ์', detail: `อัตราปิดงานอยู่ที่ ${kpi.resolvedRate}% ซึ่งต่ำกว่าเป้าหมาย 60% ควรเพิ่มกำลังดำเนินการ` });
  }

  // SLA breach
  if (kpi.slaBreached > 0) {
    insights.push({ type: 'danger', icon: '🚨', title: `มีงานเกิน SLA ${kpi.slaBreached} รายการ`, detail: `พบงานที่ค้างเกิน 3 วันโดยยังไม่แก้ไข ${kpi.slaBreached} รายการ ต้องเร่งดำเนินการทันที` });
  }

  // High priority
  if (kpi.highPriority > 0) {
    const pct = Math.round((kpi.highPriority / kpi.total) * 100);
    if (pct >= 30) {
      insights.push({ type: 'danger', icon: '🔴', title: 'งานระดับวิกฤตสูง', detail: `${pct}% ของงานทั้งหมดเป็นระดับ High/Critical ควรตรวจสอบสาเหตุและวางแผนป้องกัน` });
    } else {
      insights.push({ type: 'info', icon: '🟡', title: `งานระดับสูง ${kpi.highPriority} รายการ`, detail: `มีงานเร่งด่วน ${kpi.highPriority} รายการ คิดเป็น ${pct}% ของงานทั้งหมด` });
    }
  }

  // หมวดหมู่ที่เกิดบ่อย
  if (kpi.topCategoryCount >= 3) {
    insights.push({ type: 'info', icon: '🔁', title: `ปัญหา "${kpi.topCategory}" เกิดซ้ำบ่อย`, detail: `พบ ${kpi.topCategoryCount} ครั้ง ควรพิจารณาซ่อมบำรุงเชิงป้องกัน (Preventive Maintenance)` });
  }

  // เวลาเฉลี่ย
  if (kpi.avgDaysToResolve > 0) {
    if (kpi.avgDaysToResolve <= 1) {
      insights.push({ type: 'success', icon: '⚡', title: 'แก้ไขงานรวดเร็ว', detail: `เวลาเฉลี่ยในการแก้ไขปัญหาอยู่ที่ ${kpi.avgDaysToResolve} วัน ถือว่าดีมาก` });
    } else if (kpi.avgDaysToResolve > 5) {
      insights.push({ type: 'warning', icon: '🐢', title: 'ใช้เวลาแก้ไขนานเกินไป', detail: `เวลาเฉลี่ยอยู่ที่ ${kpi.avgDaysToResolve} วัน ควรตรวจสอบกระบวนการทำงานเพื่อลดเวลา` });
    }
  }

  // IT vs Technician balance
  if (kpi.total > 0) {
    const itPct = Math.round((kpi.itTickets / kpi.total) * 100);
    if (itPct > 70) {
      insights.push({ type: 'info', icon: '💻', title: 'งาน IT มากกว่าปกติ', detail: `${itPct}% ของงานทั้งหมดเป็นงาน IT อาจต้องพิจารณาเพิ่มทรัพยากรฝั่ง IT` });
    } else if (itPct < 30) {
      insights.push({ type: 'info', icon: '🔧', title: 'งานช่างซ่อมบำรุงมาก', detail: `${100 - itPct}% เป็นงานช่าง ควรตรวจสอบสภาพอุปกรณ์/สิ่งปลูกสร้างเพิ่มเติม` });
    }
  }

  return insights.slice(0, 5);
};

const AIKPIPanel: React.FC<AIKPIPanelProps> = ({ tickets }) => {
  const [kpi, setKpi] = useState<KPIData | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);
  const [lastAnalyzed, setLastAnalyzed] = useState<Date | null>(null);

  const runAnalysis = useCallback(() => {
    if (tickets.length === 0) return;
    setIsAnalyzing(true);
    setAnalyzed(false);
    // จำลองการประมวลผล AI
    setTimeout(() => {
      const result = analyzeKPI(tickets);
      const ins = generateInsights(result);
      setKpi(result);
      setInsights(ins);
      setIsAnalyzing(false);
      setAnalyzed(true);
      setLastAnalyzed(new Date());
    }, 1200);
  }, [tickets]);



  const insightColors: Record<string, string> = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    danger: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <div className="bg-white/85 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] border border-white p-6 md:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-200 text-xl">
            🤖
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-800">AI KPI วิเคราะห์ระบบ</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              {lastAnalyzed ? `วิเคราะห์ล่าสุด: ${lastAnalyzed.toLocaleTimeString('th-TH')}` : 'กดปุ่มเพื่อเริ่มวิเคราะห์'}
            </p>
          </div>
        </div>
        <button
          onClick={runAnalysis}
          disabled={isAnalyzing}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-violet-200 hover:from-violet-700 hover:to-blue-700 transition-all disabled:opacity-60 cursor-pointer uppercase tracking-wider"
        >
          {isAnalyzing ? (
            <>
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              กำลังวิเคราะห์...
            </>
          ) : (
            <>{analyzed ? '🔄 วิเคราะห์ใหม่' : '⚡ เริ่มวิเคราะห์'}</>
          )}
        </button>
      </div>

      {/* Loading skeleton */}
      {isAnalyzing && (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-100 rounded-2xl" />
            ))}
          </div>
          <div className="h-4 bg-slate-100 rounded w-1/3" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}
          </div>
        </div>
      )}

      {/* Results */}
      {analyzed && kpi && !isAnalyzing && (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'งานทั้งหมด', value: kpi.total, icon: '📋', color: 'from-slate-500 to-slate-700', bg: 'bg-slate-50', text: 'text-slate-700' },
              { label: 'รอดำเนินการ', value: kpi.open + kpi.inProgress, icon: '⏳', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-700' },
              { label: 'เสร็จสิ้น', value: kpi.resolved + kpi.closed, icon: '✅', color: 'from-emerald-400 to-green-600', bg: 'bg-emerald-50', text: 'text-emerald-700' },
              { label: 'อัตราปิดงาน', value: `${kpi.resolvedRate}%`, icon: '📊', color: 'from-blue-400 to-violet-600', bg: 'bg-blue-50', text: 'text-blue-700' },
            ].map((card, i) => (
              <div key={i} className={`${card.bg} rounded-2xl p-4 border border-white shadow-sm`}>
                <div className="text-2xl mb-2">{card.icon}</div>
                <div className={`text-2xl font-black ${card.text}`}>{card.value}</div>
                <div className="text-[11px] font-bold text-slate-400 mt-1">{card.label}</div>
              </div>
            ))}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">งาน IT / ช่าง</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-blue-600">{kpi.itTickets}</span>
                <span className="text-slate-300 font-bold">/</span>
                <span className="text-lg font-black text-orange-500">{kpi.techTickets}</span>
              </div>
              {/* Progress bar */}
              <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: kpi.total > 0 ? `${(kpi.itTickets / kpi.total) * 100}%` : '0%' }} />
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">เวลาเฉลี่ย (วัน)</p>
              <p className="text-2xl font-black text-violet-600">{kpi.avgDaysToResolve || '-'}</p>
              <p className="text-[10px] text-slate-400 mt-1">จากงานที่แก้ไขแล้ว</p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">เกิน SLA (3 วัน)</p>
              <p className={`text-2xl font-black ${kpi.slaBreached > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{kpi.slaBreached}</p>
              <p className="text-[10px] text-slate-400 mt-1">{kpi.slaBreached > 0 ? '⚠️ ต้องเร่งดำเนินการ' : '✅ ทุกงานอยู่ในเกณฑ์'}</p>
            </div>
          </div>

          {/* Top Problem */}
          {kpi.topCategory !== '-' && (
            <div className="bg-gradient-to-r from-violet-50 to-blue-50 rounded-2xl p-4 border border-violet-100 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-xl shadow-sm flex-shrink-0">🔁</div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black text-violet-600 uppercase tracking-widest">ปัญหาที่เกิดบ่อยที่สุด</p>
                <p className="font-extrabold text-slate-800 text-sm truncate">{kpi.topCategory}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-2xl font-black text-violet-600">{kpi.topCategoryCount}</span>
                <p className="text-[10px] text-slate-400">ครั้ง</p>
              </div>
            </div>
          )}

          {/* Insights */}
          <div>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">💡 ข้อเสนะแนะจาก AI</p>
            <div className="space-y-3">
              {insights.map((insight, i) => (
                <div key={i} className={`flex items-start gap-3 p-4 rounded-2xl border ${insightColors[insight.type]}`}>
                  <span className="text-xl flex-shrink-0 mt-0.5">{insight.icon}</span>
                  <div>
                    <p className="text-[12px] font-extrabold mb-0.5">{insight.title}</p>
                    <p className="text-[11px] font-medium opacity-80 leading-relaxed">{insight.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer note */}
          <p className="text-[10px] text-slate-400 text-center">
            🤖 ผลการวิเคราะห์นี้สร้างโดย AI จากข้อมูล {kpi.total} รายการ • ข้อมูล ณ {lastAnalyzed?.toLocaleString('th-TH')}
          </p>
        </div>
      )}

      {/* Idle state */}
      {!analyzed && !isAnalyzing && (
        <div className="text-center py-12">
          <div className="text-5xl mb-4">🧠</div>
          <p className="text-sm font-bold text-slate-500 mb-2">AI พร้อมวิเคราะห์ข้อมูล {tickets.length} รายการ</p>
          <p className="text-xs text-slate-400">กดปุ่ม "เริ่มวิเคราะห์" เพื่อดู KPI รายงาน และข้อเสนะแนะ</p>
        </div>
      )}
    </div>
  );
};

export default AIKPIPanel;
