/**
 * SearchBar.tsx — คอมโพเนนต์ช่องค้นหา
 * มีไอคอนแว่นขยาย, ปุ่มล้างค่า, และ debounce เพื่อลดการค้นหาถี่เกินไป
 */

import React, { useState, useEffect, useRef } from 'react';

// กำหนดประเภท Props ของ SearchBar
interface SearchBarProps {
  onSearch: (query: string) => void; // callback เมื่อค้นหา
  placeholder?: string;              // ข้อความ placeholder
  debounceMs?: number;               // ระยะเวลา debounce (มิลลิวินาที)
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'ค้นหาตั๋ว...',
  debounceMs = 300,
}) => {
  // เก็บค่าที่ผู้ใช้พิมพ์
  const [value, setValue] = useState('');
  // ใช้ ref เก็บ timer ID สำหรับ debounce
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // debounce — หน่วงเวลาก่อนเรียก onSearch เพื่อไม่ให้เรียกถี่เกินไป
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch(value), debounceMs);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [value, debounceMs, onSearch]);

  return (
    <div className="relative flex items-center w-full" id="search-bar">
      {/* ไอคอนแว่นขยาย SVG — วางซ้อนทับซ้ายสุดของ input */}
      <svg
        className="absolute left-3.5 text-text-muted pointer-events-none"
        width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      {/* ช่อง input สำหรับพิมพ์คำค้นหา */}
      <input
        className="w-full py-2.5 pl-10.5 pr-10 bg-bg-input border border-white/6 rounded-[10px] text-text-primary font-sans text-sm outline-none transition-all duration-150 placeholder:text-text-muted focus:border-accent/40 focus:shadow-[0_0_0_3px_rgba(124,58,237,0.1)]"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        id="search-input"
      />
      {/* ปุ่มล้างค่าค้นหา — แสดงเฉพาะเมื่อมีค่า */}
      {value && (
        <button
          className="absolute right-2.5 w-6 h-6 flex items-center justify-center bg-white/6 text-text-muted rounded-md cursor-pointer text-[0.7rem] transition-all duration-150 hover:bg-white/10 hover:text-text-primary"
          onClick={() => setValue('')}
          aria-label="ล้างค่าค้นหา"
          id="search-clear-btn"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBar;
