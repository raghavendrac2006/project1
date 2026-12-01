import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { User, Mail, Phone, CreditCard, Lock, ArrowLeft, ShieldCheck } from 'lucide-react'
import { registerSchema, type RegisterFormData } from '@/schemas'
import { useAuth, useToast } from '@/hooks'
import { ROUTES } from '@/constants/routes'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export function RegisterPage() {
  const { register: registerCitizen } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      otpChannel: 'phone',
      nationalId: '',
      password: '',
      confirmPassword: '',
      consentTerms: true,
    },
  })

  const otpChannel = watch('otpChannel')

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    try {
      const res = await registerCitizen(data)
      toast.success(
        'Verification Code Sent',
        `6-digit OTP sent to ${res.channel === 'email' ? res.destination : `+91 ${res.destination}`} (Demo OTP: ${res.demoOtp})`
      )
      navigate(ROUTES.AUTH.VERIFY_OTP, {
        state: {
          channel: res.channel,
          destination: res.destination,
          demoOtp: res.demoOtp,
          fullName: data.fullName,
        },
      })
    } catch (err) {
      toast.error('Registration Failed', err instanceof Error ? err.message : 'Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-background">
      <div className="w-full max-w-xl space-y-6">
        <Link
          to={ROUTES.AUTH.LOGIN}
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Citizen Sign In
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-elevation">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/95 dark:bg-card/95 border border-border/80 shadow-sm p-1.5 shrink-0">
              <img src="/civiqone-icon.png" alt="CiviQone" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-foreground">
                Create Your Sovereign CiviqID
              </h1>
              <p className="text-xs text-muted-foreground">
                Verify via Mobile OTP or Email OTP to issue your personal CiviqID &amp; private vault
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Legal Name"
                placeholder="e.g. Priya Nair"
                leftIcon={<User className="w-4 h-4" />}
                error={errors.fullName?.message}
                {...register('fullName')}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="priya@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Mobile Number (10 Digits)"
                placeholder="9876543210"
                leftIcon={<Phone className="w-4 h-4" />}
                error={errors.phone?.message}
                {...register('phone')}
              />

              <Input
                label="National Reference ID (Optional)"
                placeholder="XXXX-XXXX-XXXX (Optional)"
                leftIcon={<CreditCard className="w-4 h-4" />}
                error={errors.nationalId?.message}
                {...register('nationalId')}
              />
            </div>

            {/* OTP Verification Channel Selection */}
            <div>
              <label className="block text-xs font-semibold text-foreground mb-2">
                Verify &amp; Issue CiviqID Using
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue('otpChannel', 'phone')}
                  className={cn(
                    'p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all',
                    otpChannel === 'phone'
                      ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/30'
                      : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <p className="text-xs font-bold">Mobile Number OTP</p>
                    <p className="text-[10px] opacity-80">6-digit SMS code</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setValue('otpChannel', 'email')}
                  className={cn(
                    'p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all',
                    otpChannel === 'email'
                      ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/30'
                      : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <p className="text-xs font-bold">Email OTP</p>
                    <p className="text-[10px] opacity-80">6-digit email code</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Create Password"
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-start gap-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Your data vault is completely isolated. No organization or government department can access your records without your explicit permission.
              </span>
            </div>

            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4 mt-0.5"
                  {...register('consentTerms')}
                />
                <span className="text-xs text-muted-foreground leading-relaxed">
                  I solemnly declare that the credentials provided belong to me and consent to creating an isolated CiviqID profile under the Citizen Data Charter.
                </span>
              </label>
              {errors.consentTerms && (
                <p className="text-xs text-destructive mt-1 font-medium">
                  {errors.consentTerms.message}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full text-sm font-semibold mt-4" isLoading={isLoading}>
              Send {otpChannel === 'email' ? 'Email' : 'Mobile'} OTP &amp; Generate CiviqID
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-muted-foreground border-t border-border/60 pt-4">
            Already have a CiviqID?{' '}
            <Link to={ROUTES.AUTH.LOGIN} className="font-bold text-primary hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
