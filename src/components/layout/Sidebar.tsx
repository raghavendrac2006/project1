import { useState, useEffect, useMemo } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  Home,
  Shield,
  FileText,
  Briefcase,
  Layers,
  CreditCard,
  Bot,
  Bell,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Lock,
  CheckSquare,
  Users,
  KeyRound,
  Sparkles,
  Database,
  Compass,
  LifeBuoy,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks'
import { actionService } from '@/services/action.service'
import { civicStorage } from '@/services/storage'
import { realtimeBus } from '@/services/eventBus'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
}

interface NavItemConfig {
  label: string
  path: string
  icon: typeof Home
  badge?: number
  isHighlighted?: boolean
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const { user } = useAuth()
  const [pendingActionsCount, setPendingActionsCount] = useState(0)
  const [pendingConsentCount, setPendingConsentCount] = useState(0)
  const [showMore, setShowMore] = useState(false)

  useEffect(() => {
    const refreshCounts = () => {
      actionService.getPendingCount().then(setPendingActionsCount).catch(() => {})
      const pendingConsents = civicStorage
        .getConsentRequests()
        .filter((r) => r.status === 'pending').length
      setPendingConsentCount(pendingConsents)
    }

    refreshCounts()

    const unsubAction = realtimeBus.subscribe('CITIZEN_ACTION_COMPLETED', refreshCounts)
    const unsubReq = realtimeBus.subscribe('ACCESS_REQUEST_CREATED', refreshCounts)
    const unsubGranted = realtimeBus.subscribe('CONSENT_GRANTED', refreshCounts)
    const unsubRevoked = realtimeBus.subscribe('CONSENT_REVOKED', refreshCounts)
    window.addEventListener('storage', refreshCounts)

    return () => {
      unsubAction()
      unsubReq()
      unsubGranted()
      unsubRevoked()
      window.removeEventListener('storage', refreshCounts)
    }
  }, [])

  const primaryItems = useMemo<NavItemConfig[]>(
    () => [
      { label: 'Home', path: ROUTES.APP.DASHBOARD, icon: Home },
      {
        label: 'To-Do & Requests',
        path: ROUTES.APP.ACTIONS,
        icon: CheckSquare,
        badge: pendingActionsCount > 0 ? pendingActionsCount : undefined,
      },
      { label: 'My Digital ID', path: ROUTES.APP.IDENTITY, icon: Shield },
      { label: 'My Documents', path: ROUTES.APP.DOCUMENTS, icon: FileText },
      { label: 'Services', path: ROUTES.APP.SERVICES, icon: Briefcase },
      { label: 'My Applications', path: ROUTES.APP.APPLICATIONS, icon: Layers },
      {
        label: 'Data Permissions',
        path: ROUTES.APP.PRIVACY,
        icon: Lock,
        badge: pendingConsentCount > 0 ? pendingConsentCount : undefined,
      },
      { label: 'Ask CiviqOne AI', path: ROUTES.APP.ASSISTANT, icon: Bot, isHighlighted: true },
    ],
    [pendingActionsCount, pendingConsentCount]
  )

  const secondaryItems = useMemo<NavItemConfig[]>(
    () => [
      { label: 'Notifications', path: ROUTES.APP.NOTIFICATIONS, icon: Bell },
      { label: 'Family Members', path: ROUTES.APP.FAMILY, icon: Users },
      { label: 'Bills & Payments', path: ROUTES.APP.PAYMENTS, icon: CreditCard },
      { label: 'Govt Benefits', path: ROUTES.APP.BENEFITS, icon: Sparkles },
      { label: 'Help & Support', path: ROUTES.APP.SUPPORT, icon: LifeBuoy },
      { label: 'Security & Devices', path: ROUTES.APP.SECURITY, icon: KeyRound },
      { label: 'Data Activity', path: ROUTES.APP.DATA_DASHBOARD, icon: Database },
      { label: 'Life Events Guide', path: ROUTES.APP.JOURNEY, icon: Compass },
      { label: 'Settings', path: ROUTES.APP.SETTINGS, icon: Settings },
    ],
    []
  )

  const renderNavItem = (item: NavItemConfig) => {
    const Icon = item.icon
    return (
      <NavLink
        key={item.path}
        to={item.path}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            'group flex items-center rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 relative',
            isActive
              ? 'bg-primary text-primary-foreground shadow-sm font-semibold'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            collapsed ? 'justify-center px-2' : 'gap-3'
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className={cn(
                'h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:scale-105',
                isActive
                  ? 'text-primary-foreground'
                  : item.isHighlighted
                  ? 'text-primary'
                  : 'text-muted-foreground group-hover:text-foreground'
              )}
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {item.badge !== undefined && !collapsed && (
              <span
                className={cn(
                  'ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                )}
              >
                {item.badge}
              </span>
            )}
            {item.badge !== undefined && collapsed && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-card" />
            )}
            {item.isHighlighted && !isActive && !collapsed && !item.badge && (
              <span className="ml-auto text-[9px] font-extrabold tracking-wider bg-primary/10 text-primary px-1.5 py-0.5 rounded-full border border-primary/20 uppercase">
                AI
              </span>
            )}
          </>
        )}
      </NavLink>
    )
  }

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col border-r border-border bg-card transition-[width] duration-200 ease-in-out select-none z-30 h-screen sticky top-0 gpu-accelerated',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-16 items-center border-b border-border/80 transition-all select-none',
          collapsed ? 'justify-center px-2 relative' : 'justify-between px-4'
        )}
      >
        <Link
          to={ROUTES.ROOT}
          className={cn('flex items-center group', collapsed ? 'justify-center' : 'gap-3 overflow-hidden')}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/95 dark:bg-card/95 p-1 border border-border/70 shadow-sm group-hover:scale-105 transition-transform">
            <img src="/civiqone-icon.png" alt="CiviQone" className="h-full w-full object-contain" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-display text-base font-black tracking-tight text-foreground block leading-none">
                Civi<span className="text-[#E11D48]">Q</span>one
              </span>
              <span className="text-[10px] font-medium text-muted-foreground mt-1 truncate">
                Citizen Portal
              </span>
            </div>
          )}
        </Link>

        <button
          onClick={onToggleCollapse}
          className={cn(
            'rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer',
            collapsed
              ? 'absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 bg-card shadow-md z-40'
              : 'h-7 w-7'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Simple Everyday Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto space-y-4">
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
              Daily Essentials
            </p>
          )}
          {primaryItems.map(renderNavItem)}
        </div>

        <div className="pt-2 border-t border-border/60 space-y-1">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => setShowMore((prev) => !prev)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <span>More & Account</span>
              <ChevronDown
                className={cn('w-3.5 h-3.5 transition-transform', showMore && 'rotate-180')}
              />
            </button>
          ) : null}

          {(showMore || collapsed) && (
            <div className="space-y-1">{secondaryItems.map(renderNavItem)}</div>
          )}
        </div>
      </nav>

      {/* Citizen Account Footer */}
      <div className="p-3 border-t border-border/80">
        <NavLink
          to={ROUTES.APP.IDENTITY}
          className={cn(
            'flex items-center rounded-xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all',
            collapsed ? 'p-2 justify-center' : 'p-2.5 gap-2.5'
          )}
        >
          <div className="h-8 w-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-foreground truncate">
                {user?.name || 'Citizen Account'}
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                {user?.verificationLevel || 'Verified CiviqID'}
              </span>
            </div>
          )}
        </NavLink>
      </div>
    </aside>
  )
}
