"use client"
import * as React from "react"
import {
  ClipboardCheck,
  BarChart3,
  House,
  BookOpenText,
  Sparkles,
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
import { IconInnerShadowTop } from "@tabler/icons-react"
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

  const dashboardHref = user.role === 'pemda' ? '/pemda/dashboard' : '/opd/dashboard';
  
  const dashboardNav = [{
    title: "Dashboard",
    href: dashboardHref,
    icon: House,
  }]

  const navItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [{
        title: "Standar Pelayanan Publik",
        href: "#",
        icon: ClipboardCheck,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/pemda/dashboard/LayananPembangunan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/pemda/dashboard/LayananInformasiPengaduan" },
          { title: "Layanan-Administrasi", href: "/pemda/dashboard/LayananAdministrasi" },
        ],
      }]
    }
    return []
  }, [user])

  const documentItems = React.useMemo(() => {
    if (user.role === "pemda") {
      return [{
        title: "Laporan",
        href: "#",
        icon: BarChart3,
        isActive: true,
        items: [
          { title: "Layanan-Pembangunan", href: "/pemda/dashboard/LayananPembangunan/laporan" },
          { title: "Layanan-Informasi-Pengaduan", href: "/pemda/dashboard/LayananInformasiPengaduan/laporan" },
          { title: "Layanan-Administrasi", href: "/pemda/dashboard/LayananAdministrasi/laporan" },
        ],
      }]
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
      {/* Sophisticated Multi-layer Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-950" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/5" />
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-700" />
      </div>
      
      {/* Elegant Border Accent */}
      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-cyan-400 via-blue-500 to-purple-600 shadow-lg shadow-blue-500/50" />
      
      {/* Glassmorphism Header */}
      <SidebarHeader className="relative border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
        <SidebarMenu className="relative">
          <SidebarMenuItem>
            <NavUser user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-0 relative">
        {/* Premium Dashboard Section */}
        <div className="px-4 py-4">
          <div className="mb-3 px-2 flex items-center gap-2">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-[0.15em] drop-shadow-glow">
              Menu Utama
            </span>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-cyan-400/50 to-transparent" />
          </div>
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-purple-500/0 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-500" />
            <Navdashboard items={dashboardNav} />
          </div>
        </div>

        {/* Pemda Premium Sections */}
        {user.role === "pemda" && (
          <>
            {/* Divider with glow effect */}
            <div className="px-4 py-3">
              <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent shadow-lg shadow-white/20" />
            </div>

            <div className="px-4 py-3">
              <div className="mb-3 px-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-lg shadow-emerald-400/50 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.15em] drop-shadow-glow">
                  Pelayanan Publik
                </span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-emerald-400/50 to-transparent" />
              </div>
              <div className="space-y-1">
                <NavMain items={navItems} />
              </div>
            </div>
            
            {/* Elegant Divider */}
            <div className="px-4 py-3">
              <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent shadow-lg shadow-white/20" />
            </div>

            <div className="px-4 py-3">
              <div className="mb-3 px-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 shadow-lg shadow-violet-400/50 animate-pulse" />
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.15em] drop-shadow-glow">
                  Dokumentasi
                </span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-violet-400/50 to-transparent" />
              </div>
              <div className="space-y-1">
                <Navdocument items={documentItems} />
              </div>
            </div>
          </>
        )}

        {/* OPD Premium Section */}
        {user.role === "opd" && (
          <>
            <div className="px-4 py-3">
              <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent shadow-lg shadow-white/20" />
            </div>
            
            <div className="px-4 py-3">
              <div className="mb-3 px-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 shadow-lg shadow-amber-400/50 animate-pulse" />
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-[0.15em] drop-shadow-glow">
                  OPD Services
                </span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-amber-400/50 to-transparent" />
              </div>
              <div className="space-y-1">
                <Navopd items={opdNavItems} />
              </div>
            </div>
          </>
        )}
      </SidebarContent>

      {/* Luxurious Footer */}
      <SidebarFooter className="relative border-t border-white/10 bg-gradient-to-br from-white/5 via-transparent to-white/5 backdrop-blur-xl">
        {/* Shimmer Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
        
        <SidebarMenuButton
          asChild
          className="data-[slot=sidebar-menu-button]:!p-2 group relative overflow-hidden"
        >
          <a href="#" className="relative">
            {/* Premium Hover Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-blue-500/20 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-all duration-700 blur-xl" />
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-lg" />
            
            <div className="relative flex items-center gap-3">
              {/* Premium Icon Container */}
              <div className="relative p-2 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 shadow-2xl shadow-blue-500/50 group-hover:shadow-blue-500/80 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
                <IconInnerShadowTop className="!size-5 text-white relative z-10 drop-shadow-2xl" />
              </div>
              
              {/* Premium Text */}
              <div className="flex flex-col">
                <span className="text-lg font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent drop-shadow-glow tracking-tight">
                  JO.INC
                </span>
                <span className="text-[9px] font-semibold text-cyan-400/70 tracking-wider uppercase">
                  Premium System
                </span>
              </div>
            </div>
          </a>
        </SidebarMenuButton>
        
        {/* Premium Bottom Accent */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 shadow-lg shadow-blue-500/50" />
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-blue-500/10 to-transparent pointer-events-none" />
      </SidebarFooter>

      <SidebarRail />
      
      {/* Custom Styles */}
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 3s infinite;
        }
        .drop-shadow-glow {
          filter: drop-shadow(0 0 8px currentColor);
        }
      `}</style>
    </Sidebar>
  )
}