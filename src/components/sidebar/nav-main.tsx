"use client"

import Link from "next/link";
import { usePathname } from "next/navigation"; // <-- 1. Impor hook
import { ChevronRight, type LucideIcon } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/app/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/app/ui/sidebar";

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

export function NavMain({ items }: { items: NavItem[] }) {
  const pathname = usePathname(); // <-- 2. Dapatkan URL saat ini

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Standar Pelayanan Publik</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.title}>
              <Link href={item.href}>
                {item.icon && <item.icon />}
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>

            {/* Jika masih ingin menampilkan sub-item tanpa dropdown */}
            {item.items && item.items.length > 0 && (
              <SidebarMenuSub>
                {item.items.map((subItem) => (
                  <SidebarMenuSubItem key={subItem.title}>
                    <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
                      <Link href={subItem.href}>
                        <span>{subItem.title}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            )}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}