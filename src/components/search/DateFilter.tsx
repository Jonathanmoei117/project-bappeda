"use client";

import React, { useState } from "react";
import { CalendarDays, ChevronDown, ChevronUp } from "lucide-react";
import { YearCombobox } from "@/components/search/YearCombobox";
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";

// [FIX] Hapus props karena komponen ini sekarang stateless/dummy
export function DateFilter() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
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

      <div className="h-9 flex items-center">
        <YearCombobox />
      </div>
    </div>
  );
}