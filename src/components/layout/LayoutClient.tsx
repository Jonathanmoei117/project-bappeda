"use client"

import * as React from "react"
import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/app/ui/sidebar"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import Topbar from "@/components/topbar/topbar"       
import TopbarOpd from "@/components/topbar/topbar-opd" 

type User = {
  nama: string
  jabatan: string
  role: "pemda" | "opd"
  opd: string
}

export default function LayoutClient({
  children,
  defaultOpen,
  user,
}: {
  children: React.ReactNode
  defaultOpen: boolean
  user: User
}) {
  const pathname = usePathname(); // Ambil URL saat ini

  useEffect(() => {
    // 1. Map URL Menu Utama ke Judul (Disamakan dengan app-sidebar.tsx)
    const routeTitles: Record<string, string> = {
      "/opd/dashboard": "Dashboard",
      
      // --- Data Master ---
      "/opd/dashboard/master-data": "Master Data",

      // --- Standar Pelayanan ---
      "/opd/dashboard/layanan": "Pengajuan Standar",
      "/opd/dashboard/laporan": "Laporan Pengajuan",

      // --- Layanan Instansi ---
      "/opd/dashboard/form-pengajuan": "Form Pengajuan",
      "/opd/dashboard/pengajuan-internal": "Daftar Pengajuan",
      "/opd/dashboard/riwayat-validasi": "Riwayat Validasi",

      // --- Layanan Masyarakat ---
      "/opd/dashboard/verifikasi-permohonan": "Verifikasi Permohonan",
      "/opd/dashboard/laporan-pelayanan": "Laporan Pelayanan",
    };

    let pageTitle = "SISPP";

    // 2. Logic Judul Halaman Detail (Semua Detail jadi "Detail | SISPP")
    if (pathname.includes("/detail")) {
      pageTitle = "Detail";
    } else {
      // Jika bukan halaman detail, ambil dari mapping menu utama
      pageTitle = routeTitles[pathname] || "SISPP";
    }

    // 3. Eksekusi perubahan judul tab
    document.title = `${pageTitle} | SISPP`;

  }, [pathname]);

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={user} />

      {/* SidebarInset Mengatur agar konten tidak tertutup sidebar di HP */}
      <SidebarInset className="relative flex flex-col flex-1 bg-gradient-to-b from-white via-sky-100 to-sky-300 overflow-hidden w-full">
        
        <header className="sticky top-0 z-40 text-black shadow bg-white/50 backdrop-blur-md flex items-center w-full">
          {/* Tombol Burger Menu (Hanya di Mobile) */}
          <div className="flex items-center md:hidden px-4">
             <SidebarTrigger />
          </div>
          
          {/* Wrapper Topbar: Gunakan min-w-0 agar flex item bisa mengecil */}
          <div className="flex-1 min-w-0 overflow-x-auto md:overflow-visible no-scrollbar">
             {user?.role === 'opd' ? <TopbarOpd /> : <Topbar />}
          </div>
        </header>
        <main className="relative flex-1 overflow-y-auto bg-transparent">
          <div className="fixed inset-0 -z-10 min-h-screen w-full [background:radial-gradient(125%_125%_at_50%_10%,#eaebed_40%,#006989_100%)]"/>
          <div className="relative z-10 p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}