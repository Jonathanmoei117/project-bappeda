"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/app/ui/collapsible";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/app/ui/sidebar";
import { cn } from "@/lib/utils";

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
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarGroupLabel>Data Master</SidebarGroupLabel>
        <SidebarMenu>
          {items.map((item) => {
            const hasSubMenu = item.items && item.items.length > 0;
            const Icon = item.icon;

            if (hasSubMenu) {
              const isChildActive = item.items!.some(
                (subItem) => pathname === subItem.href
              );

              const [open, setOpen] = React.useState(isChildActive);

              return (
                <Collapsible key={item.title} open={open} onOpenChange={setOpen}>
                  <SidebarMenuItem>
                    {/* === PARENT MENU === */}
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        className={`flex w-full items-center justify-between rounded-md transition-all duration-300
                        ${isChildActive
                            ? "bg-white text-black font-semibold"
                            : "text-white hover:bg-white hover:text-black"
                          }`}
                        onClick={() => setOpen(!open)}
                      >
                        <div className="flex items-center space-x-2">
                          {Icon && <Icon className="w-4 h-4" />}
                          <span>{item.title}</span>
                        </div>
                        <motion.div
                          animate={{ rotate: open ? 90 : 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <ChevronRight className="w-4 h-4 opacity-70" />
                        </motion.div>
                      </SidebarMenuButton>
                    </CollapsibleTrigger>

                    {/* === CHILD MENU (ANAK) === */}
                    <AnimatePresence initial={false}>
                      {open && (
                        <CollapsibleContent asChild forceMount>
                          <motion.div
                            key="submenu"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.35,
                              ease: [0.4, 0, 0.2, 1],
                            }}
                            className="relative ml-5 mt-1 space-y-1 border-l-2 border-white pl-3"
                          >
                            {item.items?.map((subItem, idx) => {
                              const isActive = pathname === subItem.href;
                              return (
                                <SidebarMenuButton
                                  key={idx}
                                  asChild
                                  isActive={isActive}
                                  className={`flex items-center text-sm rounded-md px-2 py-1.5 transition-all duration-200
                                  ${isActive
                                      ? "bg-white text-black font-semibold"
                                      : "text-white hover:bg-white hover:text-black"
                                    }`}
                                >
                                  <Link
                                    href={subItem.href}
                                    className={cn(
                                      "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                                      "text-white hover:bg-white hover:text-black"
                                    )}
                                  >
                                    {subItem.icon && <subItem.icon className="w-4 h-4" />}
                                    <span>{subItem.title}</span>
                                  </Link>

                                </SidebarMenuButton>
                              );
                            })}
                          </motion.div>
                        </CollapsibleContent>
                      )}
                    </AnimatePresence>
                  </SidebarMenuItem>
                </Collapsible>
              );
            }

            // === MENU TANPA ANAK ===
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.title}
                  className={`rounded-md transition-all duration-300
                  ${pathname === item.href
                      ? "bg-white text-black font-semibold"
                      : "text-white hover:bg-white hover:text-black"
                    }`}
                >
                  <Link href={item.href}>
                    {item.icon && <item.icon className="w-4 h-4" />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
