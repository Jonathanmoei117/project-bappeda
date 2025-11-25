"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  isToday,
  setMonth,
  setYear,
  getYear,
  getMonth,
} from "date-fns";

interface CustomCalendarProps {
  selected?: Date;
  onSelect: (date: Date) => void;
  className?: string;
}

// --- KOMPONEN DROPDOWN CUSTOM (Internal) ---
// Ini pengganti <select> agar tingginya bisa diatur (5 baris)
const ScrollableSelect = ({
  value,
  options,
  onChange,
  placeholder,
  className,
}: {
  value: number | string;
  options: { label: string; value: number }[];
  onChange: (val: number) => void;
  placeholder?: string;
  className?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Menutup dropdown jika klik di luar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll ke item yang dipilih saat dibuka
  useEffect(() => {
    if (isOpen && wrapperRef.current) {
      const selectedEl = wrapperRef.current.querySelector(".bg-blue-50");
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: "center" });
      }
    }
  }, [isOpen]);

  const currentLabel = options.find((o) => o.value === value)?.label || placeholder;

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between gap-1 px-2 py-1 text-sm font-bold text-gray-700 bg-transparent hover:bg-gray-100 rounded transition-colors min-w-[80px]"
      >
        <span>{currentLabel}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-full min-w-[100px] bg-white border border-gray-200 rounded-md shadow-xl z-50 overflow-hidden">
          {/* MAX-HEIGHT DI SINI: max-h-[160px] kira-kira 5-6 baris */}
          <div className="max-h-[160px] overflow-y-auto custom-scrollbar">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors ${
                  option.value === value ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-700"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// --- KOMPONEN UTAMA KALENDER ---
export function CustomCalendar({ selected, onSelect, className }: CustomCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(selected || new Date());

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  // Rentang Tahun (1980 - 2050) - Bisa diubah sesuai kebutuhan
  const years = Array.from({ length: 71 }, (_, i) => 1980 + i);

  // --- Handlers ---
  const handleMonthChange = (newMonth: number) => {
    const newDate = setMonth(currentMonth, newMonth);
    setCurrentMonth(newDate);
  };

  const handleYearChange = (newYear: number) => {
    const newDate = setYear(currentMonth, newYear);
    setCurrentMonth(newDate);
  };

  // --- RENDER UI ---
  const renderHeader = () => {
    const monthOptions = months.map((m, i) => ({ label: m, value: i }));
    const yearOptions = years.map((y) => ({ label: String(y), value: y }));

    return (
      <div className="flex items-center justify-between px-1 py-3 mb-2 border-b border-gray-100 gap-1">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          type="button"
          className="p-1 rounded-md hover:bg-gray-100 text-gray-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          {/* Custom Dropdown Bulan */}
          <ScrollableSelect
            value={getMonth(currentMonth)}
            options={monthOptions}
            onChange={handleMonthChange}
            className="min-w-[100px]"
          />

          {/* Custom Dropdown Tahun */}
          <ScrollableSelect
            value={getYear(currentMonth)}
            options={yearOptions}
            onChange={handleYearChange}
            className="min-w-[80px]"
          />
        </div>

        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          type="button"
          className="p-1 rounded-md hover:bg-gray-100 text-gray-600 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const renderDays = () => {
    const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map((day, index) => (
          <div
            key={index}
            className="text-center text-[0.75rem] font-semibold text-gray-400 py-1"
          >
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;

        const isSelected = selected ? isSameDay(day, selected) : false;
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isDayToday = isToday(day);

        days.push(
          <div
            key={day.toString()}
            className={`relative p-0.5 aspect-square flex items-center justify-center`}
          >
            <button
              type="button"
              onClick={() => {
                onSelect(cloneDay);
                if (!isSameMonth(cloneDay, currentMonth)) {
                  setCurrentMonth(cloneDay);
                }
              }}
              className={`
                w-8 h-8 flex items-center justify-center rounded-full text-xs font-medium transition-all duration-200
                ${
                  !isCurrentMonth
                    ? "text-gray-300 hover:text-gray-500"
                    : isSelected
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200 scale-110"
                    : isDayToday
                    ? "bg-blue-50 text-blue-600 font-bold border border-blue-200"
                    : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                }
              `}
            >
              {formattedDate}
            </button>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="mb-2">{rows}</div>;
  };

  return (
    <div className={`bg-white p-3 w-auto min-w-[280px] ${className}`}>
      {renderHeader()}
      {renderDays()}
      {renderCells()}
    </div>
  );
}