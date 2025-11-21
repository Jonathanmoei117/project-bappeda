"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/app/ui/sidebar"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import Topbar from "@/components/topbar/topbar"       // Topbar Pemda
import TopbarOpd from "@/components/topbar/topbar-opd" // [BARU] Topbar OPD

// [DIUBAH] Sesuaikan tipe User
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
  const pathname = usePathname()

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="fixed inset-0 flex">
        <aside className="sticky top-0 h-screen">
          <AppSidebar user={user} />
        </aside>
        
        {/* [PERBAIKAN] Gradasi diubah jadi 'to-b' (ke bawah) */}
        <div className="relative flex flex-col flex-1 bg-gradient-to-b from-white via-sky-100 to-sky-300">
          
          {/* ==== TOPBAR LOGIC ==== */}
          {/* [PERBAIKAN UTAMA] Switch Topbar berdasarkan Role */}
          <header className="sticky top-0 z-40 text-black shadow">
            {user?.role === 'opd' ? (
                <TopbarOpd />  // Jika OPD, pakai Topbar OPD (Filter Bulan & Tahun)
            ) : (
                <Topbar />     // Jika Pemda, pakai Topbar Biasa (Pilih OPD & Tahun)
            )}
          </header>
          
          {/* ==== MAIN CONTENT ==== */}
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