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

// ============================
// Tipe Data
// ============================
export type NavOpdItem = {
  title: string;
  href?: string;
  icon?: LucideIcon;
  groupLabel?: string;
  items?: {
    title: string;
    href: string;
    icon?: LucideIcon;
  }[];
};

// ============================
// Komponen Utama
// ============================
export function Navopd({ items }: { items: NavOpdItem[] }) {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-4">
        
        {items.map((item, index) => {
          const hasSubmenu = item.items && item.items.length > 0;
          const Icon = item.icon;

          return (
            <div key={item.title + index} className="flex flex-col gap-1">
              
              {/* 🔥 UPDATE DISINI: WARNA PUTIH & HURUF NORMAL 🔥 */}
              {item.groupLabel && (
                <SidebarGroupLabel className="px-0 py-2 text-sm font-semibold text-white">
                  {item.groupLabel}
                </SidebarGroupLabel>
              )}

              <SidebarMenu>
                {/* ==== MENU DENGAN SUBMENU ==== */}
                {hasSubmenu ? (
                  (() => {
                    const isChildActive = item.items!.some(
                      (subItem) => pathname === subItem.href
                    );
                    const [open, setOpen] = React.useState(isChildActive);

                    return (
                      <Collapsible open={open} onOpenChange={setOpen}>
                        <SidebarMenuItem>
                          {/* Parent Menu */}
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton
                              className={`flex w-full items-center justify-between rounded-md transition-all duration-300 p-2
                              ${
                                isChildActive
                                  ? "bg-white text-black font-semibold shadow-md"
                                  : "text-white hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              <div className="flex items-center space-x-2">
                                {Icon && <Icon className="w-4 h-4" />}
                                <span>{item.title}</span>
                              </div>
                              <motion.div
                                animate={{ rotate: open ? 90 : 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <ChevronRight className="w-4 h-4 opacity-70" />
                              </motion.div>
                            </SidebarMenuButton>
                          </CollapsibleTrigger>

                          {/* Submenu */}
                          <AnimatePresence initial={false}>
                            {open && (
                              <CollapsibleContent asChild forceMount>
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3, ease: "easeInOut" }}
                                  className="overflow-hidden ml-6 mt-1 space-y-1 border-l-2 border-white pl-2"
                                >
                                  {item.items?.map((subItem, idx) => {
                                    const isActive = pathname === subItem.href;
                                    return (
                                      <SidebarMenuButton
                                        key={idx}
                                        asChild
                                        isActive={isActive}
                                        className={`flex items-center text-sm rounded-md px-3 py-2 transition-all duration-200
                                        ${
                                          isActive
                                            ? "bg-white text-black font-medium shadow-sm"
                                            : "text-white/80 hover:bg-white/10 hover:text-white"
                                        }`}
                                      >
                                        <Link href={subItem.href}>
                                          {subItem.icon && (
                                            <subItem.icon className="w-4 h-4 mr-2" />
                                          )}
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
                  })()
                ) : (
                  // ==== MENU TANPA SUBMENU ====
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      className={`rounded-md transition-all duration-300 p-2
                      ${
                        pathname === item.href
                          ? "bg-white text-black font-semibold"
                          : "text-white hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Link href={item.href!}>
                        {Icon && <Icon className="w-4 h-4 mr-2" />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
              </SidebarMenu>
            </div>
          );
        })}
      </SidebarGroupContent>
    </SidebarGroup>
  );
}