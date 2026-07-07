import { SidebarNav } from "@/components/shared/sidebar-nav"

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex flex-1">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  )
}
