"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/app/ui/sidebar"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import Topbar from "@/components/navbar/topbar"
import { SidebarTrigger } from "@/app/ui/sidebar"



type User = {
  nama: string
  jabatan: string
  role: string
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

  // Daftar halaman yang tidak butuh Topbar (tetap berguna untuk role lain)
  const hideTopbarRoutes = [
    "/dashboard/LayananPembangunan/form",
    "/dashboard/LayananInformasiPengaduan/form",
    "/dashboard/LayananAdministrasi/form",
  ]

  const shouldHideForRoute = hideTopbarRoutes.includes(pathname)
  
  // DIUBAH: Kondisi untuk menampilkan Topbar
  // Topbar hanya akan ditampilkan jika:
  // 1. Rute saat ini BUKAN salah satu dari hideTopbarRoutes
  // 2. DAN Peran user BUKAN 'opd'
  const showTopbar = !shouldHideForRoute && user?.role !== "opd"

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="flex w-full min-h-screen">
        {/* Sidebar */}
        <AppSidebar user={user} />

        {/* Main Content */}
        <main className="flex-1 w-full min-h-screen bg-gray-100 flex flex-col">
          {/* Header */}
          {showTopbar && (
            <header className="flex h-14 items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Topbar />
            </header>
          )}

          {/* Konten Halaman */}
          <div className="flex-1 p-4">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  )
}

