"use client";

import { Menu, SquareCheck } from "lucide-react"; 
import { SidebarTrigger } from "@/app/ui/sidebar";
import { Button } from "@/app/ui/button";
import { useLayananStore } from "@/types/layananStore";
import { AlertNotification } from "@/app/ui/Alert";
import { DateFilter } from "@/components/search/DateFilter"; // Pastikan path import benar
import { format } from "date-fns";
import { id } from "date-fns/locale";

// Import tipe DateRange secara resmi dari react-day-picker
import { DateRange } from "react-day-picker"; 

export default function TopbarOpd() {
  const {
    selectedDate,       // Tipe data ini harus DateRange | undefined di store
    setSelectedDate,    
    isTableVisible,
    toggleTableVisibility,
  } = useLayananStore();

  // [PERBAIKAN] Gunakan casting yang aman ke DateRange, jangan 'any' atau 'unknown'
  const currentDateRange = selectedDate as DateRange | undefined;
  const isDisabled = !currentDateRange?.from;

  const handleAktivasiClick = () => {
    if (isDisabled) {
      AlertNotification("Peringatan", "Pilih Rentang Tanggal terlebih dahulu.", "warning");
      return;
    }

    const willBeVisible = !isTableVisible;
    toggleTableVisibility();

    if (willBeVisible && currentDateRange?.from) {
      // Format tanggal untuk notifikasi
      const fromStr = format(currentDateRange.from, "dd MMMM yyyy", { locale: id });
      const toStr = currentDateRange.to 
        ? format(currentDateRange.to, "dd MMMM yyyy", { locale: id }) 
        : ""; 

      const periodeLabel = toStr ? `${fromStr} - ${toStr}` : fromStr;
      
      AlertNotification(
        "Berhasil!",
        `Data periode ${periodeLabel} diaktifkan.`,
        "success",
        2000,
        false
      );
    } else {
      AlertNotification("Dinonaktifkan", "Tampilan data OPD dinonaktifkan.", "info", 2000, false);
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
        
        {/* [PERBAIKAN UTAMA] Hapus @ts-ignore dan berikan tipe yang eksplisit */}
        <DateFilter 
            date={selectedDate as DateRange | undefined} 
            setDate={setSelectedDate as (date: DateRange | undefined) => void} 
        />

        {/* Tombol Aktifkan */}
        <Button
          variant="outline" 
          size="sm"
          onClick={handleAktivasiClick}
          disabled={isDisabled}
          className={`transition-all duration-200 shadow-sm font-medium border ${
             isTableVisible
              ? "bg-green-100 border-green-500 text-green-700 hover:bg-green-200"
              : ""
          } disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-auto`}
        >
          <SquareCheck className={`w-4 h-4 mr-2 ${isTableVisible ? "text-green-700" : "text-gray-500"}`} />
          {isTableVisible ? "Nonaktifkan" : "Aktifkan"}
        </Button>
      </div>
    </div>
  );
}