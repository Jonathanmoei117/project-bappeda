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

// This is sample data.
const data = {
  user: {
    name: "helloworld",
    email: "helloworld@example.com",
  },
  Navdashboard:[
     {
      title: "Dashboard",
      href: "/dashboard",
      icon: House,
    },
  ],
  navMain: [
    {
      title: "Standar pelayanan Publik",
      href: "#",
      icon: ClipboardCheck,
      isActive: true,
      items: [
        {
          title: "Layanan-Pembangunan",
          href: "/dashboard/LayananPembangunan",
        },
        {
          title: "Layanan-Informasi-Pengaduan",
          href: "/dashboard/LayananInformasiPengaduan",
        },
        {
          title: "Layanan-Administrasi",
          href: "/dashboard/LayananAdministrasi",
        },
      ],
    },
     {
      title: "Form Standar pelayanan Publik",
      href: "#",
      icon: BookOpenText,
      isActive: true,
      items: [
        {
          title: "Form Layanan-Pembangunan",
          href: "/dashboard/LayananPembangunan/form",
        },
        {
          title: "Form Layanan-Informasi-Pengaduan",
          href: "/dashboard/LayananInformasiPengaduan/form",
        },
        {
          title: "Form Layanan-Administrasi",
          href: "/dashboard/LayananAdministrasi/form",
        },
      ],
    },
  ],
   documents: [
    {
      title: "Laporan",
      href: "#",
      icon: BarChart3,
      isActive: true,
      items: [
        {
          title: "Layanan-Pembangunan",
          href: "/dashboard/LayananPembangunan/laporan",
        },
        {
          title: "Layanan-Informasi-Pengaduan",
          href: "/dashboard/LayananInformasiPengaduan/laporan1",
        },
        {
          title: "Layanan-Administrasi",
          href: "/dashboard/LayananAdministrasi/laporan2",
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" className="peer"{...props}>
      <SidebarHeader>
         <SidebarMenu>
          <SidebarMenuItem>
            <NavUser user={data.user}/>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <Navdashboard items={data.Navdashboard}/>
        <NavMain items={data.navMain} />
       <Navdocument items={data.documents} />
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">BAPPPEDA</span>
              </a>
            </SidebarMenuButton>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
