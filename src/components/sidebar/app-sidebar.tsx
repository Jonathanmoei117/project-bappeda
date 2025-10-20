"use client"

import * as React from "react"
import {
  ClipboardCheck,
  BarChart3,
  House,
  BookOpenText,
  Command,
} from "lucide-react"
import { IconInnerShadowTop } from "@tabler/icons-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/app/ui/sidebar"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavUser } from "@/components/sidebar/nav-user"
import { Navdashboard } from "./nav-dashboard"
import { Navdocument } from "./nav-documents"
import { Navopd } from "@/components/sidebar/nav-opd"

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
  if (!user || !user.role) {
    return null
  }

  const dashboardHref =
    user.role === "pemda" ? "/pemda/dashboard" : "/opd/dashboard"

  const dashboardNav = [
    {
      title: "Dashboard",
      href: dashboardHref,
      icon: House,
    },
  ]

  const navItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [
        {
          title: "Standar Pelayanan Publik",
         href: "/pemda/dashboard/Layanan",
          icon: ClipboardCheck,
          isActive: true,
        },
      ]
    }
    return []
  }, [user])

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

  return (
    <Sidebar collapsible="icon" className="peer border-r-0 shadow-2xl" {...props}>
      {/* ===== Header Sidebar ===== */}
      <SidebarHeader>
        <NavUser user={user} />
      </SidebarHeader>

      {/* ===== Content Sidebar ===== */}
      <SidebarContent>
        <Navdashboard items={dashboardNav} />
        {user.role === "pemda" ? (
          <NavMain items={[ ...navItems, ...documentItems]} />
        ) : (
          <Navopd items={[...opdNavItems]}/>
        )}
      </SidebarContent>
      {/* ===== Footer Sidebar ===== */}
      <SidebarFooter />
    </Sidebar>
  )
}
