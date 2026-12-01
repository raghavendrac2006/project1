import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  Search,
  Moon,
  Sun,
  LogOut,
  Landmark,
  ShieldCheck,
  Lock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { useTheme } from '@/hooks'
import { ROUTES } from '@/constants/routes'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { civicStorage } from '@/services/storage'
import { governmentService } from '@/services/government.service'

interface GovernmentHeaderProps {
  onToggleMobileMenu: () => void
  onOpenCommandPalette: () => void
}

export function GovernmentHeader({ onToggleMobileMenu, onOpenCommandPalette }: GovernmentHeaderProps) {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const session = civicStorage.getGovSession()

  const handleLogout = async () => {
    await governmentService.logout()
    navigate(ROUTES.GOVERNMENT.LOGIN)
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-card/85 backdrop-blur-md px-4 sm:px-6 transition-colors">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onToggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </Button>

        {/* Isolated Government Search */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2.5 h-10 w-48 sm:w-72 lg:w-96 px-3.5 rounded-xl border border-input bg-muted/40 hover:bg-muted/70 text-xs text-muted-foreground transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-ring group"
        >
          <Search className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          <span className="truncate">Search schemes, case dossiers, verification...</span>
          <span className="ml-auto hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-background border border-border/80 rounded text-muted-foreground">
            ⌘K
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {/* Isolated Department Access Status (Directed by Super Admin) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/15 text-blue-700 dark:text-blue-300 transition-colors text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              title="Isolated Department Access Scope (Directed by Super Admin)"
            >
              <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="font-mono">
                {session?.jurisdictionContext?.code ? `${session.jurisdictionContext.code} · ` : ''}
                {session?.department.code || 'GOV-DESK'}
              </span>
              <span className="hidden xl:inline text-[11px] text-muted-foreground font-normal truncate max-w-[180px]">
                · {session?.jurisdictionContext?.name || session?.department.name}
              </span>
              <span
                className={`hidden sm:inline-block w-1.5 h-1.5 rounded-full ${
                  session?.department.accessStatus === 'restricted' ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-2">
            <DropdownMenuLabel className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">Isolated Department Desk</span>
                <Badge
                  variant="outline"
                  className={
                    session?.department.accessStatus === 'restricted'
                      ? 'text-[9px] text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10'
                      : 'text-[9px] text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                  }
                >
                  {session?.department.accessStatus === 'restricted' ? 'Restricted Mode' : 'Active Access'}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground font-normal mt-0.5 truncate">
                {session?.jurisdictionContext ? `${session.jurisdictionContext.name} · ` : ''}
                {session?.department.name}
              </p>
              {session?.jurisdictionContext && (
                <p className="text-[10px] text-blue-600 dark:text-blue-400 font-medium mt-0.5 truncate">
                  {session.jurisdictionContext.portalName} ({session.jurisdictionContext.level})
                </p>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-2 space-y-1.5 text-[11px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Authorized Desk Capabilities
              </p>
              {[
                { label: 'Gazette New Schemes', allowed: session?.department.permissions?.canGazetteServices !== false },
                { label: 'Endorse Applications', allowed: session?.department.permissions?.canEndorseApplications !== false },
                { label: 'Verify Citizen Biometrics', allowed: session?.department.permissions?.canVerifyBiometrics !== false },
                { label: 'Export SLA Reports', allowed: session?.department.permissions?.canExportReports !== false },
              ].map((perm) => (
                <div key={perm.label} className="flex items-center justify-between">
                  <span className="text-foreground/90">{perm.label}</span>
                  {perm.allowed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                  )}
                </div>
              ))}
              <p className="text-[10px] text-muted-foreground pt-1.5 border-t border-border/60">
                Cross-department switching is disabled. Sign out to log into a different ministry.
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-2"
            >
              <Landmark className="w-3.5 h-3.5" />
              Sign Out to Switch Department
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-muted-foreground hover:text-foreground"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </Button>

        <div className="h-5 w-px bg-border/80 mx-1 hidden sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 p-1 rounded-full hover:bg-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-ring">
              <Avatar className="h-8 w-8">
                <AvatarImage src={session?.official.avatar} alt={session?.official.name || 'Officer'} />
                <AvatarFallback>{session?.official.name?.slice(0, 2) || 'GO'}</AvatarFallback>
              </Avatar>
              <div className="text-left hidden lg:block pr-1">
                <p className="text-xs font-bold text-foreground leading-none">{session?.official.name || 'Rajiv Patel'}</p>
                <p className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold mt-0.5">
                  {session?.official.role || 'COMMISSIONER'}
                </p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              <p className="text-xs font-bold text-foreground">{session?.official.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">{session?.official.email}</p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 truncate">
                {session?.department.name}
              </p>
              <div className="mt-1.5 flex items-center gap-1 text-[10px] font-mono text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3" />
                Badge: {session?.official.badgeId}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate(ROUTES.GOVERNMENT.SERVICES)} className="cursor-pointer text-xs">
              {session?.department.code} Services Catalog
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(ROUTES.GOVERNMENT.REPORTS)} className="cursor-pointer text-xs">
              Department Reports
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(ROUTES.GOVERNMENT.SETTINGS)} className="cursor-pointer text-xs">
              Cryptographic Officer Keys
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-rose-600 dark:text-rose-400 cursor-pointer text-xs">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out of Government Portal
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
