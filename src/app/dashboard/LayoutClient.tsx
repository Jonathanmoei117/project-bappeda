"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/app/ui/sidebar"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import Topbar from "@/components/navbar/topbar"
import { SidebarTrigger } from "@/app/ui/sidebar"

export default function LayoutClient({
  children,
  defaultOpen,
}: {
  children: React.ReactNode
  defaultOpen: boolean
}) {
  const pathname = usePathname()

  // daftar halaman yang tidak butuh Topbar
  const hideTopbarRoutes = [
    "/dashboard/LayananPembangunan/form",
    "/dashboard/LayananInformasiPengaduan/form",
    "/dashboard/LayananAdministrasi/form",
  ]

  // cek apakah current path ada di daftar
  const hideTopbar = hideTopbarRoutes.includes(pathname)

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="flex w-full min-h-screen">
        {/* Sidebar */}
        <AppSidebar />

        {/* Main Content */}
        <main className="flex-1 w-full min-h-screen bg-white flex flex-col">
          {/* Header */}
          {!hideTopbar && (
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
