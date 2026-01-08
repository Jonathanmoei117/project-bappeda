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
  
  const { selectedDate, setSelectedDate } = useLayananStore();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

// [FIX BUILD] Casting selectedDate ke tipe Range { from, to }
   const rangeDate = selectedDate as unknown as { from?: Date; to?: Date } | undefined;

   // Ambil tanggal dari 'from' (awal range)
   const dateObject = rangeDate?.from ? new Date(rangeDate.from) : undefined;

   // Ambil tahun dari object Date yang sudah aman
   const selectedYear = dateObject ? dateObject.getFullYear() : undefined;

  const handleSelect = (yearValue: number) => {
    if (selectedYear === yearValue) {
      // Jika tahun yang sama diklik, reset
      setSelectedDate(undefined);
    } else {
      // Gunakan dateObject yang sudah dikonversi, atau buat Date baru jika kosong
      const newDate = dateObject ? new Date(dateObject) : new Date();
      newDate.setFullYear(yearValue);
      setSelectedDate(newDate);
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