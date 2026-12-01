import React, { useState, Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Briefcase,
  Layers,
  CheckCircle2,
  Users,
  BarChart3,
  ShieldCheck,
  Settings,
} from 'lucide-react'
import { GovernmentSidebar } from './GovernmentSidebar'
import { GovernmentHeader } from './GovernmentHeader'
import { PortalMobileDrawer } from '@/components/layout/PortalMobileDrawer'
import { CommandPalette } from '@/components/shared/CommandPalette'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { PageLoader } from '@/components/feedback/PageLoader'
import { ROUTES } from '@/constants/routes'

const GOV_DRAWER_ITEMS = [
  { label: 'Department Dashboard', path: ROUTES.GOVERNMENT.DASHBOARD, icon: LayoutDashboard },
  { label: 'Civic Schemes & Services', path: ROUTES.GOVERNMENT.SERVICES, icon: Briefcase },
  { label: 'Applications Ledger', path: ROUTES.GOVERNMENT.APPLICATIONS, icon: Layers },
  { label: 'Verification Desk', path: ROUTES.GOVERNMENT.VERIFICATION, icon: CheckCircle2 },
  { label: 'Citizen Case Records', path: ROUTES.GOVERNMENT.CITIZENS, icon: Users },
  { label: 'Pendency & SLA Reports', path: ROUTES.GOVERNMENT.REPORTS, icon: BarChart3 },
  { label: 'Official Audit Ledger', path: ROUTES.GOVERNMENT.AUDIT_LOG, icon: ShieldCheck },
  { label: 'Department Settings', path: ROUTES.GOVERNMENT.SETTINGS, icon: Settings },
]

export function GovernmentShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background flex">
      {/* Government Desktop Sovereign Sidebar */}
      <GovernmentSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <PortalMobileDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        portalBadge="GOV"
        subtitle="Department Secretariat"
        items={GOV_DRAWER_ITEMS}
      />

      {/* Main Official Working Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <GovernmentHeader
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

      {/* Sovereign Workspace-isolated Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        workspace="government"
      />
    </div>
  )
}
