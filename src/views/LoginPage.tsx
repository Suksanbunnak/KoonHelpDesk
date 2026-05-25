/**
 * LoginPage.tsx — หน้าล็อกอิน (Green Theme)
 * Design ตาม Helpdesk System HTML — สีเขียว LINE, rounded corners
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await login(username, password);
      if (!success) {
        setError('❌ รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง');
      }
    } catch {
      setError('❌ เกิดข้อผิดพลาดในการเชื่อมต่อเครือข่าย');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-emerald-50 via-white to-slate-100">
      <div className="bg-white p-10 md:p-14 rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] w-full max-w-md text-center border relative overflow-hidden animate-fade-in">
        {/* Green top bar */}
        <div className="absolute top-0 left-0 w-full h-2 bg-accent" />

        {/* Icon */}
        <div className="mb-8 inline-flex items-center justify-center w-24 h-24 bg-green-50 rounded-[2.5rem] text-5xl shadow-inner border border-green-100/50">
          🛠️
        </div>

        {/* Title */}
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">Helpdesk System</h1>
        <p className="text-slate-400 text-[9px] font-extrabold mb-10 uppercase tracking-[0.3em]">
          IT & Maintenance Service Management
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Error message */}
          {error && (
            <div className="p-4 bg-red-50 text-red-600 text-[11px] font-bold rounded-2xl border border-red-100 animate-fade-in">
              {error}
            </div>
          )}

          {/* Username */}
          <div className="relative">
            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-lg">👤</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="รหัสพนักงาน"
              required
              className="w-full p-5 pl-14 rounded-3xl bg-slate-50 border border-slate-100 outline-none font-bold text-sm focus:ring-4 focus:ring-green-100 focus:bg-white transition-all text-slate-700 placeholder:text-slate-400"
              id="username"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-lg">🔒</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="รหัสผ่าน"
              required
              className="w-full p-5 pl-14 rounded-3xl bg-slate-50 border border-slate-100 outline-none font-bold text-sm focus:ring-4 focus:ring-green-100 focus:bg-white transition-all text-slate-700 placeholder:text-slate-400"
              id="password"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-accent text-white font-extrabold rounded-3xl shadow-[0_15px_30px_-5px_rgba(0,195,0,0.3)] btn-hover text-sm mt-4 disabled:opacity-60 disabled:cursor-not-allowed"
            id="login-btn"
          >
            {isLoading ? (
              <span>⏳ กำลังตรวจสอบ...</span>
            ) : (
              'เข้าสู่ระบบ'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;