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

// ============================
// Tipe data user
// ============================
type User = {
  nama: string
  jabatan: string
  role: "pemda" | "opd"
  opd: string
}

// ============================
// Komponen Sidebar Utama
// ============================
export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  
  // [PERBAIKAN 1] Hapus 'if (!user) return null' di sini.
  // Biarkan variabel dideklarasikan dulu dengan pengecekan aman (user?.role).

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
  // [PERBAIKAN 2] useMemo jalan terus, logika if ada DI DALAMNYA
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
  // 🔥 MENU OPD (SESUAI PERMINTAAN) 🔥
  // ========================================================
  const opdNavItems = React.useMemo(() => {
    if (user?.role === "opd") {
      return [
        // 1. STANDAR PELAYANAN (Urusan OPD ke Pemda)
        {
          groupLabel: "Standar Pelayanan Publik",
          title: "Standar Pelayanan",
          icon: BookOpenText,
          items: [
            {
              title: "Pengajuan Standar", // Form Input Standar
              href: "/opd/dashboard/Layanan",
              icon: FilePlus2,
            },
            {
              title: "Laporan Pengajuan", // Tabel Standar
              href: "/opd/dashboard/laporan",
              icon: ClipboardList,
            },
          ],
        },

        // 3. LAYANAN INSTANSI (Urusan OPD ke OPD Lain)
        {
          groupLabel: "Layanan Antar Instansi",
          title: "Layanan Instansi",
          icon: Building2,
          items: [
            {
              title: "Buat Pengajuan Baru",
              href: "/opd/dashboard/form",
              icon: FilePlus2, // Icon + (Tambah)
            },
            {
              // INI TABELNYA (MONITORING)
              title: "Daftar Pengajuan", 
              href: "/opd/dashboard/pengajuan-internal",
              icon: ArrowRightLeft,
            },
          ],
        },

        // 2. LAYANAN PUBLIK (Urusan OPD ke Warga)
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
  }, [user])

  // [PERBAIKAN 3] Pindahkan pengecekan null ke SINI (Setelah semua Hooks dipanggil)
  if (!user || !user.role) return null

  // ============================
  // Render Sidebar
  // ============================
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
          // Render Menu OPD yang baru
          <Navopd items={opdNavItems} />
        )}
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}