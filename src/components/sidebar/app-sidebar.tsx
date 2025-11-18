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
import { Navdocument } from "./nav-documents"

type User = {
  nama: string
  jabatan: string
  role: "pemda" | "opd"
  opd: string
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User | null }) {

  // Gunakan role dari user atau default
  const role = user?.role || "pemda" 

  // --- Semua hooks harus ada DI SINI ---
  const navDataItems = React.useMemo(() => {
    if (role === "pemda") {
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
  }, [role])

  const navItems = React.useMemo(() => {
    if (role === "pemda") {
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
  }, [role])

  const opdNavItems = [
    {
      title: "Pelayanan",
      icon: BookOpenText,
      items: [
        { title: "Layanan Saya", href: "/opd/dashboard/Layanan", icon: ClipboardList },
        { title: "Layanan Publik", href: "/opd/dashboard/publik", icon: Globe2 },
        { title: "Pengajuan Pelayanan", href: "/opd/dashboard/form", icon: FilePlus2 },
      ],
    },
  ]

  const documentItems =
    role === "opd"
      ? [
          {
            title: "Laporan Standar Pelayanan",
            href: "/opd/dashboard/laporan",
            icon: BarChart3,
          },
        ]
      : []

  // --- Baru boleh return atau berhenti render di bawah ---
  if (!user) return null

  const dashboardHref = role === "pemda" ? "/pemda/dashboard" : "/opd/dashboard"

  return (
    <Sidebar collapsible="icon" className="peer" {...props}>
      <SidebarHeader>
        <NavUser user={user} />
      </SidebarHeader>

      <SidebarContent>
        <Navdashboard items={[{ title: "Dashboard", href: dashboardHref, icon: House }]} />

        {role === "pemda" && <NavData items={navDataItems} />}
        {role === "pemda" ? (
          <NavMain items={navItems} />
        ) : (
          <>
            <Navopd items={opdNavItems} />
            <Navdocument items={documentItems} />
          </>
        )}
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  )
}
