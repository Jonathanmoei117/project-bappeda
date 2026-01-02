"use client"

import * as React from "react"
import {
  IconDashboard,
  IconDatabase,
  IconBuildingCommunity,
  IconClipboardCheck,
  IconClipboardList,
  IconChartBar,
  IconLayout2,
  IconUserPlus,
  IconSettings,
  IconFileDescription
} from "@tabler/icons-react"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavUser } from "@/components/sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/app/ui/sidebar"
import { UserRole } from "@/types/layanan"
import { HomeIcon } from "lucide-react"

type User = {
  nama: string
  jabatan: string
  role: UserRole
  opd: string
}

export function AppSidebar({ user, ...props }: { user: User } & React.ComponentProps<typeof Sidebar>) {
  
  // 1. Penentuan Link Dashboard Utama
  const dashboardHref = user?.role.includes("pemda") ? "/pemda/dashboard" : "/opd/dashboard"

  // 2. Menu Data Master (Hanya Muncul untuk Super Admin Pemda)
  const navDataItems = React.useMemo(() => {
    if (user?.role === "superadminpemda") {
      return [
        {
          title: "Data Master",
          url: "#",
          icon: IconDatabase,
          isActive: true,
          items: [
            { title: "Data OPD", url: "/pemda/dashboard/opd", icon: IconBuildingCommunity },
          ],
        },
      ]
    }
    return []
  }, [user])
  const navItems = React.useMemo(() => {
    // Logika Khusus Pemda
    if (user?.role.includes("pemda")) {
      const subItems = []

      // Jika Super Admin, tambahkan menu Validasi
      if (user?.role === "superadminpemda") {
        subItems.push({ title: "Validasi Layanan", url: "/pemda/dashboard/Layanan", icon: IconClipboardCheck })
      }

      // Keduanya (Super Admin & Staff/Pemda) bisa melihat Laporan
      subItems.push({ title: "Laporan Pelayanan", url: "/pemda/dashboard/laporan", icon: IconChartBar })
      return [
        {
          title: "Pelayanan OPD",
          url: "#",
          icon: IconLayout2,
          items: subItems,
        },
      ]
    }

    // Logika Khusus OPD (Admin & Staff)
    if (user?.role.includes("opd")) {
      return [
        {
          title: "Layanan OPD",
          url: "#",
          icon: IconFileDescription,
          items: [
            { title: "Master Pemohon", url: "/opd/dashboard/pemohon", icon: IconUserPlus },
            { title: "Pengajuan", url: "/opd/dashboard/pengajuan", icon: IconClipboardList },
          ],
        },
      ]
    }
    
    return []
  }, [user])

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <NavUser user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={[{ title: "Dashboard", url: dashboardHref, icon: HomeIcon }]} />
         {navDataItems.length > 0 && <NavMain items={navDataItems} />}
        <NavMain items={navItems} />
      </SidebarContent>
    </Sidebar>
  )
}