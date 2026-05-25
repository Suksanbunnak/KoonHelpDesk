/**
 * Button.tsx — คอมโพเนนต์ปุ่มที่ใช้ซ้ำได้ทั่วทั้งแอป
 * รองรับหลาย variant: primary, secondary, ghost, danger
 * รองรับหลายขนาด: sm, md, lg
 * ใช้ Tailwind CSS สำหรับจัดสไตล์ทั้งหมด
 */

import React from 'react';

// กำหนดประเภท Props ของ Button
interface ButtonProps {
  children: React.ReactNode;          // เนื้อหาภายในปุ่ม
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; // รูปแบบสี
  size?: 'sm' | 'md' | 'lg';         // ขนาดปุ่ม
  onClick?: () => void;               // ฟังก์ชันที่เรียกเมื่อกดปุ่ม
  disabled?: boolean;                  // ปิดการใช้งานปุ่ม
  fullWidth?: boolean;                 // ให้ปุ่มกว้างเต็มที่
  type?: 'button' | 'submit' | 'reset'; // ประเภทของ HTML button
  id?: string;                         // ID สำหรับทดสอบ
  className?: string;                  // คลาสเพิ่มเติม
}

// สไตล์ตาม variant — แต่ละแบบมีสีพื้นหลังและเอฟเฟกต์ hover ต่างกัน
const variantClasses: Record<string, string> = {
  primary:   'bg-gradient-to-r from-accent to-accent-blue text-white shadow-[0_2px_12px_rgba(124,58,237,0.25)] hover:shadow-[0_4px_20px_rgba(124,58,237,0.4)] hover:-translate-y-0.5',
  secondary: 'bg-bg-card text-text-primary border border-white/6 hover:bg-bg-card-hover hover:border-accent/40',
  ghost:     'bg-transparent text-text-secondary hover:bg-white/5 hover:text-text-primary',
  danger:    'bg-red-500/12 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40',
};

// สไตล์ตามขนาด — กำหนด padding และ font-size
const sizeClasses: Record<string, string> = {
  sm: 'px-3.5 py-1.5 text-[0.78rem]',
  md: 'px-5 py-2.5 text-[0.85rem]',
  lg: 'px-7 py-3 text-[0.95rem]',
};

// คอมโพเนนต์ Button — สร้างปุ่มพร้อม class ตาม variant และ size
const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  fullWidth = false,
  type = 'button',
  id,
  className = '',
}) => {
  return (
    <button
      id={id}
      className={`
        inline-flex items-center justify-center gap-2 rounded-[10px]
        font-semibold cursor-pointer whitespace-nowrap leading-none
        transition-all duration-150 ease-in-out
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  );
};

export default Button;
