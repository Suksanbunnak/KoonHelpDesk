/**
 * main.tsx — จุดเริ่มต้นของแอปพลิเคชัน
 * ทำหน้าที่ render React app เข้าไปใน DOM element #root
 * นำเข้า global CSS ที่มี Tailwind directives
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// สร้าง React root และ render แอปพลิเคชันลงใน element ที่มี id="root"
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
