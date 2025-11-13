"use client";

import React, { useState, useEffect } from "react";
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

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function JenisLayananCombobox() {
  const [open, setOpen] = useState(false);
  const [jenisLayananList, setJenisLayananList] = useState<JenisPelayanan[]>([]);
  const [loading, setLoading] = useState(false);

  // Ambil data dari Zustand store
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedJenisLayanan,
    refreshTrigger,
  } = useLayananStore();

  // Fetch daftar jenis layanan berdasarkan OPD
  useEffect(() => {
    if (!selectedOpd) {
      setJenisLayananList([]);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`,
          { credentials: "include" }
        );
        if (!response.ok) throw new Error("Gagal mengambil data jenis layanan");

        const result = await response.json();
        setJenisLayananList(result.data || result || []);
      } catch (err) {
        console.error("Error fetching jenis layanan:", err);
        setJenisLayananList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedOpd, refreshTrigger]);

  return (
    <div className="w-full max-w-lg">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={!selectedOpd || loading}
            className="w-full justify-between text-gray-700 truncate"
          >
            {loading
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
              {jenisLayananList.map((item) => (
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
