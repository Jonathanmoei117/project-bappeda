"use client"

import { ChevronRight } from "lucide-react"
import Link from "next/link"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/app/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/app/ui/sidebar"
import * as React from "react"
import { usePathname } from "next/navigation"


export type NavItem = {
  title: string
  url: string
  icon?: React.ElementType
  groupLabel?: string // Properti ini opsional
  isActive?: boolean
  items?: {
    title: string
    url: string
    icon?: React.ElementType
  }[]
}


export function NavMain({ items }: { items: NavItem[] }) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item, index) => (
          <React.Fragment key={item.title + index}>
            {item.groupLabel && (
              <SidebarGroupLabel>
                {item.groupLabel}
              </SidebarGroupLabel>
            )}
            {!item.items || item.items.length === 0 ? (
              // Menu Tanpa Sub-item
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={item.title} isActive={pathname === item.url}>
                  <Link href={item.url}>
                    {item.icon && <item.icon className="size-4" />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : (
              // Menu Dengan Sub-item (Collapsible)
              <Collapsible
                asChild
                defaultOpen={item.isActive || item.items.some(sub => pathname === sub.url)}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                      {item.icon && <item.icon className="size-4" />}
                      <span>{item.title}</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                 <CollapsibleContent>
                  <SidebarMenuSub className="border-none ml-4 pl-0">
                    {item.items.map((subItem) => {
                      const isActive = pathname === subItem.url;

                      return (
                        <SidebarMenuSubItem key={subItem.title} className="list-none">
                          <SidebarMenuSubButton asChild className="p-0 hover:bg-transparent">
                            <Link
                              href={subItem.url}
                              className={`group relative flex items-center text-sm rounded-md px-3 py-2 transition-all duration-200 overflow-visible focus:outline-none ml-5
                              
                              /* === INDIKATOR TITIK (DOT) === */
                              before:content-[''] 
                              before:absolute 
                              before:left-[-14px]           /* Posisi titik di kiri */
                              before:top-1/2                /* Di tengah secara vertikal */
                              before:-translate-y-1/2       /* Koreksi centering vertikal */
                              before:w-1.5                  /* Lebar titik */
                              before:h-1.5                  /* Tinggi titik */
                              before:rounded-full           /* Membuat jadi bulat */
                              before:transition-all 
                              before:duration-300

                              /* === SKEMA WARNA: GRAY TO BLACK === */
                              ${isActive
                                ? "bg-gradient-to-r from-gray-200 to-gray-300 text-black font-bold shadow-sm before:bg-gray-600"
                                : "text-gray-500 bg-transparent before:bg-gray-300 hover:bg-gray-100 hover:text-black hover:before:bg-gray-600"
                              }`}
                            >
                              <div className="flex items-center gap-2 z-10">
                                {subItem.icon && (
                                  <subItem.icon 
                                    className={`w-4 h-4 shrink-0 transition-colors ${
                                      isActive ? "text-black" : "text-gray-400 group-hover:text-black"
                                    }`} 
                                  />
                                )}
                                <span className="whitespace-nowrap">{subItem.title}</span>
                              </div>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            )}
          </React.Fragment>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}