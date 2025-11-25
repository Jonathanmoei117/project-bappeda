"use client";

import { Menu, SquareCheck } from "lucide-react"; 
import { SidebarTrigger } from "@/app/ui/sidebar";
import { Button } from "@/app/ui/button";
import { useLayananStore } from "@/types/layananStore";
import { AlertNotification } from "@/app/ui/Alert";
import { DateFilter } from "@/components/search/DateFilter";

export default function TopbarOpd() {
  const {
    selectedYear,
    selectedMonth,
    setSelectedMonth,
    isTableVisible,
    toggleTableVisibility,
  } = useLayananStore();

  // Logic Disable: Tombol mati jika Tahun ATAU Bulan kosong
  const isDisabled = !selectedYear || !selectedMonth;

  const handleAktivasiClick = () => {
    if (isDisabled) {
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
        
        {/* 1. Komponen Filter Bulan & Tahun */}
        <DateFilter 
            selectedMonth={selectedMonth} 
            onMonthChange={setSelectedMonth} 
        />

        {/* 2. Tombol Aktifkan */}
        <Button
          variant="outline" 
          size="sm"
          onClick={handleAktivasiClick}
          disabled={isDisabled}
          className={`transition-all duration-200 shadow-sm font-medium border ${
             isTableVisible
              ? "bg-green-100 border-green-500 text-green-700 hover:bg-green-200" // Hijau saat Aktif
              : ""
          }`}
        >
          {/* Icon berubah warna mengikuti status */}
          <SquareCheck className={`w-4 h-4 mr-2 ${isTableVisible ? "text-green-700" : "text-gray-500"}`} />
          
          {/* Teks berubah */}
          {isTableVisible ? "Nonaktifkan" : "Aktifkan"}
        </Button>
      </div>
    </div>
  );
}