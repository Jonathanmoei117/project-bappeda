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
    selectedYear,
    toggleTableVisibility,
    isTableVisible,
    setTableVisibility,
  } = useLayananStore();

  // 🧩 Reset table visibility setiap kali OPD atau Tahun berubah
  useEffect(() => {
    if (isTableVisible) {
      setTableVisibility(false);
    }
    // [FIX] Dependency sudah lengkap agar tidak warning
  }, [selectedOpd, selectedYear, isTableVisible, setTableVisibility]); 

  const handleAktivasiClick = () => {
    if (!selectedOpd || !selectedYear) {
      AlertNotification(
        "Peringatan",
        "Silakan pilih OPD dan Tahun terlebih dahulu sebelum mengaktifkan tabel.",
        "warning",
        2500,
        false
      );
      return;
    }

    const willBeVisible = !isTableVisible;
    toggleTableVisibility();

    if (willBeVisible) {
      AlertNotification(
        "Berhasil!",
        `Tabel standar layanan untuk ${selectedOpd.nama_opd} tahun ${selectedYear} berhasil diaktifkan. Data sedang dimuat...`,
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
          disabled={!selectedOpd || !selectedYear}
          className={
            selectedOpd && isTableVisible
              ? "bg-green-100 border-green-500 text-green-700 hover:bg-green-200"
              : ""
          }
        >
          <SquareCheck className="w-4 h-4 mr-2" />
          {selectedOpd && isTableVisible ? "Nonaktifkan" : "Aktifkan"}
        </Button>
      </div>
    </div>
  );
}