import { useState, useEffect } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks'
import { civicStorage, type GovSessionData, type OrgSessionData } from '@/services/storage'
import { ROUTES } from '@/constants/routes'
import { Shield, Loader2, Lock, ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const [govSession, setGovSession] = useState<GovSessionData | null>(null)
  const [orgSession, setOrgSession] = useState<OrgSessionData | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setGovSession(civicStorage.getGovSession())
    setOrgSession(civicStorage.getOrgSession())
  }, [location.pathname])

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow mb-4 animate-pulse">
          <Shield className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          Verifying citizen security credentials...
        </div>
      </div>
    )
  }

  // RULE: Neither Organizations nor Government officials may enter a Citizen's personal portal without Citizen Login
  if (!isAuthenticated && (orgSession || govSession)) {
    const activeRoleLabel = orgSession
      ? `Organization member (${orgSession.member.name} · ${orgSession.organization.name})`
      : `Government officer (${govSession!.official.name} · ${govSession!.department.name})`

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
        <div className="max-w-md w-full p-6 sm:p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase tracking-widest text-purple-400 bg-purple-950/60 px-2.5 py-0.5 rounded border border-purple-800/60">
              Citizen Privacy &amp; Consent Wall
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight pt-1">
              Citizen Sign-In Required
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              You are currently signed in as a {activeRoleLabel}. Direct entry into an individual&apos;s Citizen Portal is prohibited. Request permission via your portal or sign in with your own CiviqID.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 text-left space-y-1">
            <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              Individual Data Sovereignty:
            </div>
            <p>
              Every citizen&apos;s documents, identity card, and applications are private. Organizations and government departments must request explicit permission from the citizen before accessing records.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="outline"
              onClick={() =>
                navigate(orgSession ? ROUTES.ORGANIZATION.DASHBOARD : ROUTES.GOVERNMENT.DASHBOARD)
              }
              className="flex-1 border-slate-700 text-slate-200 hover:bg-slate-800 text-xs h-10"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Return to {orgSession ? 'Org Portal' : 'Gov Desk'}
            </Button>
            <Button
              onClick={() => {
                civicStorage.clearOrgSession()
                civicStorage.clearGovSession()
                setOrgSession(null)
                setGovSession(null)
                navigate(ROUTES.AUTH.LOGIN)
              }}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs h-10"
            >
              Citizen Sign In <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Standard citizen authentication required before accessing any citizen data
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.AUTH.LOGIN} state={{ from: location }} replace />
  }

  return <>{children}</>
}
