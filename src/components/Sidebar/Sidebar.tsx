/**
 * Sidebar.tsx — แถบนำทางด้านซ้าย (Green Theme)
 * แสดงเมนูตามบทบาท + ข้อมูลผู้ใช้ + ปุ่มออกจากระบบ
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  // กำหนดรายการเมนูตามบทบาท
  const menuItems: { path: string; icon: string; label: string }[] = [];

  // IT/Admin/Supervisor/Technician เห็นแดชบอร์ด
  if (['it', 'technician', 'admin', 'supervisor'].includes(user.role)) {
    menuItems.push({ path: '/dashboard', icon: '📊', label: 'หน้าจัดการ (Admin)' });
  }

  // ทุกบทบาทเห็นหน้าแจ้งซ่อมและประวัติ
  menuItems.push({ path: '/create', icon: '📝', label: 'แจ้งซ่อมออนไลน์' });
  menuItems.push({ path: '/history', icon: '📋', label: 'ประวัติการแจ้งซ่อม' });

  return (
    <aside
      className="w-[260px] h-screen fixed left-0 top-0 bg-white border-r border-slate-100 flex flex-col z-50 shadow-sm"
      id="sidebar"
    >
      {/* ส่วนหัว — โลโก้ */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-white text-xl shadow-lg shadow-green-100">
            🛠️
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-slate-800 leading-tight">Helpdesk</h1>
            <p className="text-[0.6rem] text-slate-400 font-extrabold uppercase tracking-[0.2em]">Service Management</p>
          </div>
        </div>
      </div>
      {/* เมนูนำทาง */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[0.6rem] font-extrabold text-slate-400 uppercase tracking-[0.2em]">
          เมนูหลัก
        </p>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold
              transition-all duration-200 no-underline
              ${isActive
                ? 'bg-accent text-white shadow-lg shadow-green-100'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }
            `}
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ปุ่มออกจากระบบ */}
      <div className="px-4 py-4 border-t border-slate-100 mt-auto">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-extrabold text-red-500 bg-red-50 border border-red-100 btn-hover uppercase tracking-wider cursor-pointer"
        >
          ออกจากระบบ
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
