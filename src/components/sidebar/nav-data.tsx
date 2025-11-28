"use client";

import * as React from "react";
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

// ============================
// Tipe Data
// ============================
export type NavDataItem = {
  title: string;
  href: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: {
    title: string;
    href: string;
    icon?: LucideIcon;
    isActive?: boolean;
  }[];
};

// ============================
// Komponen Utama
// ============================
export function NavData({ items }: { items: NavDataItem[] }) {
 
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Data Master</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            asChild
            defaultOpen={item.isActive}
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
                <SidebarMenuSub
                  className="ml-1 border-l-2 border-white/20 pl-3 space-y-1 rounded-lg backdrop-blur-md bg-white/10 p-1 transition-all duration-300"
                >
                  {item.items?.map((subItem) => {
                    const SubIcon = subItem.icon;

                    return (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild>
                          <a
                            href={subItem.href}
                            className="flex items-center gap-2 text-sm text-white/90 hover:text-black transition-colors"
                          >
                            {SubIcon && <SubIcon className="w-4 h-4 opacity-80" />}
                            <span>{subItem.title}</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}