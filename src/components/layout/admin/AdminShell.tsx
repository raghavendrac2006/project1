import React, { useState, Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  Landmark,
  Layers,
  Users,
  Shield,
  Settings,
} from 'lucide-react'
import { AdminSidebar } from './AdminSidebar'
import { AdminHeader } from './AdminHeader'
import { PortalMobileDrawer } from '@/components/layout/PortalMobileDrawer'
import { CommandPalette } from '@/components/shared/CommandPalette'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { PageLoader } from '@/components/feedback/PageLoader'
import { ROUTES } from '@/constants/routes'

const ADMIN_DRAWER_ITEMS = [
  { label: 'Control Console', path: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
  { label: 'Organizations', path: ROUTES.ADMIN.ORGANIZATIONS, icon: Building2 },
  { label: 'Government Nodes', path: ROUTES.ADMIN.GOVERNMENT, icon: Landmark },
  { label: 'Global Services', path: ROUTES.ADMIN.SERVICES, icon: Layers },
  { label: 'Citizen Directory', path: ROUTES.ADMIN.USERS, icon: Users },
  { label: 'Global Audit Log', path: ROUTES.ADMIN.AUDIT, icon: Shield },
  { label: 'Platform Settings', path: ROUTES.ADMIN.SETTINGS, icon: Settings },
]

export function AdminShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background flex">
      {/* Super Admin Desktop Sidebar */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <PortalMobileDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        portalBadge="ADMIN"
        subtitle="Super Admin Console"
        items={ADMIN_DRAWER_ITEMS}
      />

      {/* Main Administrative Working Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          onToggleMobileMenu={() => setMobileNavOpen(!mobileNavOpen)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-200">
          <Breadcrumbs />
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Global Administrative Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        workspace="admin"
      />
    </div>
  )
}
