"use client"

import * as React from "react"
import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/app/ui/sidebar"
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
      "/opd/dashboard/laporan": "Laporan Pelayanan",
      "/opd/dashboard/laporan-pelayanan": "Riwayat Pelayanan",
      "/opd/dashboard/pengajuan-internal": "Pengajuan Internal",
      "/opd/dashboard/verifikasi-permohonan": "Verifikasi Pemohon",
      "/opd/dashboard/layanan": "Manajemen Layanan",
    };

    // 2. Logika Penentuan Judul Dinamis
    let pageTitle = "SISPP";

    // Cek apakah sedang di halaman detail berdasarkan folder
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
      <div className="fixed inset-0 flex">
        <aside className="sticky top-0 h-screen">
          <AppSidebar user={user} />
        </aside>
        <div className="relative flex flex-col flex-1 bg-gradient-to-b from-white via-sky-100 to-sky-300">
          <header className="sticky top-0 z-40 text-black shadow">
            {user?.role === 'opd' ? <TopbarOpd /> : <Topbar />}
          </header>
          <main className="relative flex-1 overflow-y-auto bg-transparent">
            <div className="fixed inset-0 -z-10 min-h-screen w-full [background:radial-gradient(125%_125%_at_50%_10%,#eaebed_40%,#006989_100%)]"/>
            <div className="relative z-10 p-4 sm:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}