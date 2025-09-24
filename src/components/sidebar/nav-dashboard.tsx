"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"; // <-- 1. Impor hook

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/app/ui/sidebar"
import { LucideIcon } from "lucide-react"

export function Navdashboard({
  items,
}: {
  items: {
    title: string
    href: string
    icon?: LucideIcon
  }[]
}) {
  const pathname = usePathname(); // <-- 2. Dapatkan URL saat ini

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarGroupLabel>Platform</SidebarGroupLabel>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              {/* 3. Tambahkan `isActive` di sini dan perbaiki struktur.
                SidebarMenuButton dengan asChild akan "meminjamkan" gayanya
                ke komponen Link di dalamnya.
              */}
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.title}
              >
                <Link href={item.href}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}