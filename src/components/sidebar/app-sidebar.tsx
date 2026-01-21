"use client";

import * as React from "react";
import {
  ClipboardCheck,
  BarChart3,
  BookOpenText,
  Database,
  Building2,
  ClipboardList,
  Globe2,
  ArrowRightLeft,
  Users,
  FilePlus2,
  History,
  HomeIcon,
  Building,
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

        // Group: Standar Pelayanan
        {
          title: "Standar Pelayanan",
          url: "#",
          icon: BookOpenText,
          items: [
            ...(role === "superadminopd"
              ? [
                  {
                    title: "Pengajuan Standar",
                    url: "/opd/dashboard/layanan",
                    icon: FilePlus2,
                  },
                ]
              : []),
            {
              title: "Laporan Pengajuan",
              url: "/opd/dashboard/laporan",
              icon: ClipboardList,
            },
          ],
        },
        // Group: Layanan Instansi
        {
          title: "Layanan Instansi",
          url: "#",
          icon: Building2,
          items: [
            {
              title: "Form Pengajuan",
              url: "/opd/dashboard/form-pengajuan",
              icon: FilePlus2,
            },
            {
              title: "Daftar Pengajuan",
              url: "/opd/dashboard/pengajuan-internal",
              icon: ArrowRightLeft,
            },
            {
              title: "Riwayat Validasi",
              url: "/opd/dashboard/riwayat-validasi",
              icon: History,
            },
          ],
        },
        // Group: Layanan Masyarakat
        {
          title: "Layanan Publik",
          url: "#",
          icon: Users,
          items: [
            {
              title: "Verifikasi Permohonan",
              url: "/opd/dashboard/verifikasi-permohonan",
              icon: Globe2,
            },
            {
              title: "Laporan Pelayanan",
              url: "/opd/dashboard/laporan-pelayanan",
              icon: ClipboardList,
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
