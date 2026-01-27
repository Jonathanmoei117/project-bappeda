"use client"

import * as React from "react"
import {
  IconDatabase,
  IconBuildingCommunity,
  IconClipboardCheck,
  IconChartBar,
  IconLayout2,
} from "@tabler/icons-react"
import { NavDashboard } from "@/components/sidebar/nav-dashboard"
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
import {  BookOpenText, Building2, ClipboardList, FilePlus2, FileText, Globe2, HomeIcon,  Users, Users2 } from "lucide-react"
import { NavOpd } from "./nav-opd"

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
  const role = user?.role;

  // --- 1. LOGIKA KHUSUS PEMDA ---
  if (role?.includes("pemda")) {
    const subItems = [];
    if (role === "superadminpemda") {
      subItems.push({ title: "Validasi Layanan", url: "/pemda/dashboard/Layanan", icon: IconClipboardCheck });
    }
    subItems.push({ title: "Laporan Pelayanan", url: "/pemda/dashboard/laporan", icon: IconChartBar });

    return [
      {
        title: "Standar Pelayanan", // Title tetap diisi agar tidak error type
        url: "#",
        icon: IconLayout2,
        isActive: true,
        items: subItems,
      },
    ];
  }

  // --- 2. LOGIKA KHUSUS OPD ---
  if (role?.includes("opd")) {
    
    // Siapkan items untuk Group 1 (karena ada logic superadmin)
    const standarItems = [];
    if (role === "superadminopd") {
      standarItems.push({ title: "Pengajuan Standar", url: "/opd/dashboard/Standar-layanan", icon: FilePlus2 });
    }
    standarItems.push({ title: "Laporan Pengajuan", url: "/opd/dashboard/Standar-laporan", icon: ClipboardList });

    
    return [
      // GROUP 1
      {
        title: "Standar Pelayanan Publik",
        url: "#",
        icon: BookOpenText,
        isActive: true,
        items: standarItems,
      },
      // GROUP 2
      {
        title: "Pengajuan layanan",
        url: "#",
        icon: Building2,
        isActive: true,
        items: [
          { title: "Form Pengajuan", url: "/opd/dashboard/pengajuan-opd", icon: FilePlus2 },
          { title: "Validasi Pengajuan", url: "/opd/dashboard/validasi-opd", icon: Users2 },
          { title: "Laporan Pengajuan", url: "/opd/dashboard/laporan-opd", icon: FileText },
        ],
      },
      // GROUP 3
      {
        title: "Pelayanan Masyarakat",
        url: "#",
        icon: Users,
        isActive: true,
        items: [
          { title: "layanan masyarakat", url: "/opd/dashboard/layanan-masyarakat", icon: Globe2 },
          { title: "Laporan masyarakat", url: "/opd/dashboard/laporan-masyarakat", icon: ClipboardList },
        ],
      },
    ];
  }

  return [];
}, [user]);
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
        <NavDashboard items={[{ title: "Dashboard", url: dashboardHref, icon: HomeIcon }]} />
        <NavMain items={navDataItems} />
        <NavOpd items={navItems} />
      </SidebarContent>
    </Sidebar>
  )
}