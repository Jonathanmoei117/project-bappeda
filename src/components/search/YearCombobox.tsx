"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/app/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { useLayananStore } from "@/types/layananStore";

export function YearCombobox() {
  const [open, setOpen] = React.useState(false);
  
  // Ambil state selectedDate (yang bertipe DateRange)
  const { selectedDate, setSelectedDate } = useLayananStore();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // [PERBAIKAN] Ambil tahun dari properti 'from' milik DateRange
  const selectedYear = selectedDate?.from ? selectedDate.from.getFullYear() : undefined;

  const handleSelect = (yearValue: number) => {
    if (selectedYear === yearValue) {
      // Jika tahun yang sama diklik, reset menjadi undefined
      setSelectedDate(undefined);
    } else {
      // [PERBAIKAN] Karena store meminta DateRange, kita buat rentang dari 1 Jan - 31 Des tahun tersebut
      const startOfYear = new Date(yearValue, 0, 1); // 1 Januari
      const endOfYear = new Date(yearValue, 11, 31); // 31 Desember
      
      setSelectedDate({ 
        from: startOfYear, 
        to: endOfYear 
      });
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