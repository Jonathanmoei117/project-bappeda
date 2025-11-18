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

export type NavOpdItem = {
  title: string;
  href?: string;
  icon?: LucideIcon;
  items?: {
    title: string;
    href: string;
    icon?: LucideIcon;
  }[];
};

export function Navopd({ items }: { items: NavOpdItem[] }) {
  const pathname = usePathname();

  // Buat array boolean untuk semua submenu
  const [openStates, setOpenStates] = React.useState<boolean[]>(
    items.map((item) =>
      item.items?.some((sub) => pathname === sub.href) ?? false
    )
  );

  const toggleOpen = (index: number) => {
    setOpenStates((prev) => {
      const updated = [...prev];
      updated[index] = !updated[index];
      return updated;
    });
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarGroupLabel>Standar pelayanan publik</SidebarGroupLabel>

        <SidebarMenu>
          {items.map((item, index) => {
            const hasSubmenu = item.items && item.items.length > 0;
            const Icon = item.icon;

            const open = openStates[index];

            /* ===== ITEM DENGAN SUBMENU ===== */
            if (hasSubmenu) {
              return (
                <Collapsible
                  key={item.title}
                  open={open}
                  onOpenChange={() => toggleOpen(index)}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        className={`flex w-full items-center justify-between rounded-md transition-all duration-300 ${
                          open
                            ? "bg-white text-black font-semibold"
                            : "text-white hover:bg-white hover:text-black"
                        }`}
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
                            transition={{ duration: 0.35 }}
                            className="relative ml-5 mt-1 space-y-1 border-l-2 border-white pl-3"
                          >
                            {item.items?.map((subItem, idx) => {
                              const isActive = pathname === subItem.href;

                              return (
                                <SidebarMenuButton
                                  key={idx}
                                  asChild
                                  isActive={isActive}
                                  className={`flex items-center text-sm rounded-md px-2 py-1.5 transition-all duration-200 ${
                                    isActive
                                      ? "bg-white text-black font-semibold"
                                      : "text-white hover:bg-white hover:text-black"
                                  }`}
                                >
                                  <Link href={subItem.href}>
                                    {subItem.icon && (
                                      <subItem.icon className="w-4 h-4" />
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
            }

            /* ===== ITEM TANPA SUBMENU ===== */
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.title}
                  className={`rounded-md transition-all duration-300 ${
                    pathname === item.href
                      ? "bg-white text-black font-semibold"
                      : "text-white hover:bg-white hover:text-black"
                  }`}
                >
                  <Link href={item.href!}>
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

