"use client"

import * as React from "react"
import {
  ClipboardCheck,
  BarChart3,
  House,
  BookOpenText,
  Database,
  Building2,
  ClipboardList,
  Globe2,
  ArrowRightLeft,
  Users,
  FilePlus2,
  Server,
  History,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/app/ui/sidebar"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavUser } from "@/components/sidebar/nav-user"
import { Navdashboard } from "./nav-dashboard"
import { Navopd } from "@/components/sidebar/nav-opd"
import { NavData } from "./nav-data"

type User = {
  nama: string
  jabatan: string
  role: "pemda" | "opd"
  opd: string
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  
  // --- Dashboard Link ---
  const dashboardHref = user?.role === "pemda" ? "/pemda/dashboard" : "/opd/dashboard"
  
  const dashboardNav = [
    {
      title: "Dashboard",
      href: dashboardHref,
      icon: House,
    },
  ]

  // --- Data Master (Khusus Pemda) ---
  const navDataItems = React.useMemo(() => {
    if (user?.role === "pemda") {
      return [
        {
          title: "Data",
          href: "#",
          icon: Database,
          items: [
            { title: "Data Opd", href: "/pemda/dashboard/opd", icon: Building2 },
          ],
        },
      ]
    }
    return []
  }, [user]) 

  // --- Menu Utama (Khusus Pemda) ---
  const navItems = React.useMemo(() => {
    if (user?.role === "pemda") {
      return [
        {
          title: "Pelayanan OPD",
          href: "#",
          icon: ClipboardCheck,
          items: [
            { title: "Validasi Standar Pelayanan", href: "/pemda/dashboard/Layanan", icon: ClipboardList },
            { title: "Laporan Standar Pelayanan", href: "/pemda/dashboard/laporan", icon: BarChart3 },
          ],
        },
      ]
    }
    return []
  }, [user])

  // ========================================================
  // 🔥 MENU OPD🔥
  // ========================================================
  const opdNavItems = React.useMemo(() => {
    if (user?.role === "opd") {
      return [
        // MENU DATA MASTER
        {
          groupLabel: "Data Master",
          title: "Data Master",
          icon: Database,
          items: [
            {
              title: "Master Data",
              href: "/opd/dashboard/master-data", 
              icon: Server, 
            },
          ],
        },
        // 1. STANDAR PELAYANAN (Urusan OPD ke Pemda)
        {
          groupLabel: "Standar Pelayanan Publik",
          title: "Standar Pelayanan",
          icon: BookOpenText,
          items: [
            {
              title: "Pengajuan Standar", // Form Input Standar
              href: "/opd/dashboard/layanan",
              icon: FilePlus2,
            },
            {
              title: "Laporan Pengajuan", // Tabel Standar
              href: "/opd/dashboard/laporan",
              icon: ClipboardList,
            },
          ],
        },
        // 2. LAYANAN INSTANSI (Urusan OPD ke OPD Lain)
        {
          groupLabel: "Layanan Antar Instansi",
          title: "Layanan Instansi",
          icon: Building2,
          items: [
            {
              title: "Form Pengajuan",
              href: "/opd/dashboard/form-pengajuan",
              icon: FilePlus2,
            },
            {
              title: "Daftar Pengajuan", 
              href: "/opd/dashboard/pengajuan-internal",
              icon: ArrowRightLeft,
            },
            {
              title: "Riwayat Validasi",
              href: "/opd/dashboard/riwayat-validasi",
              icon: History,
            },
          ],
        },

        // 3. LAYANAN PUBLIK (Urusan OPD ke Warga)
        {
          groupLabel: "Layanan Masyarakat",
          title: "Layanan Publik",
          icon: Users,
          items: [
            {
              title: "Verifikasi Permohonan", // Tabel dari Warga
              href: "/opd/dashboard/verifikasi-permohonan",
              icon: Globe2,
            },
            {
              title: "Laporan Pelayanan", // Tabel dari Warga
              href: "/opd/dashboard/laporan-pelayanan",
              icon: ClipboardList,
            },
          ],
        },
      ];
    }
    return []
  }, [user]);

  // Pengecekan Null
  if (!user) return null

  return (
    <Sidebar collapsible="icon" className="peer" {...props}>
      <SidebarHeader>
        <NavUser user={user} />
      </SidebarHeader>
      <SidebarContent>
        <Navdashboard items={dashboardNav} />
        
        {/* Render Menu Sesuai Role */}
        {user.role === "pemda" ? (
          <>
            <NavData items={navDataItems} />
            <NavMain items={navItems} />
          </>
        ) : (
          // Render Menu OPD Lengkap
          <Navopd items={opdNavItems} />
        )}
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}