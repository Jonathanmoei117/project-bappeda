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
import { ArrowRightLeft, BookOpenText, Building2, ClipboardList, FilePlus2, Globe2, HomeIcon, Users } from "lucide-react"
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
          groupLabel: "Data Master",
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
        groupLabel: "Standar Pelayanan",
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
      standarItems.push({ title: "Pengajuan Standar", url: "/opd/dashboard/Layanan", icon: FilePlus2 });
    }
    standarItems.push({ title: "Laporan Pengajuan", url: "/opd/dashboard/laporan", icon: ClipboardList });

    // Return Array dengan struktur lengkap
    return [
      // GROUP 1
      {
        groupLabel: "Standar Pelayanan Publik",
        title: "Standar Pelayanan",
        url: "#",
        icon: BookOpenText,
        isActive: true,
        items: standarItems,
      },
      // GROUP 2
      {
        groupLabel: "Layanan Antar Instansi",
        title: "Layanan Instansi",
        url: "#",
        icon: Building2,
        isActive: true,
        items: [
          { title: "Form Pengajuan", url: "/opd/dashboard/form-pengajuan", icon: FilePlus2 },
          { title: "Daftar Pengajuan", url: "/opd/dashboard/pengajuan-internal", icon: ArrowRightLeft },
        ],
      },
      // GROUP 3
      {
        groupLabel: "Layanan Masyarakat",
        title: "Layanan Masyarakat",
        url: "#",
        icon: Users,
        isActive: true,
        items: [
          { title: "Verifikasi Permohonan", url: "/opd/dashboard/verifikasi-permohonan", icon: Globe2 },
          { title: "Laporan Pelayanan", url: "/opd/dashboard/laporan-pelayanan", icon: ClipboardList },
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