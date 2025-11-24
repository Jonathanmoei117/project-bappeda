"use client";

import React, { useState } from "react"; // 1. Import useState
import { CalendarDays, ChevronDown, ChevronUp } from "lucide-react"; // 2. Import ChevronUp
import { YearCombobox } from "@/components/search/YearCombobox";
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";

interface DateFilterProps {
  selectedMonth?: string | null;
  onMonthChange?: (value: string) => void;
}

export function DateFilter({ selectedMonth, onMonthChange }: DateFilterProps) {
  // 3. Buat state untuk melacak apakah dropdown sedang terbuka (diklik)
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      
      {/* === KOLOM FILTER BULAN === */}
      {/* 4. Pasang props open dan onOpenChange */}
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className="justify-between h-9 min-w-[160px] bg-white border-gray-200 shadow-sm hover:bg-gray-50 text-gray-500 font-normal"
          >
            <div className="flex items-center gap-2">
               <CalendarDays className="w-4 h-4 opacity-50" />
               <span>Pilih Bulan...</span>
            </div>

            {/* 5. Logika Icon: 
                - Jika isOpen (diklik/terbuka) -> ChevronDown
                - Jika !isOpen (default/tertutup) -> ChevronUp 
            */}
            {isOpen ? (
              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            ) : (
              <ChevronUp className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            )}
            
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="start" className="w-[160px]">
           <DropdownMenuItem disabled className="text-xs text-gray-400 italic justify-center py-2">
              (List bulan kosong)
           </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* === KOLOM FILTER TAHUN === */}
      <div className="h-9 flex items-center">
        <YearCombobox />
      </div>

    </div>
  );
}