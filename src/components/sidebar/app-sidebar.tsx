"use client"

import * as React from "react"
import {
  ClipboardCheck,
  BarChart3,
  House,
  BookOpenText,
} from "lucide-react"

import { NavMain } from "@/components/sidebar/nav-main"
import { Navdashboard } from "./nav-dashboard"
import { Navdocument } from "./nav-documents"
import { NavUser } from "@/components/sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/app/ui/sidebar"
import { IconInnerShadowTop } from "@tabler/icons-react"

// ✅ Tambahkan import baru untuk Navopd
import { Navopd } from "@/components/sidebar/nav-opd"

type User = {
  nama: string
  jabatan: string
  role: string
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  if (!user) return null

  const navItems = React.useMemo(() => {
    const items = []
    if (user?.role === "pemda") {
      items.push({
        title: "Standar pelayanan Publik",
        href: "#",
        icon: ClipboardCheck,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/dashboard/LayananPembangunan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/dashboard/LayananInformasiPengaduan" },
          { title: "Layanan-Administrasi", href: "/dashboard/LayananAdministrasi" },
        ],
      })
    }
    return items
  }, [user])

  const documentItems = React.useMemo(() => {
    if (user?.role === "pemda" || user?.role === "opd") {
      return [{
        title: "Laporan",
        href: "#",
        icon: BarChart3,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/dashboard/LayananPembangunan/laporan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/dashboard/LayananInformasiPengaduan/laporan" },
          { title: "Layanan-Administrasi", href: "/dashboard/LayananAdministrasi/laporan" },
        ],
      }]
    }
    return []
  }, [user])

  const dashboardNav = [{
    title: "Dashboard",
    href: "/dashboard",
    icon: House,
  }]

  // ✅ Ganti nama array jadi NavopdItems agar tidak bentrok dengan komponen Navopd
   const NavopdItems = [
     {
    title: "Layanan Saya", // Contoh judul baru
    href: "/dashboard/Layanan",
    icon: BookOpenText,
  },
  {
    title: "Pengajuan Pelayanan",
    href: "/dashboard/form",
    icon: BookOpenText,
  },
 ]

  return (
    <Sidebar collapsible="icon" className="peer" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <NavUser user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <Navdashboard items={dashboardNav} />
         {user.role === "opd" && <Navopd items={NavopdItems} />}
        <NavMain items={navItems} />
        {documentItems.length > 0 && <Navdocument items={documentItems} />}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenuButton
          asChild
          className="data-[slot=sidebar-menu-button]:!p-1.5"
        >
          <a href="#">
            <IconInnerShadowTop className="!size-5" />
            <span className="text-base font-semibold">JO.INC</span>
          </a>
        </SidebarMenuButton>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
