/**
 * axiosClient.ts — ตัวจัดการการเรียก API กลาง
 * มีหน้าที่ตั้งค่า Base URL อัตโนมัติและแนบ Token ไปกับ Header เสมอ
 */

import axios from 'axios';

// สร้าง instance ของ axios เพื่อใช้ทั่วทั้งระบบ
const host = window.location.hostname;
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL && !import.meta.env.VITE_API_BASE_URL.includes('localhost') 
    ? import.meta.env.VITE_API_BASE_URL 
    : `http://${host}:3000/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // Timeout ที่ 10 วินาที
});

// กำหนด Interceptor สำหรับแนบ Token อัตโนมัติทุกครั้งที่ยิง API (ถ้ามีล็อกอิน)
axiosClient.interceptors.request.use(
  (config) => {
    // ดึง token จาก localStorage (ถ้าคุณใช้ชื่ออื่น อย่าลืมมาแก้ที่นี่)
    const token = localStorage.getItem('token');
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// กำหนด Interceptor สำหรับตรวจจับ Error จากเซิร์ฟเวอร์ (เช่น Token หมดอายุ)
axiosClient.interceptors.response.use(
  (response) => {
    // ถ้าปกติ ส่งคืนข้อมูล
    return response;
  },
  (error) => {
    // กรณี Token หมดอายุ หรือไม่ได้รับอนุญาต (401)
    if (error.response && error.response.status === 401) {
      console.warn('🔑 ไม่ได้รับอนุญาต หรือ Token หมดอายุ ระบบกำลังทำการล็อกเอาต์');
      // ลบข้อมูลขยะทิ้ง
      localStorage.removeItem('token');
      localStorage.removeItem('koonhelpdesk_user');
      // บังคับให้หน้าเว็บ reload เพื่อไปยังหน้า login
      // window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
