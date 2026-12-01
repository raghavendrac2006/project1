import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  FileText,
  Layers,
  Users,
  Lock,
  ArrowRight,
  Bot,
  QrCode,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Sparkles,
  Check,
  X,
  Send,
  Clock,
} from 'lucide-react'
import { useAuth, useToast } from '@/hooks'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/Dialog'
import { civicStorage } from '@/services/storage'
import { consentService } from '@/services/consent.service'
import { ROUTES } from '@/constants/routes'
import { CiviqOneCard, type CiviqOneCardData } from '@/components/civiqone-card'
import type { ConsentRequest } from '@/types'

const QUICK_AI_QUESTIONS = [
  'Who can see my data?',
  'Track my applications',
  'What documents do I have?',
]

const FIELD_LABELS: Record<string, string> = {
  full_name: 'Full Name',
  date_of_birth: 'Date of Birth',
  phone_number: 'Phone Number',
  email: 'Email Address',
  address: 'Home Address',
  national_id: 'Digital ID',
  driving_license: 'Driving License',
  tax_records: 'Tax Records',
  income_bracket: 'Income Details',
  employment_status: 'Employment Info',
  health_records: 'Health Records',
}

export function DashboardPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [digitalIdModalOpen, setDigitalIdModalOpen] = useState(false)
  const [quickAiInput, setQuickAiInput] = useState('')
  const [busyConsentId, setBusyConsentId] = useState<string | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)

  const identity = useMemo(() => civicStorage.getIdentity(), [refreshTick])
  const documents = useMemo(() => civicStorage.getDocuments(), [refreshTick])
  const applications = useMemo(() => civicStorage.getApplications(), [refreshTick])
  const familyMembers = useMemo(() => civicStorage.getFamilyMembers(), [refreshTick])
  const consentRequests = useMemo(() => civicStorage.getConsentRequests(), [refreshTick])
  const accessGrants = useMemo(() => civicStorage.getAccessGrants(), [refreshTick])
  const services = useMemo(() => civicStorage.getServices(), [refreshTick])
  const payments = useMemo(() => civicStorage.getPayments(), [refreshTick])

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }, [])

  const pendingConsents = useMemo(
    () => consentRequests.filter((r) => r.status === 'pending'),
    [consentRequests]
  )

  const activeGrants = useMemo(
    () => accessGrants.filter((g) => g.status === 'active' || g.status === 'expiring_soon'),
    [accessGrants]
  )

  const actionRequiredApps = useMemo(
    () => applications.filter((a) => a.status === 'action_required'),
    [applications]
  )

  const expiringDocs = useMemo(
    () => documents.filter((d) => d.verificationStatus === 'expiring_soon' || d.verificationStatus === 'expired'),
    [documents]
  )

  const pendingPayments = useMemo(
    () => payments.filter((p) => p.status === 'pending' || p.status === 'overdue'),
    [payments]
  )

  const activeAppsCount = useMemo(
    () => applications.filter((a) => a.status !== 'completed' && a.status !== 'approved' && a.status !== 'rejected').length,
    [applications]
  )

  const displayName = user?.name || identity?.fullName || 'Citizen'
  const civiqId = identity?.nationalId || user?.nationalId || 'CIV-NEW'
  const maskedCiviqId = identity?.maskedNationalId || civiqId

  const popularServices = useMemo(() => {
    const highlighted = services.filter((s) => s.recommended || s.popular)
    return (highlighted.length >= 3 ? highlighted : services).slice(0, 3)
  }, [services])

  const cardData = useMemo<CiviqOneCardData>(
    () => ({
      displayName,
      maskedCitizenId: maskedCiviqId,
      rawCitizenId: civiqId,
      verificationStatus:
        identity?.status === 'verified' ||
        user?.verificationLevel?.toLowerCase().includes('verified') ||
        user?.verificationLevel?.includes('Level')
          ? 'verified'
          : 'pending',
      verificationReference: civiqId,
      lastVerifiedAt: identity?.issueDate || 'Verified Account',
      credentialCount: documents.length,
      activeShares: activeGrants.length,
      phoneVerified: Boolean(user?.phone),
      emailVerified: Boolean(user?.email),
      mfaEnabled: true,
    }),
    [displayName, maskedCiviqId, civiqId, user, identity, documents.length, activeGrants.length]
  )

  const handleApproveConsent = async (req: ConsentRequest) => {
    setBusyConsentId(req.id)
    try {
      await consentService.approveRequest(req.id, req.requestedFields, req.requestedDocuments || [])
      setRefreshTick((t) => t + 1)
      toast.success('Permission Approved', `${req.organizationName} can now access the approved details.`)
    } catch {
      toast.error('Could not approve request', 'Please try again.')
    } finally {
      setBusyConsentId(null)
    }
  }

  const handleDenyConsent = async (req: ConsentRequest) => {
    setBusyConsentId(req.id)
    try {
      await consentService.denyRequest(req.id)
      setRefreshTick((t) => t + 1)
      toast.info('Permission Denied', `${req.organizationName} was denied access to your details.`)
    } catch {
      toast.error('Could not deny request', 'Please try again.')
    } finally {
      setBusyConsentId(null)
    }
  }

  const handleQuickAiSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = quickAiInput.trim()
    if (!q) {
      navigate(ROUTES.APP.ASSISTANT)
      return
    }
    navigate(`${ROUTES.APP.ASSISTANT}?q=${encodeURIComponent(q)}`)
  }

  const formatAppStatus = (status: string) => {
    switch (status) {
      case 'action_required':
        return { label: 'Action Needed', variant: 'attention' as const }
      case 'approved':
      case 'completed':
        return { label: 'Completed', variant: 'verified' as const }
      case 'rejected':
        return { label: 'Rejected', variant: 'destructive' as const }
      default:
        return { label: 'In Progress', variant: 'pending' as const }
    }
  }

  const hasUrgentItems =
    pendingConsents.length > 0 || actionRequiredApps.length > 0 || expiringDocs.length > 0

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* 1. Simple, Friendly Welcome Banner */}
      <Card className="border-border/80 bg-gradient-to-r from-card via-card to-primary/[0.04]">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="verified" size="sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{user?.verificationLevel || 'Verified Account'}</span>
              </Badge>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-muted text-xs font-mono font-semibold text-foreground border border-border/60">
                CiviqID: {civiqId}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground tracking-tight">
              {greeting}, {displayName}
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Your personal home for government services, documents, applications, and privacy permissions. Your data is never shared without your approval.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button onClick={() => setDigitalIdModalOpen(true)} className="gap-2 rounded-xl">
              <QrCode className="w-4 h-4" />
              <span>Show My ID Card</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(ROUTES.APP.ASSISTANT)}
              className="gap-2 rounded-xl"
            >
              <Bot className="w-4 h-4 text-primary" />
              <span>Ask AI Help</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 2. Waiting for Your Decision (1-Click Permission Approvals + Alerts) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-bold text-foreground">
            {hasUrgentItems ? 'Waiting for Your Decision' : 'Your Daily Status'}
          </h2>
          {hasUrgentItems && (
            <button
              type="button"
              onClick={() => navigate(ROUTES.APP.ACTIONS)}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>See all tasks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {!hasUrgentItems ? (
          <Card className="border-emerald-500/25 bg-emerald-500/[0.04]">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">You are all caught up</p>
                  <p className="text-xs text-muted-foreground">
                    No organization or government department is waiting for permission right now.
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate(ROUTES.APP.SERVICES)}
                className="rounded-xl shrink-0"
              >
                Browse Services
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {pendingConsents.slice(0, 2).map((req) => (
              <Card key={req.id} className="border-primary/35 bg-primary/[0.03] flex flex-col">
                <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary" size="sm">Permission Request</Badge>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {req.durationDays} days access
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground">
                      {req.organizationName} asks to view your data
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Reason:</span> {req.purpose}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {req.requestedFields.map((field) => (
                        <span
                          key={field}
                          className="px-2 py-0.5 rounded-md bg-card border border-border text-[11px] text-foreground"
                        >
                          {FIELD_LABELS[field] || field.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
                    <Button
                      size="sm"
                      disabled={busyConsentId === req.id}
                      onClick={() => handleApproveConsent(req)}
                      className="flex-1 rounded-xl gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyConsentId === req.id}
                      onClick={() => handleDenyConsent(req)}
                      className="flex-1 rounded-xl gap-1.5 text-rose-600 hover:text-rose-700 border-rose-500/30 hover:bg-rose-500/10"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Deny</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {actionRequiredApps.slice(0, 1).map((app) => (
              <Card key={app.id} className="border-amber-500/35 bg-amber-500/[0.04] flex flex-col">
                <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="attention" size="sm">Application Needs Document</Badge>
                      <span className="text-xs font-mono text-muted-foreground">#{app.applicationNumber}</span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground">{app.serviceName}</h3>
                    <p className="text-xs text-muted-foreground">
                      {app.actionRequiredMessage || 'Please upload the requested document so your application can move forward.'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => navigate(ROUTES.APP.APPLICATION_DETAIL(app.id))}
                    className="w-full rounded-xl mt-auto"
                  >
                    Upload & Continue
                  </Button>
                </CardContent>
              </Card>
            ))}

            {pendingConsents.length === 0 && expiringDocs.slice(0, 1).map((doc) => (
              <Card key={doc.id} className="border-border bg-card flex flex-col">
                <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="warning" size="sm">Renewal Reminder</Badge>
                      <Clock className="w-4 h-4 text-amber-500" />
                    </div>
                    <h3 className="text-sm font-bold text-foreground">{doc.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {doc.expiryDate
                        ? `Expires on ${doc.expiryDate}. Renewing early avoids delays when applying for services.`
                        : 'This document is due for renewal soon.'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(ROUTES.APP.DOCUMENTS_EXPIRING)}
                    className="w-full rounded-xl mt-auto"
                  >
                    Check Renewal Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 3. What Would You Like To Do? (4 Clear Everyday Tiles) */}
      <section className="space-y-3">
        <h2 className="text-base font-display font-bold text-foreground">
          What would you like to do?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <Card
            onClick={() => navigate(ROUTES.APP.SERVICES)}
            className="cursor-pointer hover:border-primary/50 hover:shadow-elevation transition-all group"
          >
            <CardContent className="p-5 flex flex-col justify-between h-full gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  Apply for a Service
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Passport, Driving License, PAN, Certificates & more
                </p>
              </div>
            </CardContent>
          </Card>

          <Card
            onClick={() => navigate(ROUTES.APP.DOCUMENTS)}
            className="cursor-pointer hover:border-primary/50 hover:shadow-elevation transition-all group"
          >
            <CardContent className="p-5 flex flex-col justify-between h-full gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  My Documents ({documents.length})
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Keep Aadhaar, PAN, and certificates safe in one place
                </p>
              </div>
            </CardContent>
          </Card>

          <Card
            onClick={() => navigate(ROUTES.APP.APPLICATIONS)}
            className="cursor-pointer hover:border-primary/50 hover:shadow-elevation transition-all group"
          >
            <CardContent className="p-5 flex flex-col justify-between h-full gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  Track Applications ({activeAppsCount})
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  See live step-by-step status of what you applied for
                </p>
              </div>
            </CardContent>
          </Card>

          <Card
            onClick={() => navigate(ROUTES.APP.PRIVACY)}
            className="cursor-pointer hover:border-primary/50 hover:shadow-elevation transition-all group"
          >
            <CardContent className="p-5 flex flex-col justify-between h-full gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  Data Permissions ({activeGrants.length} active)
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {pendingConsents.length > 0
                    ? `${pendingConsents.length} request waiting for you`
                    : 'Choose which banks or offices can view your data'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 4. Clean 2-Column Overview: Applications + AI Help & Family */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: My Applications */}
        <Card className="lg:col-span-7 flex flex-col">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base font-display">My Applications</CardTitle>
              <CardDescription className="text-xs">
                Your recent requests and current progress
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(ROUTES.APP.APPLICATIONS)}
              className="text-xs text-primary gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </CardHeader>

          <CardContent className="space-y-3 flex-1">
            {applications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-3 bg-muted/20 h-full flex flex-col items-center justify-center">
                <p className="text-sm font-semibold text-foreground">No applications yet</p>
                <p className="text-xs text-muted-foreground max-w-sm">
                  When you apply for a license, certificate, or government scheme, you can track every step right here.
                </p>
                <Button size="sm" onClick={() => navigate(ROUTES.APP.SERVICES)} className="rounded-xl">
                  Explore Services
                </Button>
              </div>
            ) : (
              applications.slice(0, 3).map((app) => {
                const statusMeta = formatAppStatus(app.status)
                const pct = Math.round((app.currentStep / Math.max(app.totalSteps, 1)) * 100)
                return (
                  <div
                    key={app.id}
                    onClick={() => navigate(ROUTES.APP.APPLICATION_DETAIL(app.id))}
                    className="cursor-pointer rounded-xl border border-border/80 bg-muted/20 hover:bg-muted/40 hover:border-primary/40 p-4 transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={statusMeta.variant} size="sm">
                            {statusMeta.label}
                          </Badge>
                          <span className="text-[11px] font-mono text-muted-foreground">
                            #{app.applicationNumber}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-foreground mt-1.5">
                          {app.serviceName}
                        </h3>
                        <p className="text-xs text-muted-foreground">{app.department}</p>
                      </div>
                      <span className="text-xs font-semibold text-foreground shrink-0">
                        Step {app.currentStep} of {app.totalSteps}
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${app.status === 'action_required'
                          ? 'bg-amber-500'
                          : app.status === 'completed' || app.status === 'approved'
                            ? 'bg-emerald-500'
                            : 'bg-primary'
                          }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {app.actionRequiredMessage && (
                      <p className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span className="line-clamp-1">{app.actionRequiredMessage}</span>
                      </p>
                    )}
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Right: Quick AI Question Box + Family & Bills */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <Card className="border-primary/25 bg-gradient-to-br from-primary/[0.05] via-card to-card">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-display flex items-center gap-1.5">
                    <span>Ask CiviqOne AI</span>
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Get simple answers in 9 Indian languages
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleQuickAiSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={quickAiInput}
                  onChange={(e) => setQuickAiInput(e.target.value)}
                  placeholder="Ask e.g. 'How do I renew my license?'"
                  className="flex-1 h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
                />
                <Button type="submit" size="sm" className="h-9 px-3 rounded-xl shrink-0 gap-1">
                  <span>Ask</span>
                  <Send className="w-3 h-3" />
                </Button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_AI_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => navigate(`${ROUTES.APP.ASSISTANT}?q=${encodeURIComponent(q)}`)}
                    className="px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-primary/10 hover:border-primary/40 hover:text-primary text-[11px] font-medium text-foreground transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-display">Family & Payments</CardTitle>
              <CardDescription className="text-xs">
                Manage family accounts and pay service fees
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div
                onClick={() => navigate(ROUTES.APP.FAMILY)}
                className="cursor-pointer flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/20 hover:bg-muted/40 p-3.5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">Family Members</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {familyMembers.length > 0
                        ? `${familyMembers.length} family member${familyMembers.length === 1 ? '' : 's'} linked`
                        : 'Link spouse, children, or parents'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>

              <div
                onClick={() => navigate(ROUTES.APP.PAYMENTS)}
                className="cursor-pointer flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/20 hover:bg-muted/40 p-3.5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">Bills & Receipts</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {pendingPayments.length > 0
                        ? `${pendingPayments.length} pending payment${pendingPayments.length === 1 ? '' : 's'}`
                        : 'All paid • Download tax & fee receipts'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 5. Popular Citizen Services (Aligned equal-height cards) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-display font-bold text-foreground">
              Popular Services You Can Apply For
            </h2>
            <p className="text-xs text-muted-foreground">
              Your saved details are pre-filled automatically to save time
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(ROUTES.APP.SERVICES)}
            className="text-xs text-primary gap-1"
          >
            <span>See all services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {popularServices.map((service) => (
            <Card
              key={service.id}
              className="flex flex-col hover:border-primary/40 hover:shadow-elevation transition-all"
            >
              <CardContent className="p-5 flex flex-col flex-1 gap-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral" size="sm" className="capitalize text-[11px]">
                    {service.category.replace('_', ' ')}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-medium">
                    {service.processingTime}
                  </span>
                </div>

                <div className="space-y-1.5 flex-1">
                  <h3 className="text-sm font-bold text-foreground leading-snug">
                    {service.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="mt-auto pt-3.5 border-t border-border/60 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground font-medium">Fee</p>
                    <p className="text-sm font-bold text-foreground">
                      {service.governmentFee === 0 ? 'Free' : `₹${service.governmentFee}`}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => navigate(ROUTES.APP.SERVICE_DETAIL(service.id))}
                    className="rounded-xl shrink-0"
                  >
                    Apply Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Digital ID Card Modal */}
      <Dialog open={digitalIdModalOpen} onOpenChange={setDigitalIdModalOpen}>
        <DialogContent className="sm:max-w-[460px] bg-card border-border p-6 shadow-2xl">
          <DialogHeader className="mb-3">
            <DialogTitle className="text-lg font-display font-bold flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />
              <span>My CiviqOne Digital ID</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Click the card to flip between your ID summary and verification QR code.
            </DialogDescription>
          </DialogHeader>

          <CiviqOneCard
            data={cardData}
            onViewCredentials={() => {
              setDigitalIdModalOpen(false)
              navigate(ROUTES.APP.IDENTITY)
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
