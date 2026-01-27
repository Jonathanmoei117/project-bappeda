"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/app/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { OPD } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export function OpdCombobox() {
  const [open, setOpen] = React.useState(false);
  const [opdList, setOpdList] = React.useState<OPD[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Ambil state dan action dari store
  const { selectedOpd, setSelectedOpd, refreshTrigger } = useLayananStore();

  const fetchOPD = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${apiUrl}/opd`, { credentials: 'include' });
      if (!response.ok) throw new Error("Gagal mengambil data OPD dari server");

      const result = await response.json();

      // Kalau backend mengembalikan { data: [...] } → ambil result.data
      const data = Array.isArray(result) ? result : result.data || [];

      setOpdList(data);
    } catch (error) {
      console.error("Error fetching OPD:", error);
      setOpdList([]); 
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchOPD();
  }, [fetchOPD, refreshTrigger]);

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
          // [UPDATED] Penyesuaian Style: Tambah bg-gray-50 dan border-gray-300
          className="w-[250px] justify-between text-gray-700 bg-gray-50 border-gray-300 overflow-hidden"
        >
          {selectedOpd ? (
            <span title={selectedOpd.nama_opd}>
              {truncateText(selectedOpd.nama_opd, 25)}
            </span>
          ) : (
            "Pilih OPD..."
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0">
        <Command>
          <CommandInput placeholder="Cari OPD..." />
          <CommandList>
            {loading ? (
              <div className="p-3 text-sm text-gray-500">Memuat data OPD...</div>
            ) : (
              <>
                <CommandEmpty>OPD tidak ditemukan.</CommandEmpty>
                <CommandGroup>
                  {opdList.map((opd) => (
                    <CommandItem
                      key={opd.id_opd}
                      value={opd.nama_opd}
                      onSelect={() => {
                        setSelectedOpd(opd.id_opd === selectedOpd?.id_opd ? null : opd);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedOpd?.id_opd === opd.id_opd ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {opd.nama_opd}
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