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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/app/ui/sidebar"
import { ChevronRight, LucideIcon } from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/app/ui/collapsible";


export type NavItem = {
  title: string;
  href: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: {
    title: string;
    href: string;
    isActive?: boolean; // Properti ini sekarang opsional
  }[];
};

export function Navdocument({ items }: { items: NavItem[] }) {
  const pathname = usePathname(); // <-- 2. Dapatkan URL saat ini

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
       <SidebarGroupLabel>Dokumen</SidebarGroupLabel>
        <SidebarMenu>
        {items.map((item) =>
          item.items && item.items.length > 0 ? (
            <Collapsible
              key={item.title}
              asChild
              // Cek apakah ada sub-item yang aktif untuk membuka dropdown secara default
              defaultOpen={item.items.some(subItem => pathname.startsWith(subItem.href))}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton tooltip={item.title}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        {/* 3. Logika isActive dinamis ditambahkan di sini */}
                        <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
                          <Link href={subItem.href}>
                            <span>{subItem.title}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          ) : (
            <SidebarMenuItem key={item.title}>
              {/* Logika isActive juga ditambahkan untuk item menu utama */}
              <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.title}>
                <Link href={item.href}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        )}
      </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}