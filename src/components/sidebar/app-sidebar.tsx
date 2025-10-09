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
  role: "pemda" | "opd" // Lebih spesifik untuk auto-complete
  opd: string
}


export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
 if (!user || !user.role) {
    return null
  }


  const dashboardHref = user.role === 'pemda' ? '/pemda/dashboard' : '/opd/dashboard';

  const dashboardNav = [{
    title: "Dashboard",
    href: dashboardHref, // Gunakan variabel dinamis
    icon: House,
  }]


  const navItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [{
        title: "Standar Pelayanan Publik",
        href: "#",
        icon: ClipboardCheck,
        isActive: true,
        items: [
          // Tambahkan prefix /pemda di semua link
          { title: "Layanan-Pembangunan", href: "/pemda/dashboard/LayananPembangunan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/pemda/dashboard/LayananInformasiPengaduan" },
          { title: "Layanan-Administrasi", href: "/pemda/dashboard/LayananAdministrasi" },
        ],
      }]
    }
    return [] // Return array kosong jika bukan pemda
  }, [user])

    const documentItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [{
        title: "Laporan",
        href: "#",
        icon: BarChart3,
        isActive: true,
        items: [
          // Tambahkan prefix /pemda di semua link
          { title: "Layanan-Pembangunan", href: "/pemda/dashboard/LayananPembangunan/laporan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/pemda/dashboard/LayananInformasiPengaduan/laporan" },
          { title: "Layanan-Administrasi", href: "/pemda/dashboard/LayananAdministrasi/laporan" },
        ],
      }]
    }
    return [] // Return array kosong jika bukan pemda
  }, [user])

  const opdNavItems = [
    {
      title: "Layanan Saya",
      href: "/opd/dashboard/Layanan",
      icon: BookOpenText,
    },
    {
      title: "Pengajuan Pelayanan",
      href: "/opd/dashboard/form",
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
         {user.role === "pemda" && <NavMain items={navItems} />}
        {user.role === "pemda" && <Navdocument items={documentItems} />}
        {user.role === "opd" && <Navopd items={opdNavItems} />}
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
