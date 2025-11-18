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

  // STATE untuk semua menu yang bisa dibuka
  const [openStates, setOpenStates] = React.useState<Record<string, boolean>>({});

  const toggleOpen = (key: string) => {
    setOpenStates((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Initialize open states based on active items
  React.useEffect(() => {
    const initialState: Record<string, boolean> = {};
    items.forEach((item) => {
      // Pastikan item.items ada sebelum mengaksesnya
      if (item.items && item.items.length > 0) {
        const isChildActive = item.items.some(
          (subItem) => pathname === subItem.href
        );
        initialState[item.title] = isChildActive;
      }
    });
    setOpenStates(initialState);
  }, [items, pathname]);

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarGroupLabel>Data Master</SidebarGroupLabel>

        <SidebarMenu>
          {items.map((item) => {
            const subItems = item.items;
            const hasSubMenu = subItems && subItems.length > 0;
            const Icon = item.icon;

            // Cek menggunakan variabel subItems
            if (hasSubMenu && subItems) {
              const isChildActive = subItems.some(
                (subItem) => pathname === subItem.href
              );

              const open = openStates[item.title] ?? false;

              return (
                <Collapsible
                  key={item.title}
                  open={open}
                  onOpenChange={() => toggleOpen(item.title)}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        className={cn(
                          "flex w-full items-center justify-between rounded-md px-3 py-2 transition-all duration-300",
                          isChildActive || open
                            ? "bg-white text-black font-semibold"
                            : "text-white hover:bg-white hover:text-black"
                        )}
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

                    <AnimatePresence initial={false}>
                      {open && (
                        <CollapsibleContent asChild forceMount>
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.35,
                              ease: [0.4, 0, 0.2, 1],
                            }}
                            className="relative ml-4 mt-1 space-y-1 border-l-2 border-gray-300 pl-3"
                          >
                            {/* Gunakan subItems (yang sudah pasti ada) untuk map */}
                            {subItems.map((subItem, idx) => {
                              const isActive = pathname === subItem.href;
                              const SubIcon = subItem.icon;

                              return (
                                <SidebarMenuButton
                                  key={idx}
                                  asChild
                                  isActive={isActive}
                                  className={cn(
                                    "flex items-center gap-2 text-sm rounded-md px-2 py-1.5 transition-all duration-200",
                                    isActive
                                      ? "bg-white text-black font-semibold"
                                      : "text-white hover:bg-white hover:text-black"
                                  )}
                                >
                                  <Link href={subItem.href}>
                                    {SubIcon && <SubIcon className="w-3 h-3" />}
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

            // MENU TANPA SUBMENU
            const isActive = pathname === item.href;
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  className={cn(
                    "rounded-md px-3 py-2 transition-all duration-300",
                    isActive
                      ? "bg-white text-black font-semibold"
                      : "text-white hover:bg-white hover:text-black"
                  )}
                >
                  <Link href={item.href}>
                    {Icon && <Icon className="w-4 h-4" />}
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