"use client"

import * as React from "react"
import {
  ClipboardCheck,
  BarChart3,
  House,
  BookOpenText,
  Database,
  Building2,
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
          title: "Manajemen Standar Pelayanan",
          href: "/pemda/dashboard/Layanan",
          icon: ClipboardCheck,
          isActive: true,
        },
      ]
    }
    return []
  }, [user])

  // ============================
  // Dokumen / Laporan
  // ============================
  const documentItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [
        {
          title: "Laporan",
          href: "/pemda/dashboard/laporan",
          icon: BarChart3,
        },
      ]
    }
    return []
  }, [user])

  // ============================
  // Menu OPD
  // ============================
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
          <NavMain items={[...navItems, ...documentItems]} />
        ) : (
          <Navopd items={[...opdNavItems]} />
        )}
      </SidebarContent>

      {/* ===== Footer ===== */}
      <SidebarFooter />
    </Sidebar>
  )
}
