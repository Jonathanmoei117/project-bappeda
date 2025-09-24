"use client"

import * as React from "react"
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
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      {/* Flex container agar sidebar + main sejajar */}
      <div className="flex w-full min-h-screen">
        {/* Sidebar */}
        <AppSidebar />

        {/* Main content */}
        <main className="flex-1 w-full min-h-screen bg-gray-50 flex flex-col">
          {/* Header */}
          <header className="flex h-14 items-center gap-2 px-4 ">
            <SidebarTrigger className="-ml-1" />
            <Topbar />
          </header>

          {/* Konten halaman */}
          <div className="flex-1 p-4">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  )
}
