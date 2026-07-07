"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ClipboardList,
  CalendarClock,
  Boxes,
  History,
} from "lucide-react"

import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Monitoramento", icon: LayoutDashboard },
  { href: "/ordens", label: "Ordens de Venda", icon: ClipboardList },
  {
    href: "/agendamentos",
    label: "Central de Agendamento",
    icon: CalendarClock,
  },
  { href: "/cadastros/clientes", label: "Cadastros", icon: Boxes },
  { href: "/auditoria", label: "Auditoria", icon: History },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <nav className="bg-sidebar text-sidebar-foreground flex h-full w-60 shrink-0 flex-col gap-1 border-r p-4">
      <div className="mb-4 px-2 text-lg font-semibold">OVGS</div>
      {navItems.map(({ href, label, icon: Icon }) => {
        const isActive =
          href === "/" ? pathname === "/" : pathname.startsWith(href)

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
