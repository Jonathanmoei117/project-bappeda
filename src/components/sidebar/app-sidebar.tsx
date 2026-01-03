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
import { NavData } from "@/components/sidebar/nav-data"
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
          title: "Pelayanan OPD",
          url: "#", // <--- TAMBAHKAN INI (Wajib ada)
          icon: IconLayout2,
          items: subItems,
        },
      ];
    }

    // --- 2. LOGIKA KHUSUS OPD ---
    if (role?.includes("opd")) {
      const menuGroups = [];

      // GROUP 1: Standar Pelayanan
      const standarItems = [];
      if (role === "superadminopd") {
        standarItems.push({
          title: "Pengajuan Standar",
          url: "/opd/dashboard/Layanan", // Pastikan menggunakan 'url', bukan 'href'
          icon: FilePlus2,
        });
      }
      standarItems.push({
        title: "Laporan Pengajuan",
        url: "/opd/dashboard/laporan",
        icon: ClipboardList,
      });

      menuGroups.push({
        title: "Standar Pelayanan",
        url: "#", // <--- TAMBAHKAN INI
        icon: BookOpenText,
        items: standarItems,
      });

      // GROUP 2: Layanan Instansi
      menuGroups.push({
        title: "Layanan Instansi",
        url: "#", // <--- TAMBAHKAN INI
        icon: Building2,
        items: [
          { title: "Form Pengajuan", url: "/opd/dashboard/form-pengajuan", icon: FilePlus2 },
          { title: "Daftar Pengajuan", url: "/opd/dashboard/pengajuan-internal", icon: ArrowRightLeft },
        ],
      });

      // GROUP 3: Layanan Publik
      menuGroups.push({
        title: "Layanan Publik",
        url: "#", // <--- TAMBAHKAN INI
        icon: Users,
        items: [
          { title: "Verifikasi Permohonan", url: "/opd/dashboard/verifikasi-permohonan", icon: Globe2 },
          { title: "Laporan Pelayanan", url: "/opd/dashboard/laporan-pelayanan", icon: ClipboardList },
        ],
      });

      return menuGroups;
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
        {/* --- 1. SEKSI DASHBOARD --- */}
        <NavDashboard items={[{ title: "Dashboard", url: dashboardHref, icon: HomeIcon }]} />

        {/* --- 2. SEKSI DATA MASTER --- */}
        {navDataItems.length > 0 && <NavData items={navDataItems} />}

        {/* --- 3. SEKSI LAYANAN --- */}
        <NavMain items={navItems} />
      </SidebarContent>
    </Sidebar>
  )
}