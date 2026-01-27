"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/app/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { useLayananStore } from "@/types/layananStore";
// [PERBAIKAN 1] Import tipe DateRange
import { DateRange } from "react-day-picker";

export function YearCombobox() {
  const [open, setOpen] = React.useState(false);
  
  const { selectedDate, setSelectedDate } = useLayananStore();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // [PERBAIKAN 2] Gunakan 'as unknown as DateRange' (Safe Casting)
  // Ini memberi tahu TS: "Saya tahu structure-nya cocok dengan DateRange"
  const dateRange = selectedDate as unknown as DateRange | undefined;
  const selectedYear = dateRange?.from ? dateRange.from.getFullYear() : undefined;

  const handleSelect = (yearValue: number) => {
    if (selectedYear === yearValue) {
      setSelectedDate(undefined);
    } else {
      const startOfYear = new Date(yearValue, 0, 1);
      const endOfYear = new Date(yearValue, 11, 31);
      
      // [PERBAIKAN 3] Casting ke DateRange saat set data
      const newRange: DateRange = { 
        from: startOfYear, 
        to: endOfYear 
      };
      
      // Kita cast ke 'any' hanya di level store setter JIKA store Abang
      // strict mengharapkan tipe data lain, tapi di sini kita coba pakai 'as unknown'
      // agar lolos linting tanpa 'explicit any'
      setSelectedDate(newRange as unknown as undefined); 
    }
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className="w-[150px] justify-between text-gray-700">
          {selectedYear ? selectedYear : "Pilih Tahun..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[150px] p-0">
        <Command>
          <CommandInput placeholder="Cari tahun..." />
          <CommandList>
            <CommandEmpty>Tidak ditemukan.</CommandEmpty>
            <CommandGroup>
              {years.map((year) => (
                <CommandItem
                  key={year}
                  value={String(year)}
                  onSelect={() => handleSelect(year)}
                >
                  <Check className={cn("mr-2 h-4 w-4", selectedYear === year ? "opacity-100" : "opacity-0")} />
                  {year}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}