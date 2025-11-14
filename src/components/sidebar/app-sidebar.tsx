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
  FilePlus2,
  ArrowRightLeft,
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
import { NavData } from "./nav-data" // Komponen dropdown data master
import { Navdocument } from "./nav-documents"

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
  if (!user || !user.role) return null

  // ============================
  // Dashboard Navigation
  // ============================
  const dashboardHref =
    user.role === "pemda" ? "/pemda/dashboard" : "/opd/dashboard"

  const dashboardNav = [
    {
      title: "Dashboard",
      href: dashboardHref,
      icon: House,
    },
  ]

  // ============================
  // Data Master (Dropdown)
  // ============================
  const navDataItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [
        {
          title: "Data",
          href: "#",
          icon: Database,
          items: [
            {
              title: "Data Opd",
              href: "/pemda/dashboard/opd",
              icon: Building2,
            },
          ],
        },
      ]
    }
    return []
  }, [user])

  // ============================
  // Menu Utama
  // ============================
  const navItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [
        {
          title: "Pelayanan OPD",
          href: "#",
          icon: ClipboardCheck,
          items: [
            {
              title: "Validasi Standar Pelayanan",
              href: "/pemda/dashboard/Layanan",
              icon: ClipboardList,
            },
            {
              title: "Laporan Standar Pelayanan",
              href: "/pemda/dashboard/laporan",
              icon: BarChart3,
            },
          ],
        },
      ]
    }
    return []
  }, [user])
  // ============================
  // Dokumen / Laporan
  // ============================
  const documentItems = React.useMemo(() => {
    if (user.role === "opd") {
      return [
        {
          title: "Laporan Standar Pelayanan",
          href: "/opd/dashboard/laporan",
          icon: BarChart3,
        },
        {
          title: "Pengajuan Antar OPD",
          href: "/opd/dashboard/pengajuan-internal", // <-- Halaman baru
          icon: ArrowRightLeft, // <-- Ikon baru
        },
      ];
    }

    return [];
  }, [user]);


  // ============================
  // Menu OPD
  // ============================
  const opdNavItems = [
    {
      title: "Pelayanan",
      icon: BookOpenText, // icon untuk parent
      items: [
        {
          title: "Layanan Saya",
          href: "/opd/dashboard/Layanan",
          icon: ClipboardList, // icon untuk child
        },
        {
          title: "Pelayanan Publik",
          href: "/opd/dashboard/publik",
          icon: Globe2, // icon untuk child
        },
        {
          title: "Pengajuan Pelayanan",
          href: "/opd/dashboard/form",
          icon: FilePlus2, // icon untuk child
        },
      ],
    },
  ]

  // ============================
  // Render Sidebar
  // ============================
  return (
    <Sidebar collapsible="icon" className="peer" {...props}>
      {/* ===== Header ===== */}
      <SidebarHeader>
        <NavUser user={user} />
      </SidebarHeader>
      {/* ===== Content ===== */}
      <SidebarContent>
        <Navdashboard items={dashboardNav} />
        {/* Dropdown Data Master (khusus Pemda) */}
        {user.role === "pemda" && <NavData items={navDataItems} />}
        {/* Menu Utama */}
        {user.role === "pemda" ? (
          <>
            <NavMain items={navItems} />
            {/* Hapus Navdocument untuk Pemda */}
          </>
        ) : (
          <>
            <Navopd items={opdNavItems} />
            <Navdocument items={documentItems} />
          </>
        )}
      </SidebarContent>
      {/* ===== Footer ===== */}
      <SidebarFooter />
    </Sidebar>
  )
}
