/**
 * Navbar.tsx — แถบนำทางด้านบน (Green Theme)
 * แสดงชื่อหน้าปัจจุบัน + ข้อมูลผู้ใช้
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../models/user';

const Navbar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  // กำหนดชื่อหน้าจาก path
  let pageTitle = '';
  let pageIcon = '';
  switch (location.pathname) {
    case '/dashboard': pageTitle = 'Helpdesk Admin'; pageIcon = '⚙️'; break;
    case '/create': pageTitle = 'แจ้งซ่อมออนไลน์'; pageIcon = '📝'; break;
    case '/history': pageTitle = 'ประวัติการแจ้งซ่อม'; pageIcon = '📋'; break;
    default: pageTitle = 'Helpdesk System'; pageIcon = '🛠️';
  }

  if (!user) return null;

  return (
    <header className="h-16 px-8 border-b border-slate-100 bg-white/80 backdrop-blur-xl flex items-center justify-between sticky top-0 z-40 shadow-sm">
      {/* ด้านซ้าย */}
      <div className="flex items-center gap-3">
        <div className="w-2 h-8 bg-accent rounded-full" />
        <h2 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">{pageIcon} {pageTitle}</h2>
      </div>

      {/* ด้านขวา */}
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-xs font-extrabold text-slate-700 leading-tight">{user.displayName}</p>
          <p className="text-[0.6rem] font-bold text-slate-400 uppercase tracking-wider">{ROLE_LABELS[user.role]}</p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-white text-sm font-extrabold shadow-md shadow-green-100">
          {user.displayName[0]}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
