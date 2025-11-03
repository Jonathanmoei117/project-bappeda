"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/app/ui/sidebar";
import { LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: {
    title: string;
    href: string;
    isActive?: boolean;
  }[];
};

export function Navdocument({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  // Flatten semua item termasuk children
  const flatItems = items.flatMap((item) => {
    if (item.items && item.items.length > 0) {
      return [
        { title: item.title, href: item.href, icon: item.icon },
        ...item.items.map((sub) => ({
          title: sub.title,
          href: sub.href,
          icon: item.icon, // opsional: bisa juga kasih ikon khusus
        })),
      ];
    }
    return [item];
  });

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarGroupLabel>Laporan</SidebarGroupLabel>
        <SidebarMenu>
          {flatItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.title}
              >
                <Link href={item.href}>
                  {item.icon && <item.icon className="w-4 h-4" />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
