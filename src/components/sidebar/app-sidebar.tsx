"use client";

import * as React from "react";
import {
  ClipboardCheck,
  BarChart3,
  BookOpenText,
  Database,
  Building2,
  ClipboardList,
  Users,
  FilePlus2,
  HomeIcon,
  Building,
  CheckCircle2,
  Star,
  UserCog,
  Users2,
  FileText,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
  SidebarFooter,
} from "@/app/ui/sidebar";
import { NavDashboard } from "@/components/sidebar/nav-dashboard";
import { NavData } from "@/components/sidebar/nav-data";
import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import { UserRole } from "@/types/layanan";

type User = {
  nama: string;
  jabatan: string;
  role: UserRole;
  opd: string;
};

export function AppSidebar({
  user,
  ...props
}: { user: User } & React.ComponentProps<typeof Sidebar>) {
  const role = user?.role;

  // 1. Link Dashboard Utama
  const dashboardHref = role?.includes("pemda")
    ? "/pemda/dashboard"
    : "/opd/dashboard";

  // 2. Seksi Data Master (Hanya untuk Superadmin Pemda)
  const navDataItems = React.useMemo(() => {
    if (role === "superadminpemda") {
      return [
        {
          title: "Data Master",
          url: "#",
          icon: Database,
          isActive: true,
          items: [
            { title: "Data OPD", url: "/pemda/dashboard/opd", icon: Building },
          ],
        },
      ];
    }
    return [];
  }, [role]);

  // 3. Seksi Menu Utama (NavMain) - Berdasarkan Role
  const navItems = React.useMemo(() => {
    // --- LOGIKA PEMDA ---
    if (role?.includes("pemda")) {
      return [
        {
          title: "Pelayanan OPD",
          url: "#",
          icon: ClipboardCheck,
          items: [
            ...(role === "superadminpemda"
              ? [
                  {
                    title: "Validasi Standar Pelayanan",
                    url: "/pemda/dashboard/Layanan",
                    icon: ClipboardList,
                  },
                ]
              : []),
            {
              title: "Laporan Standar Pelayanan",
              url: "/pemda/dashboard/laporan",
              icon: BarChart3,
            },
          ],
        },
      ];
    }

    // --- LOGIKA OPD ---
    if (role?.includes("opd")) {
      return [
        // [GROUP 0] DATA MASTER (Hanya Superadmin OPD)
        ...(role === "superadminopd" ? [{
          title: "Data Master",
          url: "#",
          icon: Database,
          items: [
            {
              title: "Data Kepegawaian",
              url: "/opd/dashboard/data-kepegawaian",
              icon: UserCog,
            },
          ],
        }] : []),

        // [GROUP 1] Standar Pelayanan
        {
          title: "Standar Pelayanan",
          url: "#",
          icon: BookOpenText,
          items: [
            ...(role === "superadminopd"
              ? [
                  {
                    title: "Standar Layanan",
                    url: "/opd/dashboard/Standar-layanan",
                    icon: FilePlus2,
                  },
                ]
              : []),
            {
              title: "Standar Laporan",
              url: "/opd/dashboard/Standar-laporan",
              icon: ClipboardList,
            },
          ],
        },

        // [GROUP 2] Pengajuan Layanan (DIGANTI DENGAN KODE TEMAN)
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

        // [GROUP 3] Layanan Masyarakat (Publik)
        {
          title: "Layanan Masyarakat",
          url: "#",
          icon: Users,
          items: [
            {
              title: "Layanan Masyarakat",
              url: "/opd/dashboard/layanan-masyarakat", 
              icon: CheckCircle2,
            },
            {
              title: "Laporan Masyarakat",
              url: "/opd/dashboard/laporan-masyarakat", 
              icon: BarChart3,
            },
            {
              title: "Penilaian",
              url: "/opd/dashboard/rating-kepegawaian",
              icon: Star, 
            },
          ],
        },
      ];
    }

    return [];
  }, [role]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* NavUser diletakkan di Header atau Footer sesuai desain */}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Seksi Dashboard */}
        <NavDashboard
          items={[{ title: "Dashboard", url: dashboardHref, icon: HomeIcon }]}
        />

        {/* Seksi Data Master Pemda */}
        {navDataItems.length > 0 && <NavData items={navDataItems} />}

        {/* Seksi Menu Utama (OPD/Pemda) */}
        <NavMain items={navItems} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}