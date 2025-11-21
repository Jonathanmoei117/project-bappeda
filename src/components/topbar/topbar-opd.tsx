"use client";

import { useEffect } from "react";
import { Menu, SquareCheck } from "lucide-react";
import { SidebarTrigger } from "@/app/ui/sidebar";
import { Button } from "@/app/ui/button";
import { useLayananStore } from "@/types/layananStore";
import { AlertNotification } from "@/app/ui/Alert";
import { DateFilter } from "@/components/search/DateFilter";

export default function TopbarOpd() {
  const {
    selectedYear,
    selectedMonth, // [BARU] Ambil dari store
    setSelectedMonth, // [BARU] Ambil action dari store
    isTableVisible,
    toggleTableVisibility,
    setTableVisibility,
  } = useLayananStore();

  // Reset tabel jika tahun/bulan berubah
  useEffect(() => {
    if (isTableVisible) {
      setTableVisibility(false);
    }
  }, [selectedYear, selectedMonth]);

  const handleAktivasiClick = () => {
    if (!selectedYear || !selectedMonth) {
      AlertNotification("Peringatan", "Pilih Bulan dan Tahun terlebih dahulu.", "warning");
      return;
    }

    const willBeVisible = !isTableVisible;
    toggleTableVisibility();

    if (willBeVisible) {
      AlertNotification(
        "Berhasil!",
        `Data periode ${selectedMonth}/${selectedYear} diaktifkan.`,
        "success",
        2000,
        false
      );
    } else {
      AlertNotification("Dinonaktifkan", "Tampilan data disembunyikan.", "info", 2000, false);
    }
  };

  return (
    <div className="flex items-center justify-between w-full bg-white border-b px-6 py-3 sticky top-0 z-20">
      
      {/* KIRI: Sidebar Trigger */}
      <div className="flex items-center gap-3">
        <SidebarTrigger className="p-2 rounded-md hover:bg-gray-100 transition-all text-gray-600">
          <Menu className="w-5 h-5" />
        </SidebarTrigger>
        <span className="font-semibold text-gray-800 hidden md:block tracking-tight">
            Dashboard OPD
        </span>
      </div>

      {/* KANAN: Filter & Action */}
      <div className="flex items-center gap-3">
        
        {/* 1. Komponen Filter Bulan & Tahun (Sekarang nyambung ke Store) */}
        <DateFilter 
            selectedMonth={selectedMonth || "1"} 
            onMonthChange={setSelectedMonth} 
        />

        {/* 2. Tombol Aktifkan */}
        <Button
          variant={isTableVisible ? "secondary" : "default"}
          size="sm"
          onClick={handleAktivasiClick}
          disabled={!selectedYear}
          className={`transition-all duration-200 shadow-sm font-medium border ${
             isTableVisible
              ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
              : "bg-gray-900 border-gray-900 text-white hover:bg-gray-800"
          }`}
        >
          <SquareCheck className="w-4 h-4 mr-2" />
          {isTableVisible ? "Nonaktifkan" : "Tampilkan Data"}
        </Button>
      </div>
    </div>
  );
}