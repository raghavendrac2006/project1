import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import {
  X,
  Shield,
  Home,
  FileText,
  Briefcase,
  Layers,
  CreditCard,
  Bot,
  Bell,
  Settings,
  ShieldCheck,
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

interface MobileNavProps {
  open: boolean
  onClose: () => void
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const { user } = useAuth()
  const [pendingActionsCount, setPendingActionsCount] = useState(0)
  const [pendingConsentCount, setPendingConsentCount] = useState(0)

  useEffect(() => {
    const refresh = () => {
      actionService.getPendingCount().then(setPendingActionsCount).catch(() => {})
      setPendingConsentCount(
        civicStorage.getConsentRequests().filter((r) => r.status === 'pending').length
      )
    }
    refresh()
    const u1 = realtimeBus.subscribe('CITIZEN_ACTION_COMPLETED', refresh)
    const u2 = realtimeBus.subscribe('ACCESS_REQUEST_CREATED', refresh)
    const u3 = realtimeBus.subscribe('CONSENT_GRANTED', refresh)
    const u4 = realtimeBus.subscribe('CONSENT_REVOKED', refresh)
    return () => {
      u1()
      u2()
      u3()
      u4()
    }
  }, [open])

  const primaryItems = [
    { label: 'Home', path: ROUTES.APP.DASHBOARD, icon: Home },
    { label: 'To-Do & Requests', path: ROUTES.APP.ACTIONS, icon: CheckSquare, badge: pendingActionsCount || undefined },
    { label: 'My Digital ID', path: ROUTES.APP.IDENTITY, icon: Shield },
    { label: 'My Documents', path: ROUTES.APP.DOCUMENTS, icon: FileText },
    { label: 'Services', path: ROUTES.APP.SERVICES, icon: Briefcase },
    { label: 'My Applications', path: ROUTES.APP.APPLICATIONS, icon: Layers },
    { label: 'Data Permissions', path: ROUTES.APP.PRIVACY, icon: Lock, badge: pendingConsentCount || undefined },
    { label: 'Ask CiviqOne AI', path: ROUTES.APP.ASSISTANT, icon: Bot, isHighlighted: true },
  ]

  const moreItems = [
    { label: 'Notifications', path: ROUTES.APP.NOTIFICATIONS, icon: Bell },
    { label: 'Family Members', path: ROUTES.APP.FAMILY, icon: Users },
    { label: 'Bills & Payments', path: ROUTES.APP.PAYMENTS, icon: CreditCard },
    { label: 'Govt Benefits', path: ROUTES.APP.BENEFITS, icon: Sparkles },
    { label: 'Help & Support', path: ROUTES.APP.SUPPORT, icon: LifeBuoy },
    { label: 'Security & Devices', path: ROUTES.APP.SECURITY, icon: KeyRound },
    { label: 'Data Activity', path: ROUTES.APP.DATA_DASHBOARD, icon: Database },
    { label: 'Life Events Guide', path: ROUTES.APP.JOURNEY, icon: Compass },
    { label: 'Settings', path: ROUTES.APP.SETTINGS, icon: Settings },
  ]

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-card border-r border-border shadow-2xl flex flex-col h-full animate-in slide-in-from-left duration-200">
        <div className="shrink-0 flex items-center justify-between p-4 border-b border-border bg-card/95 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/90 dark:bg-card/90 p-1 border border-border/70 shadow-sm">
              <img src="/civiqone-icon.png" alt="CiviqOne" className="h-full w-full object-contain" />
            </div>
            <div>
              <span className="font-display text-base font-black text-foreground tracking-tight leading-none block">
                Civi<span className="text-[#E11D48]">Q</span>one
              </span>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">
                Citizen Portal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 overscroll-contain">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Daily Essentials
            </p>
            {primaryItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[42px]',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm font-semibold'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {'badge' in item && item.badge ? (
                    <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                      {item.badge}
                    </span>
                  ) : item.isHighlighted ? (
                    <span className="ml-auto text-[9px] font-black uppercase bg-primary/15 text-primary px-2 py-0.5 rounded-full border border-primary/20">
                      AI
                    </span>
                  ) : null}
                </NavLink>
              )
            })}
          </div>

          <div className="pt-3 border-t border-border/70 space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              More & Account
            </p>
            {moreItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[40px]',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm font-semibold'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>

        <div className="shrink-0 p-4 border-t border-border bg-card/95 backdrop-blur-sm">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted/60 border border-border/60">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-foreground truncate">{user?.name || 'Citizen'}</p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                {user?.verificationLevel || 'Verified CiviqID'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
