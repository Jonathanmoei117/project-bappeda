"use client";

import { Menu, SquareCheck } from "lucide-react";
import { SidebarTrigger } from "@/app/ui/sidebar";
import { OpdCombobox } from "@/components/search/combobox";
import { YearCombobox } from "@/components/search/YearCombobox";
import { Button } from "@/app/ui/button";
import { useLayananStore } from "@/types/layananStore";
import { AlertNotification } from "@/app/ui/Alert";
import { useEffect, useRef } from "react";

export default function Topbar() {
  const selectedOpd = useLayananStore((state) => state.selectedOpd);
  const selectedYear = useLayananStore((state) => state.selectedYear);
  const isTableVisible = useLayananStore((state) => state.isTableVisible);
  const toggleTableVisibility = useLayananStore(
    (state) => state.toggleTableVisibility
  );
  const setTableVisibility = useLayananStore(
    (state) => state.setTableVisibility
  );

  // 🧠 Simpan nilai sebelumnya supaya tahu kapan user benar-benar mengganti OPD/Year
  const prevOpd = useRef(selectedOpd);
  const prevYear = useRef(selectedYear);

  useEffect(() => {
  if (
    (prevOpd.current &&
      prevOpd.current?.id_opd !== selectedOpd?.id_opd) ||
    (prevYear.current && prevYear.current !== selectedYear)
  ) {
    setTableVisibility(false);
  }

  prevOpd.current = selectedOpd;
  prevYear.current = selectedYear;
}, [selectedOpd, selectedYear, setTableVisibility]);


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

    toggleTableVisibility();

    if (!isTableVisible) {
      AlertNotification(
        "Berhasil!",
        `Tabel standar layanan untuk ${selectedOpd.nama_opd} tahun ${selectedYear} berhasil diaktifkan.`,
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

  const isActive = isTableVisible;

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
          className={`transition-colors duration-200 ${
            isActive
              ? "bg-green-100 border-green-500 text-green-700 hover:bg-green-200 hover:text-green-800"
              : ""
          }`}
        >
          <SquareCheck
            className={`w-4 h-4 mr-2 ${isActive ? "text-green-700" : ""}`}
          />
          {isActive ? "Nonaktifkan" : "Aktifkan"}
        </Button>
      </div>
    </div>
  );
}
