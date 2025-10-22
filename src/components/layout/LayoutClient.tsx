"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/app/ui/sidebar"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import Topbar from "@/components/navbar/topbar"


// [DIUBAH] Sesuaikan tipe User agar cocok dengan yang diharapkan oleh AppSidebar
type User = {
  nama: string
  jabatan: string
  role: "pemda" | "opd" // Ini akan menyelesaikan error TypeScript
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

  // [DIUBAH] Perbaiki rute agar sesuai dengan struktur OPD
  const showTopbar = user?.role !== 'opd'


  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="fixed inset-0 flex">
        <aside className="sticky top-0 h-screen">
          <AppSidebar user={user} />
        </aside>
        <div className="relative flex flex-col flex-1">
          {/* ==== TOPBAR ==== */}
          {showTopbar && (
            <header className="sticky top-0 z-40  text-black shadow">
              <Topbar />
            </header>
          )}
          {/* ==== MAIN CONTENT ==== */}
          <main className="relative flex-1 overflow-y-auto">
            <div className="absolute inset-0 flex flex-col -z-10">
              <div className="sticky top-0 h-1/2 bg-gradient-to-b from-sky-950 via-sky-900 to-sky-800 "/>
              <div className="flex-1 bg-white" />
            </div>
            <div className="relative z-10 p-4 sm:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>

  )
}

