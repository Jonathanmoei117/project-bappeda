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
    // 1. Map URL Menu Utama ke Judul
    const routeTitles: Record<string, string> = {
      "/opd/dashboard": "Dashboard",
      "/opd/dashboard/layanan": "Manajemen Layanan",
      "/opd/dashboard/laporan": "Laporan Pelayanan",
      "/opd/dashboard/form-layanan": "",
      "/opd/dashboard/laporan-pelayanan": "Riwayat Pelayanan",
      "/opd/dashboard/pengajuan-internal": "Pengajuan Internal",
      "/opd/dashboard/verifikasi-permohonan": "Verifikasi Pemohon",
    };

    let pageTitle = "SISPP";
    if (pathname.includes("/laporan/detail")) {
      pageTitle = "Detail Standar Pelayanan";
    } else if (pathname.includes("/pengajuan-internal/detail")) {
      pageTitle = "Detail Pengajuan";
    } else if (pathname.includes("/verifikasi-permohonan/detail")) {
      pageTitle = "Detail Permohonan";
    } else if (pathname.includes("/laporan-pelayanan/detail")) {
      pageTitle = "Detail Riwayat";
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