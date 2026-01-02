"use client"

import * as React from "react"
import { SidebarProvider } from "@/app/ui/sidebar"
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
  
  // Logic switch Topbar sudah ada di JSX bawah, jadi tidak butuh variabel tambahan.

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="fixed inset-0 flex">
        <aside className="sticky top-0 h-screen">
          <AppSidebar user={user} />
        </aside>
        <div className="relative flex flex-col flex-1 bg-gradient-to-b from-white via-sky-100 to-sky-300">
          <header className="sticky top-0 z-40 text-black shadow">
            {/* Logic Penentuan Topbar */}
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