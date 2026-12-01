import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Shield,
  Lock,
  User as UserIcon,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Phone,
  Mail,
  KeyRound,
  ArrowRight,
  Sun,
  Moon,
  Home,
  UserPlus,
} from 'lucide-react'
import { loginSchema, type LoginFormData } from '@/schemas'
import { useAuth, useToast, useTheme } from '@/hooks'
import { ROUTES } from '@/constants/routes'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { authService } from '@/services/auth.service'
import { civicStorage } from '@/services/storage'
import { cn } from '@/lib/utils'

export function LoginPage() {
  const { theme, toggleTheme } = useTheme()
  const { login, verifyOtp, logout, isAuthenticated, user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [isLoading, setIsLoading] = useState(false)
  const [authMode, setAuthMode] = useState<'password' | 'phone_otp' | 'email_otp'>('password')

  // OTP Mode states (empty by default so users sign in explicitly)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otpEmail, setOtpEmail] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [dispatchedDemoOtp, setDispatchedDemoOtp] = useState('')
  const [countdown, setCountdown] = useState(30)

  const registeredAccounts = civicStorage.getCitizenAccounts()

  useEffect(() => {
    if (!otpSent || countdown <= 0) return
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(timer)
  }, [otpSent, countdown])

  const locationState = location.state as { from?: { pathname?: string } } | null
  const rawFrom = locationState?.from?.pathname
  const from =
    rawFrom &&
    !rawFrom.includes('/login') &&
    !rawFrom.includes('/register') &&
    !rawFrom.includes('/verify-otp')
      ? rawFrom
      : ROUTES.APP.DASHBOARD

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: false,
    },
  })

  const onSubmitPassword = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      const session = await login(data)
      toast.success(
        `Welcome, ${session.user.name}`,
        `Signed in to isolated workspace (${session.user.nationalId}).`
      )
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(
        'Authentication Failed',
        err instanceof Error ? err.message : 'Please check your CiviqID and password.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const channel = authMode === 'email_otp' ? 'email' : 'phone'
    const destination = channel === 'email' ? otpEmail.trim() : phoneNumber.trim()

    if (channel === 'phone' && destination.length !== 10) {
      toast.error('Invalid Mobile Number', 'Please enter a valid 10-digit registered mobile number.')
      return
    }
    if (channel === 'email' && !destination.includes('@')) {
      toast.error('Invalid Email Address', 'Please enter a valid registered email address.')
      return
    }

    setIsLoading(true)
    try {
      const res = await authService.sendLoginOtp(channel, destination)
      setDispatchedDemoOtp(res.demoOtp)
      setOtpCode('')
      setOtpSent(true)
      setCountdown(30)
      toast.info(
        'OTP Dispatched',
        `6-digit OTP sent to ${channel === 'phone' ? `+91 ${destination}` : destination} (Demo OTP: ${res.demoOtp})`
      )
    } catch (err) {
      toast.error(
        'Account Not Found',
        err instanceof Error ? err.message : 'No CiviqID found for these details.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otpCode.length !== 6) {
      toast.error('Invalid Code', 'Please enter the full 6-digit OTP.')
      return
    }
    setIsLoading(true)
    try {
      const session = await verifyOtp(otpCode)
      toast.success(
        'Identity Verified via OTP',
        `Welcome, ${session.user.name} (${session.user.nationalId}).`
      )
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(
        'Verification Error',
        err instanceof Error ? err.message : 'Incorrect OTP. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendLoginOtp = async () => {
    const channel = authMode === 'email_otp' ? 'email' : 'phone'
    const destination = channel === 'email' ? otpEmail.trim() : phoneNumber.trim()
    const res = await authService.resendOtp(destination)
    setDispatchedDemoOtp(res.code)
    setCountdown(30)
    toast.info('Code Resent', `New OTP dispatched (Demo OTP: ${res.code})`)
  }

  const handleFillAccount = (acc: (typeof registeredAccounts)[number]) => {
    setOtpSent(false)
    setOtpCode('')
    if (authMode === 'password') {
      setValue('identifier', acc.civiqId)
      setValue('password', acc.password)
    } else if (authMode === 'phone_otp') {
      setPhoneNumber(acc.phone)
    } else {
      setOtpEmail(acc.email)
    }
    toast.info('Account Selected', `Ready to sign in as ${acc.name} (${acc.civiqId}).`)
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left Column: Sovereign Identity Overview */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-card border-r border-border relative overflow-hidden civic-grid-pattern">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Link to={ROUTES.ROOT} className="inline-flex items-center gap-3.5 group">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/95 dark:bg-card/95 p-1.5 border border-border/70 shadow-md group-hover:scale-105 transition-transform shrink-0">
              <img src="/civiqone-icon.png" alt="CiviqOne" className="h-full w-full object-contain" />
            </div>
            <div>
              <span className="font-display text-2xl font-black tracking-tight text-foreground leading-none block">
                Civi<span className="text-[#E11D48]">Q</span>one
              </span>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mt-1">
                Sovereign Citizen Vault
              </p>
            </div>
          </Link>

          <div className="mt-20 max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 mb-6">
              <ShieldCheck className="w-3.5 h-3.5" />
              Individual CiviqID · Strict Privacy Isolation
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              Your Private Civic Identity. Protected Before Entry.
            </h1>
            <p className="text-base text-muted-foreground mt-4 leading-relaxed">
              Sign in with your personal CiviqID, Mobile OTP, or Email OTP. Every citizen&apos;s documents, identity credentials, and permissions are strictly isolated to their own vault.
            </p>

            <div className="mt-8 space-y-3">
              {[
                'Strict Citizen Authentication Required Before Data Access',
                'Create Your Personal CiviqID via Mobile OTP or Email OTP',
                '100% Isolated Personal Vault & Family Records per Citizen',
                'Every Org & Government Request Asks Your Permission First',
                'One-Click Consent Approval, Denial, or Instant Revocation',
              ].map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-sm font-medium text-foreground/90">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-8 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
          <span>Official Citizen Portal • DPDP Act 2023 Compliant</span>
          <span className="font-mono text-[11px]">Zero-Trust Privacy</span>
        </div>
      </div>

      {/* Right Column: Citizen Sign-In Card */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10 lg:p-14 relative">
        <div className="w-full max-w-md flex items-center justify-between pb-4 mb-2">
          <Link
            to={ROUTES.ROOT}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-medium shadow-sm transition-all"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-600" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        <div className="w-full max-w-md space-y-5">
          {isAuthenticated && user && (
            <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">
                  Signed in as {user.name}
                </p>
                <p className="text-[11px] font-mono text-primary truncate">{user.nationalId}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => navigate(ROUTES.APP.DASHBOARD)}
                  className="h-8 px-3 text-xs rounded-lg"
                >
                  Open Portal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await logout()
                    toast.info('Signed Out', 'You can now sign in with another CiviqID.')
                  }}
                  className="h-8 px-2.5 text-xs rounded-lg"
                >
                  Sign Out
                </Button>
              </div>
            </div>
          )}

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Citizen Portal Sign In
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Sign in with your CiviqID, Mobile OTP, or Email OTP
            </p>
          </div>

          {/* 3-Tab Auth Mode Switcher */}
          <div className="grid grid-cols-3 p-1 rounded-xl bg-muted border border-border gap-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode('password')
                setOtpSent(false)
              }}
              className={cn(
                'py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5',
                authMode === 'password'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>CiviqID</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('phone_otp')
                setOtpSent(false)
                setOtpCode('')
              }}
              className={cn(
                'py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5',
                authMode === 'phone_otp'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Mobile OTP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('email_otp')
                setOtpSent(false)
                setOtpCode('')
              }}
              className={cn(
                'py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5',
                authMode === 'email_otp'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email OTP</span>
            </button>
          </div>

          {/* Form Content */}
          {authMode === 'password' ? (
            <form onSubmit={handleSubmit(onSubmitPassword)} className="space-y-4">
              <Input
                label="CiviqID, Email, or Mobile Number"
                placeholder="CIV-2026-004281 or email@gov.in"
                leftIcon={<UserIcon className="w-4 h-4" />}
                error={errors.identifier?.message}
                {...register('identifier')}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Enter your citizen password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                {...register('password')}
              />

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                    {...register('rememberMe')}
                  />
                  <span className="text-muted-foreground hover:text-foreground">Remember session</span>
                </label>

                <Link
                  to={ROUTES.AUTH.FORGOT_PASSWORD}
                  className="font-semibold text-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <Button type="submit" size="lg" className="w-full text-sm font-semibold" isLoading={isLoading}>
                Verify &amp; Enter Citizen Portal
              </Button>
            </form>
          ) : !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {authMode === 'phone_otp' ? (
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Registered Mobile Number
                  </label>
                  <div className="flex rounded-xl border border-border bg-background focus-within:ring-2 focus-within:ring-primary overflow-hidden">
                    <span className="inline-flex items-center px-3 text-xs font-bold text-muted-foreground bg-muted/60 border-r border-border">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="9845012345"
                      className="flex-1 px-3 py-2.5 text-sm bg-transparent text-foreground focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <Input
                  label="Registered Email Address"
                  type="email"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="name@example.com"
                  leftIcon={<Mail className="w-4 h-4" />}
                />
              )}

              <Button type="submit" size="lg" className="w-full text-sm font-semibold" isLoading={isLoading}>
                Send 6-Digit Verification OTP <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Enter 6-Digit Verification Code
                  </label>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-[11px] font-bold text-primary hover:underline"
                  >
                    Change {authMode === 'email_otp' ? 'Email' : 'Mobile'}
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    autoFocus
                    className="w-full text-center tracking-[0.5em] text-lg font-mono py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <KeyRound className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1.5">
                  <span>
                    Sent to {authMode === 'email_otp' ? otpEmail : `+91 ${phoneNumber}`}
                  </span>
                  {dispatchedDemoOtp && (
                    <button
                      type="button"
                      onClick={() => setOtpCode(dispatchedDemoOtp)}
                      className="text-primary font-mono font-bold hover:underline"
                    >
                      Fill OTP: {dispatchedDemoOtp}
                    </button>
                  )}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full text-sm font-semibold" isLoading={isLoading}>
                Verify OTP &amp; Enter Portal
              </Button>

              <div className="text-center text-xs text-muted-foreground">
                Didn&apos;t receive code?{' '}
                <button
                  type="button"
                  disabled={countdown > 0}
                  onClick={handleResendLoginOtp}
                  className="font-bold text-primary hover:underline disabled:opacity-50"
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          {/* Create New CiviqID CTA */}
          <div className="p-3.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs">
              <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-foreground">New citizen without a CiviqID?</p>
                <p className="text-[11px] text-muted-foreground">Create yours via Mobile OTP or Email OTP</p>
              </div>
            </div>
            <Link
              to={ROUTES.AUTH.REGISTER}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-colors"
            >
              Create CiviqID
            </Link>
          </div>

          {/* Individual Citizen Accounts Quick-Fill (for testing isolated privacy) */}
          <div className="p-3.5 rounded-xl border border-border bg-card space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Registered Citizen Accounts (Isolated Vaults)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {registeredAccounts.map((acc) => (
                <button
                  key={acc.civiqId}
                  type="button"
                  onClick={() => handleFillAccount(acc)}
                  className="px-2.5 py-1.5 rounded-lg border border-border bg-muted/40 hover:border-primary/50 hover:bg-primary/5 text-left text-[11px] transition-colors"
                >
                  <span className="font-bold text-foreground block">{acc.name}</span>
                  <span className="font-mono text-[10px] text-primary">{acc.civiqId}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
