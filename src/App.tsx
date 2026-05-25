/**
 * App.tsx — คอมโพเนนต์หลักของแอปพลิเคชัน KoonHelpDesk
 * ทำหน้าที่ตั้งค่า:
 * 1. AuthProvider — จัดการสถานะล็อกอิน
 * 2. BrowserRouter — จัดการ routing (แก้ปัญหาหน้ารีเฟรช)
 * 3. Route guards — ป้องกันการเข้าถึงหน้าที่ไม่มีสิทธิ์
 * 4. Role-based redirect — ส่งผู้ใช้ไปหน้าที่เหมาะสมตามบทบาท
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './views/LoginPage';
import DashboardPage from './views/DashboardPage';
import CreateTicketPage from './views/CreateTicketPage';
import HistoryPage from './views/HistoryPage';
import Sidebar from './components/Sidebar/Sidebar';
import Navbar from './components/Navbar/Navbar';

// ============================================================
// ProtectedRoute — ป้องกันการเข้าถึงหน้าที่ต้องล็อกอินก่อน
// ถ้ายังไม่ล็อกอินจะ redirect ไปหน้า login
// ============================================================
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('it' | 'technician' | 'user' | 'admin' |'supervisor' )[]; // บทบาทที่อนุญาต (ถ้าไม่ระบุ = ทุกบทบาท)
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  // ยังไม่ล็อกอิน → ไปหน้า login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // ตรวจสอบสิทธิ์บทบาท — ถ้าไม่มีสิทธิ์ให้ redirect ตามบทบาท
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // User ที่พยายามเข้าหน้า dashboard → ส่งไปหน้าสร้างตั๋วแทน
    if (user.role === 'user') {
      return <Navigate to="/create" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// ============================================================
// AppLayout — เลย์เอาต์หลักที่มี Sidebar + เนื้อหา
// ใช้สำหรับทุกหน้าหลังล็อกอิน
// ============================================================
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-bg-primary font-sans">
      {/* แถบนำทางด้านซ้าย */}
      <Sidebar />
      {/* พื้นที่หลักด้านขวา */}
      <div className="flex-1 ml-[260px] flex flex-col min-w-0">
        {/* แถบนำทางด้านบน */}
        <Navbar />
        {/* เนื้อหาหลัก */}
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

// ============================================================
// RootRedirect — ตรวจสอบบทบาทแล้ว redirect ไปหน้าที่เหมาะสม
// IT/Technician → /dashboard, User → /create
// ============================================================
const RootRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // User ไม่มีหน้า dashboard → ส่งไปหน้าสร้างตั๋ว
  if (user.role === 'user') {
    return <Navigate to="/create" replace />;
  }

  // IT/Technician → ส่งไปหน้า dashboard
  return <Navigate to="/dashboard" replace />;
};

// ============================================================
// AppRoutes — กำหนดเส้นทางทั้งหมดของแอป
// ============================================================
const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* หน้าล็อกอิน — ถ้าล็อกอินแล้วจะ redirect ออก */}
      <Route
        path="/login"
        element={isAuthenticated ? <RootRedirect /> : <LoginPage />}
      />

      {/* แดชบอร์ด — เฉพาะ IT และ Technician */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['it', 'technician', 'admin', 'supervisor']}>
            <AppLayout>
              <DashboardPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* สร้างตั๋ว — ทุกบทบาท */}
      <Route
        path="/create"
        element={
          <ProtectedRoute>
            <AppLayout>
              <CreateTicketPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* ประวัติตั๋ว — ทุกบทบาท */}
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <AppLayout>
              <HistoryPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* เส้นทางหลัก — redirect ตามบทบาท */}
      <Route path="/" element={<RootRedirect />} />

      {/* เส้นทางที่ไม่รู้จัก — redirect ไปหน้าหลัก */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// ============================================================
// App — คอมโพเนนต์ root ที่ครอบ AuthProvider + BrowserRouter
// ============================================================
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
