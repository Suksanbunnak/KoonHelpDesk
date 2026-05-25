import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// กำหนดค่า Vite — เพิ่ม plugin React และ Tailwind CSS v4
export default defineConfig({
  base: './', // 👈 เพิ่มบรรทัดนี้เข้าไป เพื่อให้ระบบใช้ Relative Path
  plugins: [
    react(),
    tailwindcss(),
  ],
})
