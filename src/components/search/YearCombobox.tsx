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
  
  // Mengambil state year langsung (sesuai punya teman)
  // Pastikan di layananStore.ts sudah ada 'selectedYear' dan 'setSelectedYear'
  const { selectedYear, setSelectedYear } = useLayananStore();

  const currentYear = new Date().getFullYear();
  // Generate array 5 tahun ke belakang
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // Handler sederhana: Langsung set angka tahun
  const handleSelect = (yearValue: number) => {
    if (selectedYear === yearValue) {
      // Jika tahun yang sama diklik, reset (jadi null)
      setSelectedYear(null);
    } else {
      // Set tahun baru
      setSelectedYear(yearValue);
    }
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          role="combobox" 
          aria-expanded={open} 
          className={cn(
            "w-[150px] justify-between bg-gray-50 border-gray-300",
            // Styling teks: Abu-abu jika belum pilih, Hitam jika sudah pilih
            !selectedYear ? "text-gray-500 font-bold" : "text-gray-900 bg-gray-50"
          )}
        >
          {/* Tampilkan Tahun langsung */}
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
                  <Check 
                    className={cn(
                      "mr-2 h-4 w-4", 
                      selectedYear === year ? "opacity-100" : "opacity-0"
                    )} 
                  />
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