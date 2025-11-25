"use client";

import React, { useState } from "react";
import { CalendarDays, ChevronDown, ChevronUp, Check } from "lucide-react";
import { YearCombobox } from "@/components/search/YearCombobox";
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";

// Props untuk menerima state dari parent (TopbarOPD)
interface DateFilterProps {
  selectedMonth?: string | null;
  onMonthChange?: (value: string) => void;
}

export function DateFilter({ selectedMonth, onMonthChange }: DateFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Data Bulan
  const months = [
    { value: "1", label: "Januari" },
    { value: "2", label: "Februari" },
    { value: "3", label: "Maret" },
    { value: "4", label: "April" },
    { value: "5", label: "Mei" },
    { value: "6", label: "Juni" },
    { value: "7", label: "Juli" },
    { value: "8", label: "Agustus" },
    { value: "9", label: "September" },
    { value: "10", label: "Oktober" },
    { value: "11", label: "November" },
    { value: "12", label: "Desember" },
  ];

  // Cari label bulan saat ini untuk ditampilkan di tombol
  const currentLabel = months.find((m) => m.value === selectedMonth)?.label;

  return (
    <div className="flex items-center gap-2">
      
      {/* === FILTER BULAN === */}
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={`justify-between h-9 min-w-[160px] bg-white border-gray-200 shadow-sm hover:bg-gray-50 ${
               !selectedMonth ? "text-gray-500 font-normal" : "text-gray-900 font-medium"
            }`}
          >
            <div className="flex items-center gap-2">
               <CalendarDays className={`w-4 h-4 ${!selectedMonth ? "opacity-50" : "opacity-100 text-blue-600"}`} />
               <span>{currentLabel || "Pilih Bulan..."}</span>
            </div>

            {isOpen ? (
              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            ) : (
              <ChevronUp className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            )}
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="start" className="w-[160px] max-h-[300px] overflow-y-auto p-1">
           
           {/* Opsi Reset */}
           <DropdownMenuItem 
              onClick={() => onMonthChange?.("")} 
              className="cursor-pointer text-gray-500 italic justify-center text-xs py-2 hover:bg-gray-50 border-b border-gray-100 mb-1"
           >
              -- Reset Bulan --
           </DropdownMenuItem>

           {/* Mapping List Bulan */}
           {months.map((m) => (
             <DropdownMenuItem 
                key={m.value} 
                onClick={() => onMonthChange?.(m.value)}
                className={`cursor-pointer justify-between py-2 ${selectedMonth === m.value ? "bg-blue-50 text-blue-700 font-medium" : ""}`}
             >
                {m.label}
                {selectedMonth === m.value && (
                   <Check className="h-4 w-4 text-blue-600" />
                )}
             </DropdownMenuItem>
           ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* === FILTER TAHUN === */}
      <div className="h-9 flex items-center">
        <YearCombobox />
      </div>
    </div>
  );
}