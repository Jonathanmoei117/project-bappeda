"use client";

import { useState } from "react";
import { Menu, SquareCheck } from "lucide-react";
import { SidebarTrigger } from "@/app/ui/sidebar";
import Search from "@/components/search/search";
import { OpdCombobox } from "@/components/search/combobox";
import { Button } from "@/app/ui/button";
import { useLayananStore } from "@/types/layananStore";
import { AlertNotification } from "@/app/ui/Alert"; // Impor SweetAlert Anda

export default function Topbar() {
  const [search, setSearch] = useState("");
  
  // Ambil state dan action dari global store
  const { selectedOpd, toggleTableVisibility } = useLayananStore();

  const handleAktivasiClick = () => {
    // Cek apakah OPD sudah dipilih sebelum mengaktifkan
    if (!selectedOpd) {
      AlertNotification(
        "Peringatan",
        "Silakan pilih OPD terlebih dahulu sebelum mengaktifkan tabel.",
        "warning",
        2500, // Tampilkan selama 2.5 detik
        false
      );
      return; // Hentikan fungsi jika belum ada OPD
    }
    // Jika sudah ada OPD, toggle visibilitas tabel
    toggleTableVisibility();
  };

  return (
    <div className="flex items-center justify-between w-full bg-white border-b px-6 py-2">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="p-2 rounded hover:bg-gray-100">
          <Menu className="w-5 h-5" />
        </SidebarTrigger>
        <Search
          placeholder="Cari sesuatu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-4">
        <OpdCombobox />
        <Button
          variant="outline"
          onClick={handleAktivasiClick} // Gunakan handler yang baru
        >
          <SquareCheck className="w-4 h-4 mr-2" />
          Aktifkan
        </Button>
      </div>
    </div>
  );
}
