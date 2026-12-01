import { civicStorage } from './storage'
import { apiClient } from './apiClient'
import type { LoginFormData, RegisterFormData } from '@/schemas'
import type { User } from '@/types'

export interface AuthSession {
  user: User
  token: string
}

const PENDING_OTP_KEY = 'civiqone_pending_otp_v1'
const PENDING_REG_KEY = 'civiqone_pending_reg_v1'

interface PendingOtpChallenge {
  mode: 'login' | 'register'
  channel: 'phone' | 'email'
  destination: string
  civiqId?: string
  code: string
  expiresAt: number
}

interface PendingRegistration {
  fullName: string
  email: string
  phone: string
  password: string
  nationalId?: string
  otpChannel: 'phone' | 'email'
  code: string
  expiresAt: number
}

function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 899999))
}

function mapBackendUser(res: any, storedUser?: User | null): User {
  const isCitizen = !res.role || res.role.toUpperCase() === 'CITIZEN'
  return {
    id: res.id || res.user_id || storedUser?.id || 'usr_demo',
    name: res.full_name || res.name || storedUser?.name || (isCitizen ? 'Rajesh Sharma' : 'Officer'),
    email: res.email || storedUser?.email || 'rajesh.sharma@civicmail.gov.in',
    phone: res.phone || storedUser?.phone || '9845012345',
    avatar: storedUser?.avatar || '',
    nationalId: res.civic_one_id || storedUser?.nationalId || 'CIV-2026-004281',
    verificationLevel: storedUser?.verificationLevel || 'Level 3 - Biometric Sovereign',
    state: storedUser?.state || 'Karnataka',
    city: storedUser?.city || 'Bengaluru',
    pincode: storedUser?.pincode || '560001',
    memberSince: res.created_at || storedUser?.memberSince || '2026-01-15',
    securityScore: storedUser?.securityScore || 98,
  }
}

export const authService = {
  async getSession(): Promise<AuthSession | null> {
    const token = civicStorage.getAuthToken()
    if (!token) return null

    try {
      const res = await apiClient.get<any>(
        '/auth/me',
        () => {
          const user = civicStorage.getUser()
          return { user, token }
        }
      )

      if (!res) {
        const user = civicStorage.getUser()
        return { user, token }
      }
      const storedUser = civicStorage.getUser()
      const user = res.user || (res.id ? mapBackendUser(res, storedUser) : storedUser)
      if (user) civicStorage.saveUser(user)
      return { user, token }
    } catch {
      const user = civicStorage.getUser()
      return { user, token }
    }
  },

  async login(data: LoginFormData): Promise<AuthSession> {
    const identifier = ((data as any).email || data.identifier || '').trim()
    const account = civicStorage.findCitizenAccount(identifier)

    if (!account) {
      throw new Error(
        'No CiviqID found for these credentials. Please create your CiviqID using Mobile or Email OTP.'
      )
    }

    if (account.password !== data.password) {
      throw new Error('Incorrect password. Please verify your password or sign in using Mobile/Email OTP.')
    }

    // Clear conflicting workspace sessions and switch active citizen namespace
    civicStorage.clearOrgSession()
    civicStorage.clearGovSession()
    civicStorage.clearAdminSession()
    civicStorage.setActiveCitizenId(account.civiqId)

    const createLocalSession = (): AuthSession => {
      const user = civicStorage.getUser()
      const token = `civiqone_sec_v2_${account.civiqId.toUpperCase()}_${Date.now()}`
      civicStorage.setAuthToken(token)
      return { user, token }
    }

    try {
      const res = await apiClient.post<any>(
        '/auth/login',
        {
          username: identifier,
          identifier,
          email: account.email,
          password: data.password,
        },
        () => createLocalSession()
      )

      if (res && (res.access_token || res.token)) {
        const token = res.access_token || res.token
        civicStorage.setAuthToken(token)
        const user = res.user ? res.user : mapBackendUser(res, civicStorage.getUser())
        civicStorage.saveUser(user)
        return { user, token }
      }

      return createLocalSession()
    } catch {
      return createLocalSession()
    }
  },

  async sendLoginOtp(
    channel: 'phone' | 'email',
    destination: string
  ): Promise<{ civiqId: string; name: string; demoOtp: string }> {
    await new Promise((r) => setTimeout(r, 400))
    const account = civicStorage.findCitizenAccount(destination)
    if (!account) {
      throw new Error(
        `No CiviqID registered with this ${channel === 'phone' ? 'mobile number' : 'email address'}. Create your CiviqID first.`
      )
    }

    const code = generateSixDigitOtp()
    // Clear any abandoned registration challenge so verifyOtp resolves cleanly to login OTP
    sessionStorage.removeItem(PENDING_REG_KEY)
    const challenge: PendingOtpChallenge = {
      mode: 'login',
      channel,
      destination: destination.trim(),
      civiqId: account.civiqId,
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    }
    sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(challenge))
    return { civiqId: account.civiqId, name: account.name, demoOtp: code }
  },

  async register(
    data: RegisterFormData
  ): Promise<{
    pendingVerification: boolean
    channel: 'phone' | 'email'
    destination: string
    demoOtp: string
  }> {
    const channel: 'phone' | 'email' = data.otpChannel === 'email' ? 'email' : 'phone'
    const existingByEmail = civicStorage.findCitizenAccount(data.email)
    const existingByPhone = civicStorage.findCitizenAccount(data.phone)
    if (existingByEmail || existingByPhone) {
      const existing = existingByEmail || existingByPhone
      throw new Error(
        `A CiviqID (${existing!.civiqId}) is already registered with this email or mobile number. Please sign in.`
      )
    }

    const code = generateSixDigitOtp()
    const pendingReg: PendingRegistration = {
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      password: data.password,
      nationalId: data.nationalId?.trim() || undefined,
      otpChannel: channel,
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
    }
    sessionStorage.setItem(PENDING_REG_KEY, JSON.stringify(pendingReg))

    const destination = channel === 'email' ? data.email.trim() : data.phone.trim()
    return {
      pendingVerification: true,
      channel,
      destination,
      demoOtp: code,
    }
  },

  getPendingRegistrationInfo(): {
    channel: 'phone' | 'email'
    destination: string
    demoOtp: string
    fullName: string
  } | null {
    try {
      const raw = sessionStorage.getItem(PENDING_REG_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as PendingRegistration
      return {
        channel: parsed.otpChannel,
        destination: parsed.otpChannel === 'email' ? parsed.email : parsed.phone,
        demoOtp: parsed.code,
        fullName: parsed.fullName,
      }
    } catch {
      return null
    }
  },

  async verifyOtp(otp: string): Promise<AuthSession> {
    const cleanOtp = otp.trim()
    if (!/^\d{6}$/.test(cleanOtp)) {
      throw new Error('Please enter a valid 6-digit verification code.')
    }

    // 1. Registration OTP completion -> Mints new unique CiviqID
    const pendingRegRaw = sessionStorage.getItem(PENDING_REG_KEY)
    if (pendingRegRaw) {
      const pendingReg = JSON.parse(pendingRegRaw) as PendingRegistration
      if (Date.now() > pendingReg.expiresAt) {
        throw new Error('Verification code expired. Please request a new code.')
      }
      if (cleanOtp !== pendingReg.code) {
        throw new Error('Incorrect OTP code. Please enter the 6-digit code sent to your device.')
      }

      const newAccount = civicStorage.registerCitizenAccount({
        name: pendingReg.fullName,
        email: pendingReg.email,
        phone: pendingReg.phone,
        password: pendingReg.password,
        nationalIdRef: pendingReg.nationalId,
        verificationMethod: pendingReg.otpChannel === 'email' ? 'email_otp' : 'mobile_otp',
      })

      sessionStorage.removeItem(PENDING_REG_KEY)
      civicStorage.clearOrgSession()
      civicStorage.clearGovSession()
      civicStorage.clearAdminSession()
      civicStorage.setActiveCitizenId(newAccount.civiqId)

      const user = civicStorage.getUser()
      const token = `civiqone_sec_v2_${newAccount.civiqId.toUpperCase()}_otp_${Date.now()}`
      civicStorage.setAuthToken(token)
      return { user, token }
    }

    // 2. Login OTP completion
    const pendingOtpRaw = sessionStorage.getItem(PENDING_OTP_KEY)
    if (pendingOtpRaw) {
      const challenge = JSON.parse(pendingOtpRaw) as PendingOtpChallenge
      if (Date.now() > challenge.expiresAt) {
        throw new Error('OTP expired. Please request a new verification code.')
      }
      if (cleanOtp !== challenge.code) {
        throw new Error('Incorrect verification code. Please check the 6-digit OTP.')
      }

      sessionStorage.removeItem(PENDING_OTP_KEY)
      civicStorage.clearOrgSession()
      civicStorage.clearGovSession()
      civicStorage.clearAdminSession()
      if (challenge.civiqId) {
        civicStorage.setActiveCitizenId(challenge.civiqId)
      }

      const user = civicStorage.getUser()
      const token = `civiqone_sec_v2_${user.nationalId.toUpperCase()}_otp_${Date.now()}`
      civicStorage.setAuthToken(token)
      return { user, token }
    }

    throw new Error('No active OTP session found. Please request a new OTP.')
  },

  async resendOtp(identifier: string): Promise<{ success: boolean; code: string; message: string }> {
    const newCode = generateSixDigitOtp()
    const pendingRegRaw = sessionStorage.getItem(PENDING_REG_KEY)
    if (pendingRegRaw) {
      const reg = JSON.parse(pendingRegRaw) as PendingRegistration
      reg.code = newCode
      reg.expiresAt = Date.now() + 10 * 60 * 1000
      sessionStorage.setItem(PENDING_REG_KEY, JSON.stringify(reg))
      return {
        success: true,
        code: newCode,
        message: `A new 6-digit security code was dispatched to ${identifier}.`,
      }
    }

    const pendingOtpRaw = sessionStorage.getItem(PENDING_OTP_KEY)
    if (pendingOtpRaw) {
      const ch = JSON.parse(pendingOtpRaw) as PendingOtpChallenge
      ch.code = newCode
      ch.expiresAt = Date.now() + 5 * 60 * 1000
      sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(ch))
    }

    return {
      success: true,
      code: newCode,
      message: `A new 6-digit security code was dispatched to ${identifier}.`,
    }
  },

  async recoverPassword(identifier: string): Promise<{ success: boolean; message: string }> {
    const account = civicStorage.findCitizenAccount(identifier.trim())
    if (!account) {
      throw new Error('No CiviqID account found matching that email address or mobile number.')
    }
    return {
      success: true,
      message: `Recovery instructions prepared for ${account.name} (${account.civiqId}). Use Mobile or Email OTP on Sign In for instant passwordless access.`,
    }
  },

  async logout(): Promise<void> {
    try {
      const hasLiveBackend = Boolean(
        import.meta.env.VITE_API_BASE_URL && !import.meta.env.VITE_API_BASE_URL.includes('localhost')
      )
      if (hasLiveBackend) {
        await apiClient.post('/auth/logout')
      }
    } catch {
      // Ignore logout backend errors
    } finally {
      sessionStorage.removeItem(PENDING_OTP_KEY)
      sessionStorage.removeItem(PENDING_REG_KEY)
      civicStorage.clearAuthToken()
    }
  },
}
