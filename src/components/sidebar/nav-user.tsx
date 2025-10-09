"use client"


import {
  IconCreditCard,
  IconDotsVertical,
  IconLogout,
  IconNotification,
  IconUserCircle,
} from "@tabler/icons-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/app/ui/sidebar"
import Cookies from "js-cookie" // Import js-cookie
import { useRouter } from "next/navigation" // Import useRouter





type User = {
  nama: string
  jabatan: string
  role: "pemda" | "opd"
  opd: string 
}


export function NavUser({ user }: { user: User }) {
  const { isMobile } = useSidebar()
   const router = useRouter() // Inisialisasi router

  const handleLogout = async () => {
    try {
      // Langkah 1: Hubungi backend untuk menghapus cookie HttpOnly (pemda_token/opd_token)
      await fetch("http://localhost:8080/api/logout", {
        method: "POST",
        credentials: "include", // Wajib agar cookie terkirim
      })
    } catch (error) {
      console.error("Gagal menghubungi server logout:", error)
    } finally {
      // Langkah 2: Hapus cookie sisi client
      Cookies.remove("user_info")

      // Langkah 3: Arahkan ke halaman login dengan refresh penuh
      window.location.href = "/login"
    }
  }



  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {/* Ganti Avatar dengan Icon */}
              <div className="flex flex-1 items-center space-x-3 text-left">
                <IconUserCircle className="h-8 w-8 rounded-lg" />
                <div className="flex flex-col truncate leading-tight">
                  <span className="truncate font-medium text-sm">{user.nama}</span>
                 <span className="truncate font-normal text-sm text-black">{user.opd}</span>
                </div>
              </div>
              <IconDotsVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <IconUserCircle className="h-8 w-8 rounded-lg" />
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.nama}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {user.jabatan}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <IconUserCircle />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconCreditCard />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconNotification />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
             <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-500 focus:bg-red-50 focus:text-red-600">
                <IconLogout className="mr-2"/>
                Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
