// app/ui/topbar.tsx (atau di mana pun file Anda berada)
"use client";
import { useState } from "react";
import { Menu, LayoutGrid } from "lucide-react"; // Impor ikon baru
import { SidebarTrigger } from "@/app/ui/sidebar";
import Search from "@/components/search/search";
import { OpdCombobox } from "@/components/search/combobox"; // <-- 1. Impor Combobox
import { Button } from "@/app/ui/button"; // <-- 2. Impor Button
import { useLayananStore } from "@/types/layananStore"; // <-- 3. Impor Store

export default function Topbar() {
  const [search, setSearch] = useState("");
  // Ambil fungsi 'toggle' dari global store
  const toggleTableVisibility = useLayananStore((state) => state.toggleTableVisibility);

  return (
    <div className="flex items-center justify-between w-full bg-white border-b px-6 py-2">
      <div className="flex items-center gap-3">
        {/* Tombol buka/tutup sidebar */}
        <SidebarTrigger className="p-2 rounded hover:bg-gray-100">
          <Menu className="w-5 h-5" />
        </SidebarTrigger>

        {/* Search */}
        <Search
          placeholder="Cari sesuatu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Bagian Kanan Topbar */}
      <div className="flex items-center gap-4">
        {/* ✅ Combobox OPD baru Anda */}
        <OpdCombobox />

        {/* ✅ Tombol Aktivasi baru Anda */}
        <Button
          variant="outline"
          onClick={toggleTableVisibility} // <-- 4. Panggil fungsi global
        >
          <LayoutGrid className="w-4 h-4 mr-2" />
          Aktikan
        </Button>
        {/* Anda mungkin juga memiliki UserAvatar/Profil di sini */}
      </div>
    </div>
  );
}