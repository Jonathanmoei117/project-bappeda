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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/ui/popover";
import { OPD } from "@/types/layanan";

// ✅ 1. Definisikan apiUrl Anda di sini (atau impor dari file konfigurasi)
const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export function OpdCombobox() {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [opdList, setOpdList] = React.useState<OPD[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Ambil data OPD dari backend saat komponen dimuat
  React.useEffect(() => {
    async function fetchOPD() {
      try {
        setLoading(true);

        // ✅ 2. Gabungkan apiUrl dengan endpoint spesifik
        const response = await fetch(`${apiUrl}/opd`, {
          // ✅ 3. 'credentials: include' tetap sangat penting dan akan bekerja
          credentials: 'include', 
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            console.error("Akses ditolak. Sesi mungkin berakhir.");
            throw new Error("Akses ditolak. Anda tidak memiliki izin.");
          }
          throw new Error("Gagal mengambil data OPD dari server");
        }
        
        const data: OPD[] = await response.json();
        setOpdList(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchOPD();
  }, []);
  
  const selectedOpd = opdList.find(
    (opd) => opd.nama_opd.toLowerCase() === value.toLowerCase()
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[250px] justify-between text-gray-700"
        >
          {value
            ? selectedOpd?.nama_opd
            : "Pilih OPD..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0">
        <Command>
          <CommandInput placeholder="Cari OPD..." />
          <CommandList>
            {loading && <div className="p-2 text-sm">Memuat...</div>}
            <CommandEmpty>OPD tidak ditemukan.</CommandEmpty>
            <CommandGroup>
              {opdList.map((opd) => (
                <CommandItem
                  key={opd.id_opd}
                  value={opd.nama_opd}
                  onSelect={(currentValue) => {
                    setValue(currentValue === value ? "" : currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.toLowerCase() === opd.nama_opd.toLowerCase()
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {opd.nama_opd}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}