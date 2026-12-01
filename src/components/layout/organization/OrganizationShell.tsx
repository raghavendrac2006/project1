import React, { useState, Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Briefcase,
  Layers,
  Lock,
  Users,
  Cpu,
  Scale,
  Star,
  FileText,
  ClipboardCheck,
  BrainCircuit,
  ShieldAlert,
  Code,
  Settings,
} from 'lucide-react'
import { OrganizationSidebar } from './OrganizationSidebar'
import { OrganizationHeader } from './OrganizationHeader'
import { PortalMobileDrawer } from '@/components/layout/PortalMobileDrawer'
import { CommandPalette } from '@/components/shared/CommandPalette'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { PageLoader } from '@/components/feedback/PageLoader'
import { ROUTES } from '@/constants/routes'

const ORG_DRAWER_ITEMS = [
  { label: 'Operational Dashboard', path: ROUTES.ORGANIZATION.DASHBOARD, icon: LayoutDashboard },
  { label: 'Service Management', path: ROUTES.ORGANIZATION.SERVICES, icon: Briefcase },
  { label: 'Applications Queue', path: ROUTES.ORGANIZATION.APPLICATIONS, icon: Layers },
  { label: 'Data Access Requests', path: ROUTES.ORGANIZATION.ACCESS_REQUESTS, icon: Lock },
  { label: 'Authorized Citizens', path: ROUTES.ORGANIZATION.CITIZENS, icon: Users },
  { label: 'Zero-Knowledge Studio', path: ROUTES.ORGANIZATION.ZKP_STUDIO, icon: Cpu },
  { label: 'DPDP Compliance', path: ROUTES.ORGANIZATION.COMPLIANCE, icon: Scale },
  { label: 'Trust Center', path: ROUTES.ORGANIZATION.TRUST, icon: Star },
  { label: 'Policy Engine', path: ROUTES.ORGANIZATION.POLICIES, icon: FileText },
  { label: 'Consent Receipts', path: ROUTES.ORGANIZATION.RECEIPTS, icon: ClipboardCheck },
  { label: 'Operational Intelligence', path: ROUTES.ORGANIZATION.INTELLIGENCE, icon: BrainCircuit },
  { label: 'Security Events', path: ROUTES.ORGANIZATION.SECURITY_EVENTS, icon: ShieldAlert },
  { label: 'Developers & Webhooks', path: ROUTES.ORGANIZATION.DEVELOPERS, icon: Code },
  { label: 'Settings', path: ROUTES.ORGANIZATION.SETTINGS, icon: Settings },
]

export function OrganizationShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background flex">
      {/* Organization Desktop Sidebar */}
      <OrganizationSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <PortalMobileDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        portalBadge="ORG"
        subtitle="Enterprise Gateway"
        items={ORG_DRAWER_ITEMS}
      />

      {/* Main Operational Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <OrganizationHeader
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

      {/* Workspace-isolated Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        workspace="organization"
      />
    </div>
  )
}
