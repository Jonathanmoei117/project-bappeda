"use client"

import * as React from "react"
import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/app/ui/sidebar"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import Topbar from "@/components/topbar/topbar" 
import TopbarOpd from "@/components/topbar/topbar-opd" 
import { UserRole } from "@/types/layanan"

type User = {
  nama: string
  jabatan: string
  role: UserRole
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
  const pathname = usePathname();

  // 1. [REVISI] Judul Tab Statis (Demi Keamanan/Privasi)
  // Tidak lagi menampilkan nama menu spesifik, hanya "SISPP"
  useEffect(() => {
    document.title = "SISPP";
  }, [pathname]);

  // 2. Logika Pemilihan Topbar Berdasarkan Role
  const renderTopbar = () => {
    const role = user?.role;
    // Mendukung role OPD dan Superadmin OPD
    const isOpdGroup = ['superadminopd', 'opd'].includes(role);
    return isOpdGroup ? <TopbarOpd /> : <Topbar />;
  };

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={user} />

      <SidebarInset className="relative flex flex-col flex-1 bg-gradient-to-b from-white via-sky-100 to-sky-300 overflow-hidden w-full">
        
        <header className="sticky top-0 z-40 text-black shadow bg-white/50 backdrop-blur-md flex items-center w-full h-16">
          {/* Tombol Sidebar untuk Mobile */}
          <div className="flex items-center md:hidden px-4">
             <SidebarTrigger />
          </div>
          
          {/* Kontainer Topbar Dinamis */}
          <div className="flex-1 min-w-0">
             {renderTopbar()}
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto bg-transparent">
          {/* Efek Background Radial */}
          <div className="fixed inset-0 -z-10 min-h-screen w-full [background:radial-gradient(125%_125%_at_50%_10%,#eaebed_40%,#006989_100%)]"/>
          
          <div className="relative z-10 p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}