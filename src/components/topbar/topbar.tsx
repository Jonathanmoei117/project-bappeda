"use client";

import { useEffect } from "react";
import { Menu, SquareCheck } from "lucide-react";
import { SidebarTrigger } from "@/app/ui/sidebar";
import { OpdCombobox } from "@/components/search/combobox";
import { YearCombobox } from "@/components/search/YearCombobox";
import { Button } from "@/app/ui/button";
import { useLayananStore } from "@/types/layananStore";
import { AlertNotification } from "@/app/ui/Alert";

export default function Topbar() {
  const {
    selectedOpd,
    selectedDate, // [PERBAIKAN] Ganti selectedYear dengan selectedDate
    toggleTableVisibility,
    isTableVisible,
    setTableVisibility,
  } = useLayananStore();

  useEffect(() => {
    setTableVisibility(false);
  }, [selectedOpd, selectedDate, setTableVisibility]); // [PERBAIKAN] Dependency array

  // [PERBAIKAN] Helper untuk mengambil tahun dari selectedDate (untuk display notifikasi)
  const getDisplayYear = () => {
    if (!selectedDate) return null;
    return new Date(selectedDate).getFullYear();
  };

  const handleAktivasiClick = () => {
    // [PERBAIKAN] Cek selectedDate bukan selectedYear
    if (!selectedOpd || !selectedDate) {
      AlertNotification(
        "Peringatan",
        "Silakan pilih OPD dan Tahun terlebih dahulu sebelum mengaktifkan tabel.",
        "warning",
        2500,
        false
      );
      return;
    }

    // Simpan state yang akan terjadi
    const willBeVisible = !isTableVisible;
    
    // Lakukan toggle
    toggleTableVisibility();

    const displayYear = getDisplayYear();

    if (willBeVisible) {
      AlertNotification(
        "Berhasil!",
        `Tabel standar layanan untuk ${selectedOpd.nama_opd} tahun ${displayYear} berhasil diaktifkan. Data sedang dimuat...`,
        "success",
        2000,
        false
      );
    } else {
      AlertNotification(
        "Tabel Dinonaktifkan",
        "Tampilan standar layanan telah dinonaktifkan.",
        "info",
        2000,
        false
      );
    }
  };

  // Cek apakah tombol aktif untuk styling
  // [PERBAIKAN] Cek selectedDate
  const isActive = !!(selectedOpd && isTableVisible);

  return (
    <div className="flex items-center justify-between w-full bg-white border-b px-6 py-2">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="p-4 rounded-lg hover:bg-gray-200 transition-all hover:scale-110">
          <Menu className="w-5 h-5" />
        </SidebarTrigger>
      </div>
      <div className="flex items-center gap-4">
        <OpdCombobox />
        <YearCombobox />
        <Button
          variant="outline"
          onClick={handleAktivasiClick}
          // [PERBAIKAN] Disabled jika OPD atau Date belum dipilih
          disabled={!selectedOpd || !selectedDate}
          className={`transition-colors duration-200 ${
            isActive
              ? "bg-green-100 border-green-500 text-green-700 hover:bg-green-200 hover:text-green-800"
              : ""
          }`}
        >
          <SquareCheck className={`w-4 h-4 mr-2 ${isActive ? "text-green-700" : ""}`} />
          {isActive ? "Nonaktifkan" : "Aktifkan"}
        </Button>
      </div>
    </div>
  );
}