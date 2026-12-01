import React from 'react'
import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PortalDrawerItem {
  label: string
  path: string
  icon: React.ElementType
}

interface PortalMobileDrawerProps {
  open: boolean
  onClose: () => void
  portalBadge: string
  subtitle: string
  items: PortalDrawerItem[]
}

export function PortalMobileDrawer({
  open,
  onClose,
  portalBadge,
  subtitle,
  items,
}: PortalMobileDrawerProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-card border-r border-border shadow-2xl flex flex-col h-full animate-in slide-in-from-left duration-200">
        <div className="shrink-0 flex items-center justify-between p-4 border-b border-border bg-card">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/95 dark:bg-card/95 p-1 border border-border/70">
              <img src="/civiqone-icon.png" alt="CiviQone" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-black tracking-tight text-foreground">
                  Civi<span className="text-[#E11D48]">Q</span>one
                </span>
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-primary/15 text-primary uppercase">
                  {portalBadge}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground truncate mt-0.5">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal navigation"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
