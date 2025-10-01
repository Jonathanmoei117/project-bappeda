"use client"

import * as React from "react"
import {
  ClipboardCheck,
  BarChart3,
  House,
  BookOpenText,
} from "lucide-react"

import { NavMain } from "@/components/sidebar/nav-main"
import { Navdashboard } from "./nav-dashboard"
import { Navdocument } from "./nav-documents"
import { NavUser } from "@/components/sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/app/ui/sidebar"
import {  IconInnerShadowTop,  } from "@tabler/icons-react"

type User = {
  nama: string
  jabatan: string
  role: string
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  // PERBAIKAN 1: Tambahkan "Guard Clause" di sini.
  // Jika user belum ada, jangan render apa-apa (atau tampilkan loading skeleton).
  if (!user) {
    return null
  }

  // Gunakan useMemo agar daftar menu tidak dihitung ulang pada setiap render
  const navItems = React.useMemo(() => {
    const items = []

    // Gunakan optional chaining (user?.role) untuk keamanan tambahan
    if (user?.role === "pemda") {
      items.push({
        title: "Standar pelayanan Publik",
        href: "#",
        icon: ClipboardCheck,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/dashboard/LayananPembangunan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/dashboard/LayananInformasiPengaduan" },
          { title: "Layanan-Administrasi", href: "/dashboard/LayananAdministrasi" },
        ],
      })
    }

    if (user?.role === "opd") {
      items.push({
        title: "Standar pelayanan Publik",
        href: "#",
        icon: BookOpenText,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/dashboard/LayananPembangunan/form" },
          { title: "Layanan-Informasi-Pengaduan", href: "/dashboard/LayananInformasiPengaduan/form" },
          { title: "Layanan-Administrasi", href: "/dashboard/LayananAdministrasi/form" },
        ],
      })
    }

    return items
  // PERBAIKAN 2: Ubah dependency array dari [user.role] menjadi [user]
  }, [user])

  const documentItems = React.useMemo(() => {
    if (user?.role === "pemda" || user?.role === "opd") {
      return [{
        title: "Laporan",
        href: "#",
        icon: BarChart3,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/dashboard/LayananPembangunan/laporan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/dashboard/LayananInformasiPengaduan/laporan" },
          { title: "Layanan-Administrasi", href: "/dashboard/LayananAdministrasi/laporan" },
        ],
      }]
    }
    return []
  // PERBAIKAN 2 (juga di sini): Ubah dependency array dari [user.role] menjadi [user]
  }, [user])

  const dashboardNav = [{
    title: "Dashboard",
    href: "/dashboard",
    icon: House,
  }]

  return (
    <Sidebar collapsible="icon" className="peer"{...props}>
      <SidebarHeader>
         <SidebarMenu>
          <SidebarMenuItem>
             <NavUser user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-0">
         <Navdashboard items={dashboardNav} />
         <NavMain items={navItems} />
        {documentItems.length > 0 && <Navdocument items={documentItems} />}
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">JO.INC</span>
              </a>
            </SidebarMenuButton>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
