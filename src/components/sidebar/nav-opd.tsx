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
  useSidebar, 
} from "@/app/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";

export type NavOpdItemType = {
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

function NavOpdSubMenu({ item }: { item: NavOpdItemType }) {
  const pathname = usePathname();
  const { state, isMobile } = useSidebar(); 
  const Icon = item.icon;
  
  const isChildActive = item.items?.some((subItem) => pathname === subItem.href) ?? false;
  const [open, setOpen] = React.useState(isChildActive);

  React.useEffect(() => {
    if (isChildActive) setOpen(true);
  }, [pathname, isChildActive]);

  // ========================================================
  // 1. MODE COLLAPSED (DROPDOWN)
  // ========================================================
  if (state === "collapsed" && !isMobile) {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              tooltip={item.title}
              className={`flex items-center justify-center rounded-md p-2 transition-all ${
                isChildActive 
                  ? "bg-white text-black shadow-md hover:!bg-white hover:!text-black" // [FIX] Kunci warna saat aktif
                  : "text-white hover:!bg-white hover:!text-black" 
              }`}
            >
              {Icon && <Icon className="w-4 h-4" />}
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent
            side="right"
            align="start"
            sideOffset={12}
            className="w-fit min-w-[220px] bg-[#001F33]/95 backdrop-blur-md border-white/10 text-white p-3 shadow-2xl rounded-xl overflow-visible"
          >
            <div className="relative mb-3">
              <div className="text-[10px] font-bold text-white/60 uppercase tracking-widest whitespace-nowrap">
                {item.title}
              </div>
            </div>

            <div className="flex flex-col gap-1 pl-6">
              {item.items?.map((subItem, idx) => {
                const isActive = pathname === subItem.href;
                return (
                  <DropdownMenuItem key={idx} asChild className="focus:bg-transparent p-0">
                    <Link
                      href={subItem.href}
                      className={`group relative flex items-center text-sm rounded-md px-3 py-2 transition-all duration-200 overflow-visible
                        
                        /* Garis Konektor (L) */
                        before:content-[''] before:absolute before:left-[-20px] before:w-[17px] before:border-l-2 before:border-b-2 before:rounded-bl-md
                        ${idx === 0 
                          ? "before:top-[50%] before:h-[20px] before:-translate-y-[20px]"
                          : "before:top-[50%] before:h-[60px] before:-translate-y-[60px]"
                        }

                        ${isActive
                          ? "bg-white text-black font-bold shadow-md before:border-white hover:!bg-white hover:!text-black" // [FIX] Kunci warna saat aktif
                          : "text-white bg-white/10 before:border-white/30 hover:!bg-white hover:!text-black hover:shadow-md hover:before:border-white"
                        }
                      `}
                    >
                      <div className="flex items-center gap-2">
                        {subItem.icon && (
                          <subItem.icon 
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isActive ? "text-black" : "text-white group-hover:text-black"
                            }`} 
                          />
                        )}
                        <span className="whitespace-nowrap">{subItem.title}</span>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    );
  }

  // ========================================================
  // 2. MODE EXPANDED (TAMPILAN UTAMA)
  // ========================================================
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            className={`flex w-full items-center justify-between rounded-md transition-all duration-300 p-2
            ${isChildActive 
                ? "bg-white text-black font-semibold shadow-md hover:!bg-white hover:!text-black" // [FIX] Kunci warna Parent saat aktif
                : "text-white hover:!bg-white hover:!text-black" 
            }`}
          >
            <div className="flex items-center space-x-2">
              {Icon && <Icon className="w-4 h-4" />}
              <span>{item.title}</span>
            </div>
            <motion.div animate={{ rotate: open ? 90 : 0 }}>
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
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden ml-4 mt-1 space-y-1 pl-9 group-data-[collapsible=icon]:hidden"
              >
                {item.items?.map((subItem, idx) => {
                  const isActive = pathname === subItem.href;
                  return (
                    <SidebarMenuButton
                      key={idx}
                      asChild
                      isActive={isActive}
                      className={`relative flex items-center text-sm rounded-md px-3 py-2 transition-all duration-200 overflow-visible
                      
                      before:content-[''] before:absolute before:-left-[24px] before:top-[-36px] before:w-[20px] before:h-[64px]
                      before:border-l-2 before:border-b-2 before:rounded-bl-lg before:transition-all before:duration-300
                      
                      ${isActive
                        ? "bg-white text-black font-medium shadow-sm before:border-white hover:!bg-white hover:!text-black" // [FIX] Kunci warna Child saat aktif
                        : "bg-gray-200/30 backdrop-blur-sm text-white/80 before:border-white/20 hover:!bg-white hover:!text-black hover:font-medium hover:before:border-white"
                      }`}
                    >
                      <Link href={subItem.href}>
                        {subItem.icon && <subItem.icon className="w-4 h-4 mr-2" />}
                        <span className="group-data-[collapsible=icon]:hidden">{subItem.title}</span>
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

// Navopd Utama
export function Navopd({ items }: { items: NavOpdItemType[] }) {
  const pathname = usePathname();
  const { state } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-4">
        {items.map((item, index) => {
          const hasSubmenu = item.items && item.items.length > 0;
          const Icon = item.icon;

          return (
            <div key={item.title + index} className="flex flex-col gap-1">
              {item.groupLabel && state === "expanded" && (
                <SidebarGroupLabel className="px-0 py-2 text-sm font-semibold text-white">
                  {item.groupLabel}
                </SidebarGroupLabel>
              )}

              <SidebarMenu>
                {hasSubmenu ? (
                  <NavOpdSubMenu item={item} />
                ) : (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip={state === "collapsed" ? item.title : undefined}
                      isActive={pathname === item.href}
                      className={`rounded-md transition-all duration-300 p-2
                      ${pathname === item.href 
                        ? "bg-white text-black font-semibold hover:!bg-white hover:!text-black" // [FIX] Kunci warna Menu Utama saat aktif
                        : "text-white hover:!bg-white hover:!text-black"
                      }`}
                    >
                      <Link href={item.href!}>
                        {Icon && <Icon className="w-4 h-4 mr-2" />}
                        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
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