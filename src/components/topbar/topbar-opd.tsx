"use client";

import { Menu } from "lucide-react"; 
import { SidebarTrigger } from "@/app/ui/sidebar";

export default function TopbarOpd() {
  return (
    <div className="flex items-center w-full bg-white border-b px-6 py-3 sticky top-0 z-20">
      <SidebarTrigger className="p-2 rounded-md hover:bg-gray-100 transition-all text-gray-600">
        <Menu className="w-5 h-5" />
      </SidebarTrigger>
    </div>
  );
}