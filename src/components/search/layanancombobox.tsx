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

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export function JenisLayananCombobox() {
  const [open, setOpen] = React.useState(false);
  const [jenisLayananList, setJenisLayananList] = React.useState<JenisPelayanan[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Ambil state dan action dari store
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedJenisLayanan,
    refreshTrigger, // ✅ akan trigger refetch saat berubah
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[250px] justify-between text-gray-700"
          disabled={!selectedOpd || loading}
        >
          {loading
            ? "Memuat..."
            : selectedJenisLayanan
            ? selectedJenisLayanan.nama_standar
            : "Pilih Jenis Layanan..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[250px] p-0">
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
                    <CommandItem
                      key={jenisLayanan.id_jenis_pelayanan}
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
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedJenisLayanan?.id_jenis_pelayanan ===
                            jenisLayanan.id_jenis_pelayanan
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                      {jenisLayanan.nama_standar}
                    </CommandItem>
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
