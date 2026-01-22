"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/app/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/app/ui/tooltip";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface JenisLayananComboboxProps {
  isDisabled?: boolean;
}

export function JenisLayananCombobox({ isDisabled }: JenisLayananComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [jenisLayananList, setJenisLayananList] = React.useState<JenisPelayanan[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Ambil state dan action dari store
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedJenisLayanan,
    refreshTrigger,
  } = useLayananStore();

  const fetchJenisLayanan = React.useCallback(async () => {
    if (!selectedOpd) {
      setJenisLayananList([]);
      return;
    }

    try {
      setLoading(true);
      console.log("Fetching jenis layanan untuk OPD:", selectedOpd.id_opd);

      const response = await fetch(
        `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}/publik`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(`Gagal mengambil data jenis layanan (${response.status})`);
      }

      const result = await response.json();
      console.log("Data diterima:", result);

      // Ambil data dari response
      const rawData = result.data || result || [];

      // FILTER: hanya tampilkan yang status_validasi = "Disetujui"
      const approvedData = rawData.filter(
        (item: JenisPelayanan) => item.status_validasi === "Disetujui"
      );

      console.log("Data setelah filter:", approvedData);
      setJenisLayananList(approvedData);
    } catch (error) {
      console.error("Error fetching jenis layanan:", error);
      setJenisLayananList([]);
    } finally {
      setLoading(false);
    }
  }, [selectedOpd]);

  // Refetch setiap kali OPD berubah atau refreshTrigger naik
  React.useEffect(() => {
    fetchJenisLayanan();
  }, [fetchJenisLayanan, refreshTrigger]);

  // Fungsi untuk memotong teks jika terlalu panjang
  const truncateText = (text: string, maxLength: number = 35) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between text-gray-700 bg-gray-50 border-gray-300"
          disabled={isDisabled || loading}
        >
          <span className="truncate block text-left flex-1">
            {loading
              ? "Memuat..."
              : selectedJenisLayanan
                ? truncateText(selectedJenisLayanan.nama_standar, 30)
                : "Pilih Jenis Layanan..."}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[350px] p-0"> {/* Diperlebar menjadi 350px */}
        <Command>
          <CommandInput
            placeholder="Cari Jenis Layanan..."
            disabled={!selectedOpd || loading}
          />
          <CommandList>
            {loading ? (
              <div className="p-3 text-sm text-gray-500">Memuat data layanan...</div>
            ) : (
              <>
                <CommandEmpty>
                  {!selectedOpd
                    ? "Pilih OPD terlebih dahulu"
                    : "Jenis Layanan tidak ditemukan."}
                </CommandEmpty>
                <CommandGroup>
                  {jenisLayananList.map((jenisLayanan) => (
                    <TooltipProvider key={jenisLayanan.id_jenis_pelayanan}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <CommandItem
                            value={jenisLayanan.nama_standar}
                            onSelect={() => {
                              setSelectedJenisLayanan(
                                jenisLayanan.id_jenis_pelayanan ===
                                  selectedJenisLayanan?.id_jenis_pelayanan
                                  ? null
                                  : jenisLayanan
                              );
                              setOpen(false);
                            }}
                            className="flex items-start py-2" // Tambah padding vertikal
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4 flex-shrink-0 mt-0.5", // Margin top untuk alignment
                                selectedJenisLayanan?.id_jenis_pelayanan ===
                                  jenisLayanan.id_jenis_pelayanan
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            <span className="text-sm leading-tight line-clamp-2 break-words flex-1 text-left">
                              {jenisLayanan.nama_standar}
                            </span>
                          </CommandItem>
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          align="center"
                          className="max-w-xs bg-gray-900 text-white"
                        >
                          <p className="text-sm">{jenisLayanan.nama_standar}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}