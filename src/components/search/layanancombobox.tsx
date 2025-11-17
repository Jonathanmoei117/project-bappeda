"use client";

import React, { useState } from "react"; // Hapus useEffect
import { Button } from "@/app/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandInput,
} from "@/app/ui/command";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";

// 1. Tentukan tipe props yang akan diterima
interface JenisLayananComboboxProps {
  items: JenisPelayanan[];
  isLoading?: boolean;
}

// 2. Terima props "items" dan "isLoading"
export default function JenisLayananCombobox({
  items = [], // default ke array kosong
  isLoading = false, // default ke false
}: JenisLayananComboboxProps) {
  const [open, setOpen] = useState(false);

  // 3. Ambil data dari Zustand (ini tetap)
  const { selectedOpd, selectedJenisLayanan, setSelectedJenisLayanan } =
    useLayananStore();

  // 4. SELURUH BLOK useEffect(fetchData) DIHAPUS
  //    karena data sudah didapat dari props "items"

  return (
    <div className="w-full max-w-lg">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            // 5. Gunakan isLoading dari props
            disabled={!selectedOpd || isLoading}
            className="w-full justify-between text-gray-700 truncate"
          >
            {/* 6. Gunakan isLoading dari props */}
            {isLoading
              ? "Memuat..."
              : selectedJenisLayanan
              ? selectedJenisLayanan.nama_standar
              : "Pilih Jenis Layanan..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50 shrink-0" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] max-h-60 overflow-y-auto p-0"
        >
          <Command>
            <CommandInput placeholder="Cari jenis layanan..." />
            <CommandEmpty>
              {!selectedOpd
                ? "Pilih OPD terlebih dahulu"
                : "Jenis layanan tidak ditemukan"}
            </CommandEmpty>
            <CommandGroup>
              {/* 7. Gunakan "items" dari props untuk me-render list */}
              {items.map((item) => (
                <CommandItem
                  key={item.id_jenis_pelayanan}
                  value={item.nama_standar}
                  onSelect={() => {
                    setSelectedJenisLayanan(item);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedJenisLayanan?.id_jenis_pelayanan ===
                        item.id_jenis_pelayanan
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {item.nama_standar}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}