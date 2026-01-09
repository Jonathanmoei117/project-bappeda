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
  // ========================================================
  // 1. MODE COLLAPSED (DROPDOWN / MINI SIDEBAR) - FINAL FIX V2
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
                  ? "bg-white text-black shadow-md hover:!bg-white hover:!text-black"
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
            {/* JUDUL MENU UTAMA */}
            {/* [UBAH] pl-2 jadi pl-0 (atau hapus class pl) agar teks mundur ke kiri */}
            <div className="relative mb-2 pl-0 border-b border-white/10 pb-2">
              <div className="text-[11px] font-extrabold text-white tracking-widest uppercase">
                {item.title}
              </div>
            </div>

            <div className="flex flex-col gap-1 pl-4">
              {item.items?.map((subItem, idx) => {
                const isActive = pathname === subItem.href;
                return (
                  <DropdownMenuItem key={idx} asChild className="focus:bg-transparent p-0 relative focus:outline-none">
                    <Link
                      href={subItem.href}
                      // Tetap pertahankan ml-3 agar tombol ada jarak dari garis L
                      className={`ml-3 group relative flex items-center text-sm rounded-md px-3 py-2 transition-all duration-200 overflow-visible focus:outline-none
                        
                        /* === GARIS KONEKTOR (L-SHAPE) === */
                        before:content-[''] 
                        before:absolute 
                        
                        /* POSISI: left -20px, lebar 20px */
                        before:left-[-20px] 
                        before:w-[20px] 
                        
                        /* LOGIKA TINGGI (CHAINING) */
                        ${idx === 0 
                           ? "before:top-[-12px] before:h-[32px]" 
                           : idx === 1
                             ? "before:top-[-56px] before:h-[76px]"
                             : "before:top-[-100px] before:h-[120px]"
                        }
                        
                        before:border-l-2 
                        before:border-b-2 
                        before:rounded-bl-lg
                        before:transition-all 
                        before:duration-300

                        ${isActive
                          ? "bg-white text-black font-bold shadow-md before:border-white hover:!bg-white hover:!text-black"
                          : "text-white bg-white/10 before:border-white/30 hover:!bg-white hover:!text-black hover:shadow-md hover:before:border-white"
                        }
                      `}
                    >
                      <div className="flex items-center gap-2 z-10">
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
  // 2. MODE EXPANDED (TAMPILAN UTAMA) - UPDATE DISINI
  // ========================================================
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            className={`flex w-full items-center justify-between rounded-md transition-all duration-300 p-2 z-10 relative
            ${isChildActive 
                ? "bg-white text-black font-semibold shadow-md hover:!bg-white hover:!text-black"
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
                      
                      before:content-[''] 
                      before:absolute 
                      
                      /* FIX ALIGNMENT PARENT ICON */
                      /* Geser garis vertikal jauh ke kiri (-36px) agar lurus dengan Icon Parent */
                      before:-left-[36px] 
                      
                      /* Perlebar garis horizontal (36px) agar nyambung kembali ke teks submenu */
                      before:w-[36px] 
                      
                      /* Posisi Vertikal & Tinggi (Tetap tinggi agar nyambung ke parent) */
                      before:top-[-73px]
                      before:h-[90px]
                      
                      before:border-l-2 
                      before:border-b-2 
                      before:rounded-bl-lg 
                      before:transition-all 
                      before:duration-300
                      
                      /* Penyesuaian khusus anak pertama (agar tidak tembus ke atas header) */
                      ${idx === 0 ? "before:top-[-62px] before:h-[82px]" : ""}
                      
                      ${isActive
                        ? "bg-white text-black font-medium shadow-sm before:border-white hover:!bg-white hover:!text-black"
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
                        ? "bg-white text-black font-semibold hover:!bg-white hover:!text-black"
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