import { realtimeBus } from './eventBus'
import {
  INITIAL_USER,
  INITIAL_IDENTITY,
  INITIAL_DOCUMENTS,
  INITIAL_SERVICES,
  INITIAL_APPLICATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_SETTINGS,
  INITIAL_ORGANIZATIONS,
  INITIAL_ORG_MEMBERS,
  INITIAL_ORG_SERVICES,
  INITIAL_CONSENT_REQUESTS,
  INITIAL_ACCESS_GRANTS,
  INITIAL_ACCESS_HISTORY,
  INITIAL_AUDIT_EVENTS,
  INITIAL_GOV_DEPARTMENTS,
  INITIAL_GOV_OFFICIALS,
  INITIAL_CREDENTIALS,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_CITIZEN_ACTIONS,
  INITIAL_TRUSTED_DEVICES,
  INITIAL_USER_SESSIONS,
  INITIAL_CONSENT_RECEIPTS,
} from '@/mocks/civicData'
import {
  INITIAL_TICKETS,
  INITIAL_HELPLINES,
  INITIAL_FAQS,
  DEFAULT_NODAL_OFFICER,
} from '@/mocks/supportData'
import type {
  User,
  CitizenAccount,
  CitizenIdentity,
  CivicDocument,
  CivicService,
  CivicApplication,
  CivicNotification,
  CivicPayment,
  UserSettings,
  AssistantMessage,
  Organization,
  OrganizationMember,
  GovernmentDepartment,
  GovernmentOfficial,
  GovJurisdictionContext,
  SuperAdminUser,
  ConsentRequest,
  AccessGrant,
  AccessHistoryItem,
  AuditEvent,
  ConsentField,
  CivicCredential,
  FamilyMember,
  DelegatedPermission,
  CitizenActionItem,
  TrustedDevice,
  UserSession,
  ConsentReceipt,
  CustomerCareTicket,
  LiveChatSession,
  KnowledgeFaqItem,
  CivicHelpline,
  GrievanceStatus,
} from '@/types'

export const DEFAULT_PRIMARY_CIVIQ_ID = 'CIV-2026-004281'

export const INITIAL_CITIZEN_ACCOUNTS: CitizenAccount[] = [
  {
    id: 'usr_civiqone_99182',
    civiqId: DEFAULT_PRIMARY_CIVIQ_ID,
    name: 'Rajesh Sharma',
    email: 'rajesh.sharma@civicmail.gov.in',
    phone: '9845012345',
    password: 'Password@123',
    nationalIdRef: '8112-4491-4821',
    verificationMethod: 'password',
    createdAt: '2024-01-15T09:00:00Z',
    verificationLevel: 'Level 3 - Biometric Sovereign',
    state: 'Karnataka',
    city: 'Bengaluru',
    pincode: '560001',
  },
  {
    id: 'usr_civiqone_102401',
    civiqId: 'CIV-2026-102401',
    name: 'Ananya Deshmukh',
    email: 'ananya.d@civicmail.gov.in',
    phone: '9845099882',
    password: 'Password@123',
    nationalIdRef: '7741-9012-0021',
    verificationMethod: 'mobile_otp',
    createdAt: '2025-04-10T11:30:00Z',
    verificationLevel: 'Level 3 - Biometric Sovereign',
    state: 'Maharashtra',
    city: 'Pune',
    pincode: '411001',
  },
]

const STORAGE_KEYS = {
  CITIZEN_ACCOUNTS: 'civiqone_citizen_accounts_v1',
  ACTIVE_CITIZEN_ID: 'civiqone_active_citizen_id_v1',
  USER: 'civiqone_user_v1',
  IDENTITY: 'civiqone_identity_v1',
  DOCUMENTS: 'civiqone_documents_v1',
  SERVICES: 'civiqone_services_v2',
  APPLICATIONS: 'civiqone_applications_v1',
  NOTIFICATIONS: 'civiqone_notifications_v1',
  PAYMENTS: 'civiqone_payments_v1',
  SETTINGS: 'civiqone_settings_v1',
  ASSISTANT: 'civiqone_assistant_v1',
  AUTH_TOKEN: 'civiqone_auth_token_v1',
  ORGANIZATIONS: 'civiqone_organizations_v1',
  ORG_MEMBERS: 'civiqone_org_members_v1',
  ORG_SERVICES: 'civiqone_org_services_v1',
  CONSENT_REQUESTS: 'civiqone_consent_requests_v1',
  ACCESS_GRANTS: 'civiqone_access_grants_v1',
  ACCESS_HISTORY: 'civiqone_access_history_v1',
  AUDIT_EVENTS: 'civiqone_audit_events_v1',
  GOV_DEPARTMENTS: 'civiqone_gov_departments_v2',
  GOV_OFFICIALS: 'civiqone_gov_officials_v2',
  ORG_SESSION: 'civiqone_org_session_v1',
  GOV_SESSION: 'civiqone_gov_session_v1',
  ADMIN_SESSION: 'civiqone_admin_session_v1',
  CREDENTIALS: 'civiqone_credentials_v1',
  FAMILY_MEMBERS: 'civiqone_family_members_v1',
  ACTIONS: 'civiqone_actions_v1',
  TRUSTED_DEVICES: 'civiqone_trusted_devices_v1',
  USER_SESSIONS: 'civiqone_user_sessions_v1',
  CONSENT_RECEIPTS: 'civiqone_consent_receipts_v1',
  TICKETS: 'civiqone_tickets_v1',
  LIVE_CHATS: 'civiqone_live_chats_v1',
} as const

function getFromStorage<T>(key: string, fallback: T): T {
  try {
    const data =
      localStorage.getItem(key) ||
      localStorage.getItem(key.replace('civiqone_', 'samagra_')) ||
      localStorage.getItem(key.replace('samagra_', 'civiqone_'))
    return data ? (JSON.parse(data) as T) : fallback
  } catch {
    return fallback
  }
}

function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err)
  }
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.length > 10 ? digits.slice(-10) : digits
}

function getActiveCiviqIdSafe(): string {
  const active = localStorage.getItem(STORAGE_KEYS.ACTIVE_CITIZEN_ID)
  if (active && active.trim()) return active.trim()
  return DEFAULT_PRIMARY_CIVIQ_ID
}

function scopedKey(baseKey: string, civiqIdOverride?: string): string {
  const civiqId = (civiqIdOverride || getActiveCiviqIdSafe()).toUpperCase()
  return `civiqone_cit_${civiqId}_${baseKey}`
}

function isPrimaryDemoCitizen(civiqIdOverride?: string): boolean {
  const civiqId = (civiqIdOverride || getActiveCiviqIdSafe()).toUpperCase()
  return civiqId === DEFAULT_PRIMARY_CIVIQ_ID
}

function getAccountByCiviqId(civiqId?: string): CitizenAccount {
  const accounts = getFromStorage<CitizenAccount[]>(
    STORAGE_KEYS.CITIZEN_ACCOUNTS,
    INITIAL_CITIZEN_ACCOUNTS
  )
  const targetId = (civiqId || getActiveCiviqIdSafe()).toUpperCase()
  return (
    accounts.find((a) => a.civiqId.toUpperCase() === targetId) ||
    INITIAL_CITIZEN_ACCOUNTS[0]
  )
}

function buildDefaultUserForAccount(account: CitizenAccount): User {
  if (account.civiqId.toUpperCase() === DEFAULT_PRIMARY_CIVIQ_ID) {
    return {
      ...INITIAL_USER,
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone,
      nationalId: account.civiqId,
    }
  }
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    avatar: '',
    nationalId: account.civiqId,
    verificationLevel: account.verificationLevel || 'Level 2 - Identity Confirmed',
    state: account.state || 'India',
    city: account.city || 'Verified Digital Citizen',
    pincode: account.pincode || '110001',
    memberSince: new Date(account.createdAt).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
    securityScore: 95,
  }
}

function buildDefaultIdentityForAccount(account: CitizenAccount): CitizenIdentity {
  if (account.civiqId.toUpperCase() === DEFAULT_PRIMARY_CIVIQ_ID) {
    return {
      ...INITIAL_IDENTITY,
      fullName: account.name,
      nationalId: account.civiqId,
      maskedNationalId: `CIV-2026-••••-${account.civiqId.slice(-4)}`,
    }
  }
  const suffix = account.civiqId.slice(-4)
  return {
    id: `cid_${account.id}`,
    fullName: account.name,
    dateOfBirth: 'Verified via OTP Registry',
    gender: 'Other',
    nationalId: account.civiqId,
    maskedNationalId: `CIV-2026-••••-${suffix}`,
    qrCodeData: `CIVIQONE:${account.civiqId}:VERIFIED:${account.verificationMethod.toUpperCase()}`,
    digitalSignature: `0x${account.id.replace(/[^a-f0-9]/gi, '').padEnd(40, 'a').slice(0, 40)}`,
    issueDate: new Date(account.createdAt).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    expiryDate: '31 Dec 2036',
    status: 'verified',
    address: `${account.city || 'India'}, ${account.state || 'Digital Sovereign Registry'}`,
    bloodGroup: 'Not Disclosed',
    photoUrl: '',
    linkedServices: [],
    verificationHistory: [],
  }
}

function buildWelcomeNotificationsForAccount(account: CitizenAccount): CivicNotification[] {
  return [
    {
      id: `notif_welcome_${account.civiqId}`,
      title: `CiviqID Issued: ${account.civiqId}`,
      message: `Welcome ${account.name}. Your sovereign digital identity (${account.civiqId}) is active and isolated. All organization or government data requests require your explicit permission before proceeding.`,
      category: 'security',
      priority: 'high',
      isRead: false,
      createdAt: account.createdAt,
      actionUrl: '/app/identity',
      actionLabel: 'View CiviqID Card',
    },
  ]
}

export interface OrgSessionData {
  member: OrganizationMember
  organization: Organization
}

export interface GovSessionData {
  official: GovernmentOfficial
  department: GovernmentDepartment
  jurisdictionContext?: GovJurisdictionContext
}

export interface AdminSessionData {
  user: SuperAdminUser
}

export const civicStorage = {
  // ==========================================
  // Multi-Citizen Account Registry & Isolation
  // ==========================================
  getCitizenAccounts: (): CitizenAccount[] =>
    getFromStorage(STORAGE_KEYS.CITIZEN_ACCOUNTS, INITIAL_CITIZEN_ACCOUNTS),

  saveCitizenAccounts: (accounts: CitizenAccount[]): void =>
    saveToStorage(STORAGE_KEYS.CITIZEN_ACCOUNTS, accounts),

  findCitizenAccount: (identifier: string): CitizenAccount | undefined => {
    const q = identifier.trim()
    if (!q) return undefined
    const lower = q.toLowerCase()
    const normPhone = normalizePhone(q)
    const accounts = civicStorage.getCitizenAccounts()
    return accounts.find(
      (a) =>
        a.civiqId.toLowerCase() === lower ||
        a.email.toLowerCase() === lower ||
        a.id.toLowerCase() === lower ||
        (normPhone.length === 10 && normalizePhone(a.phone) === normPhone)
    )
  },

  generateUniqueCiviqId: (): string => {
    const accounts = civicStorage.getCitizenAccounts()
    let candidate = ''
    do {
      const num = Math.floor(100000 + Math.random() * 899999)
      candidate = `CIV-2026-${num}`
    } while (accounts.some((a) => a.civiqId === candidate))
    return candidate
  },

  registerCitizenAccount: (input: {
    name: string
    email: string
    phone: string
    password: string
    nationalIdRef?: string
    verificationMethod: 'mobile_otp' | 'email_otp'
  }): CitizenAccount => {
    const accounts = civicStorage.getCitizenAccounts()
    const normPhone = normalizePhone(input.phone)
    const cleanEmail = input.email.trim().toLowerCase()

    const existing = accounts.find(
      (a) =>
        a.email.toLowerCase() === cleanEmail ||
        (normPhone.length === 10 && normalizePhone(a.phone) === normPhone)
    )
    if (existing) {
      throw new Error(
        `An account already exists with this email or mobile number (CiviqID: ${existing.civiqId}). Please sign in instead.`
      )
    }

    const civiqId = civicStorage.generateUniqueCiviqId()
    const newAccount: CitizenAccount = {
      id: `usr_${Date.now()}`,
      civiqId,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: normPhone,
      password: input.password,
      nationalIdRef: input.nationalIdRef?.trim() || undefined,
      verificationMethod: input.verificationMethod,
      createdAt: new Date().toISOString(),
      verificationLevel: 'Level 2 - Identity Confirmed',
      state: 'India',
      city: 'Registered Citizen',
      pincode: '110001',
    }

    civicStorage.saveCitizenAccounts([newAccount, ...accounts])

    // Initialize isolated empty workspace for this new citizen
    saveToStorage(scopedKey(STORAGE_KEYS.USER, civiqId), buildDefaultUserForAccount(newAccount))
    saveToStorage(scopedKey(STORAGE_KEYS.IDENTITY, civiqId), buildDefaultIdentityForAccount(newAccount))
    saveToStorage(
      scopedKey(STORAGE_KEYS.NOTIFICATIONS, civiqId),
      buildWelcomeNotificationsForAccount(newAccount)
    )
    saveToStorage(scopedKey(STORAGE_KEYS.DOCUMENTS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.APPLICATIONS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.CONSENT_REQUESTS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.ACCESS_GRANTS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.ACCESS_HISTORY, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.CONSENT_RECEIPTS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.CREDENTIALS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.FAMILY_MEMBERS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.PAYMENTS, civiqId), [])
    saveToStorage(scopedKey(STORAGE_KEYS.ACTIONS, civiqId), [])

    return newAccount
  },

  getActiveCitizenId: (): string => getActiveCiviqIdSafe(),
  setActiveCitizenId: (civiqId: string): void => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CITIZEN_ID, civiqId.toUpperCase())
  },
  clearActiveCitizenId: (): void => {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_CITIZEN_ID)
  },

  // ==========================================
  // Isolated Per-Citizen Data Accessors
  // ==========================================
  getUser: (civiqIdOverride?: string): User => {
    const account = getAccountByCiviqId(civiqIdOverride)
    return getFromStorage(
      scopedKey(STORAGE_KEYS.USER, civiqIdOverride),
      buildDefaultUserForAccount(account)
    )
  },
  saveUser: (user: User, civiqIdOverride?: string): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.USER, civiqIdOverride), user),

  getIdentity: (civiqIdOverride?: string): CitizenIdentity => {
    const account = getAccountByCiviqId(civiqIdOverride)
    return getFromStorage(
      scopedKey(STORAGE_KEYS.IDENTITY, civiqIdOverride),
      buildDefaultIdentityForAccount(account)
    )
  },
  saveIdentity: (identity: CitizenIdentity, civiqIdOverride?: string): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.IDENTITY, civiqIdOverride), identity),

  getDocuments: (civiqIdOverride?: string): CivicDocument[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.DOCUMENTS, civiqIdOverride),
      isPrimaryDemoCitizen(civiqIdOverride) ? INITIAL_DOCUMENTS : []
    ),
  saveDocuments: (docs: CivicDocument[], civiqIdOverride?: string): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.DOCUMENTS, civiqIdOverride), docs),

  getServices: (): CivicService[] => getFromStorage(STORAGE_KEYS.SERVICES, INITIAL_SERVICES),
  saveServices: (services: CivicService[]): void => saveToStorage(STORAGE_KEYS.SERVICES, services),

  getApplications: (civiqIdOverride?: string): CivicApplication[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.APPLICATIONS, civiqIdOverride),
      isPrimaryDemoCitizen(civiqIdOverride) ? INITIAL_APPLICATIONS : []
    ),
  saveApplications: (apps: CivicApplication[], civiqIdOverride?: string): void => {
    saveToStorage(scopedKey(STORAGE_KEYS.APPLICATIONS, civiqIdOverride), apps)
    realtimeBus.emit('APPLICATION_STATUS_UPDATED', apps)
  },

  // Cross-citizen aggregation for verified Org/Gov desks (strictly isolated per citizen file)
  getAllCitizenApplications: (): CivicApplication[] => {
    const accounts = civicStorage.getCitizenAccounts()
    const seen = new Set<string>()
    const combined: CivicApplication[] = []
    accounts.forEach((acc) => {
      civicStorage.getApplications(acc.civiqId).forEach((app) => {
        if (!seen.has(app.id)) {
          seen.add(app.id)
          combined.push({
            ...app,
            applicantName: app.applicantName || acc.name,
          })
        }
      })
    })
    return combined
  },

  updateCitizenApplication: (
    applicationId: string,
    updater: (app: CivicApplication) => CivicApplication
  ): CivicApplication | undefined => {
    const accounts = civicStorage.getCitizenAccounts()
    for (const acc of accounts) {
      const apps = civicStorage.getApplications(acc.civiqId)
      const idx = apps.findIndex((a) => a.id === applicationId || a.applicationNumber === applicationId)
      if (idx !== -1) {
        const updated = updater(apps[idx])
        apps[idx] = updated
        civicStorage.saveApplications(apps, acc.civiqId)
        return updated
      }
    }
    return undefined
  },

  getAllCitizenAccessGrants: (): AccessGrant[] => {
    const accounts = civicStorage.getCitizenAccounts()
    const seen = new Set<string>()
    const combined: AccessGrant[] = []
    accounts.forEach((acc) => {
      civicStorage.getAccessGrants(acc.civiqId).forEach((g) => {
        if (!seen.has(g.id)) {
          seen.add(g.id)
          combined.push(g)
        }
      })
    })
    return combined
  },

  getNotifications: (): CivicNotification[] => {
    const account = getAccountByCiviqId()
    return getFromStorage(
      scopedKey(STORAGE_KEYS.NOTIFICATIONS),
      isPrimaryDemoCitizen()
        ? INITIAL_NOTIFICATIONS
        : buildWelcomeNotificationsForAccount(account)
    )
  },
  saveNotifications: (notifs: CivicNotification[]): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.NOTIFICATIONS), notifs),

  getPayments: (): CivicPayment[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.PAYMENTS),
      isPrimaryDemoCitizen() ? INITIAL_PAYMENTS : []
    ),
  savePayments: (payments: CivicPayment[]): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.PAYMENTS), payments),

  getSettings: (): UserSettings =>
    getFromStorage(scopedKey(STORAGE_KEYS.SETTINGS), INITIAL_SETTINGS),
  saveSettings: (settings: UserSettings): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.SETTINGS), settings),

  getAssistantMessages: (): AssistantMessage[] =>
    getFromStorage(scopedKey(STORAGE_KEYS.ASSISTANT), []),
  saveAssistantMessages: (msgs: AssistantMessage[]): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.ASSISTANT), msgs),

  getAuthToken: (): string | null => {
    // Purge legacy unverified persistent tokens so Citizen Portal always enforces login first
    if (localStorage.getItem('samagra_auth_token_v1')) {
      localStorage.removeItem('samagra_auth_token_v1')
    }
    if (localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    }

    const token = sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)
    if (!token || !token.startsWith('civiqone_sec_v2_')) return null

    // Reject if a conflicting Org/Gov/Admin session is currently active
    if (
      localStorage.getItem(STORAGE_KEYS.ORG_SESSION) ||
      localStorage.getItem(STORAGE_KEYS.GOV_SESSION) ||
      localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION)
    ) {
      return null
    }

    const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_CITIZEN_ID)
    if (!activeId || !token.includes(`_${activeId.toUpperCase()}_`)) {
      return null
    }
    return token
  },
  setAuthToken: (token: string): void => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    localStorage.removeItem('samagra_auth_token_v1')
    sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token)
  },
  clearAuthToken: (): void => {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    localStorage.removeItem('samagra_auth_token_v1')
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_CITIZEN_ID)
  },

  // Organizations
  getOrganizations: (): Organization[] => getFromStorage(STORAGE_KEYS.ORGANIZATIONS, INITIAL_ORGANIZATIONS),
  saveOrganizations: (orgs: Organization[]): void => saveToStorage(STORAGE_KEYS.ORGANIZATIONS, orgs),
  getOrganizationById: (id: string): Organization | undefined => {
    return civicStorage.getOrganizations().find((o) => o.id === id)
  },

  // Organization Members
  getOrgMembers: (): OrganizationMember[] => getFromStorage(STORAGE_KEYS.ORG_MEMBERS, INITIAL_ORG_MEMBERS),
  saveOrgMembers: (members: OrganizationMember[]): void => saveToStorage(STORAGE_KEYS.ORG_MEMBERS, members),

  // Organization Services
  getOrgServices: (): CivicService[] => getFromStorage(STORAGE_KEYS.ORG_SERVICES, INITIAL_ORG_SERVICES),
  saveOrgServices: (services: CivicService[]): void => {
    saveToStorage(STORAGE_KEYS.ORG_SERVICES, services)
    realtimeBus.emit('SERVICE_PUBLISHED_CHANGED', services)
  },
  togglePublishOrgService: (serviceId: string): CivicService | undefined => {
    const services = civicStorage.getOrgServices()
    const target = services.find((s) => s.id === serviceId)
    if (target) {
      target.isPublished = !target.isPublished
      civicStorage.saveOrgServices(services)
    }
    return target
  },

  // Combined Marketplace (Government + Published Organization Services)
  getAllMarketplaceServices: (): CivicService[] => {
    const govServices = civicStorage.getServices().map((s) => ({
      ...s,
      providerType: (s.providerType || 'government') as 'government' | 'organization',
      providerName: s.providerName || s.department,
      isPublished: true,
      verificationBadge: 'Verified Government Provider',
    }))
    const orgServices = civicStorage.getOrgServices().filter((s) => s.isPublished)
    return [...govServices, ...orgServices]
  },

  // Privacy & Consent Requests (Isolated per Citizen)
  getConsentRequests: (civiqIdOverride?: string): ConsentRequest[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.CONSENT_REQUESTS, civiqIdOverride),
      isPrimaryDemoCitizen(civiqIdOverride) ? INITIAL_CONSENT_REQUESTS : []
    ),
  saveConsentRequests: (reqs: ConsentRequest[], civiqIdOverride?: string): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.CONSENT_REQUESTS, civiqIdOverride), reqs),

  createConsentRequest: (
    data: Omit<ConsentRequest, 'id' | 'requestedAt' | 'status' | 'approvedFields' | 'approvedDocuments'>
  ): ConsentRequest => {
    const matchedAccount = civicStorage.findCitizenAccount(data.citizenId)
    if (!matchedAccount) {
      throw new Error(`No registered citizen found for CiviqID/identifier "${data.citizenId}".`)
    }
    const targetCiviqId = matchedAccount.civiqId
    const targetAccount = matchedAccount

    const reqs = civicStorage.getConsentRequests(targetCiviqId)
    const newReq: ConsentRequest = {
      ...data,
      citizenId: targetCiviqId,
      citizenName: data.citizenName || targetAccount.name,
      sourceType: data.sourceType || 'organization',
      id: `req_${Date.now()}`,
      requestedAt: new Date().toISOString(),
      status: 'pending',
      approvedFields: [],
      approvedDocuments: [],
    }
    reqs.unshift(newReq)
    civicStorage.saveConsentRequests(reqs, targetCiviqId)

    const requesterLabel =
      newReq.sourceType === 'government' ? 'Government Department' : 'Organization'

    // Dispatch permission notification directly to the target citizen's isolated inbox
    const notifs = getFromStorage<CivicNotification[]>(
      scopedKey(STORAGE_KEYS.NOTIFICATIONS, targetCiviqId),
      isPrimaryDemoCitizen(targetCiviqId)
        ? INITIAL_NOTIFICATIONS
        : buildWelcomeNotificationsForAccount(targetAccount)
    )
    notifs.unshift({
      id: `notif_${Date.now()}`,
      title: `Permission Required: ${data.organizationName}`,
      message: `${data.organizationName} (${requesterLabel}) is requesting your permission to access your data for "${data.purpose}". No data will be shared unless you approve.`,
      category: 'security',
      priority: 'high',
      isRead: false,
      createdAt: new Date().toISOString(),
      actionUrl: '/app/privacy',
      actionLabel: 'Review & Decide',
      requiresPermission: true,
      permissionStatus: 'pending',
      consentRequestId: newReq.id,
      requesterType: newReq.sourceType,
      requesterName: data.organizationName,
      requestedFields: data.requestedFields,
    })
    saveToStorage(scopedKey(STORAGE_KEYS.NOTIFICATIONS, targetCiviqId), notifs)

    realtimeBus.emit('ACCESS_REQUEST_CREATED', newReq)

    civicStorage.addAuditEvent({
      workspace: newReq.sourceType === 'government' ? 'government' : 'organization',
      actor: data.organizationName,
      actorId: data.organizationId,
      role: 'VERIFICATION_OFFICER',
      action: 'CITIZEN_PERMISSION_REQUESTED',
      resource: `ConsentRequest #${newReq.id} for ${targetAccount.name} (${targetCiviqId})`,
      ipAddress: '192.168.1.100',
      status: 'success',
      metadata: { purpose: data.purpose },
    })

    return newReq
  },

  // Per-Citizen Shield & Field Lock Preferences
  getBlockedDocIds: (civiqIdOverride?: string): string[] =>
    getFromStorage<string[]>(scopedKey('civiqone_blocked_doc_shares', civiqIdOverride), []),
  saveBlockedDocIds: (ids: string[], civiqIdOverride?: string): void =>
    saveToStorage(scopedKey('civiqone_blocked_doc_shares', civiqIdOverride), ids),

  getGlobalFieldLocks: (civiqIdOverride?: string): string[] =>
    getFromStorage<string[]>(scopedKey('civiqone_global_field_locks', civiqIdOverride), []),
  saveGlobalFieldLocks: (fields: string[], civiqIdOverride?: string): void =>
    saveToStorage(scopedKey('civiqone_global_field_locks', civiqIdOverride), fields),

  approveConsentRequest: (
    requestId: string,
    approvedFields: ConsentField[],
    approvedDocuments: string[] = []
  ): ConsentRequest | undefined => {
    const reqs = civicStorage.getConsentRequests()
    const target = reqs.find((r) => r.id === requestId)
    if (!target) return undefined

    const lockedFields = new Set(civicStorage.getGlobalFieldLocks())
    const blockedDocs = new Set(civicStorage.getBlockedDocIds())
    const filteredFields = approvedFields.filter((f) => !lockedFields.has(f))
    const finalFields = filteredFields.length > 0 ? filteredFields : approvedFields.filter((f) => !lockedFields.has(f))
    const finalDocs = approvedDocuments.filter((d) => !blockedDocs.has(d))

    const isPartial = finalFields.length < target.requestedFields.length
    target.status = finalFields.length === 0 ? 'denied' : isPartial ? 'partially_approved' : 'approved'
    target.approvedFields = finalFields
    target.approvedDocuments = finalDocs
    target.respondedAt = new Date().toISOString()
    const expiry = new Date()
    expiry.setDate(expiry.getDate() + (target.durationDays || 30))
    target.expiresAt = expiry.toISOString()

    civicStorage.saveConsentRequests(reqs)

    // Update linked notification permission status
    const notifs = civicStorage.getNotifications().map((n) =>
      n.consentRequestId === requestId
        ? { ...n, permissionStatus: (finalFields.length === 0 ? 'denied' : 'approved') as 'approved' | 'denied', isRead: true }
        : n
    )
    civicStorage.saveNotifications(notifs)

    if (finalFields.length === 0) {
      return target
    }

    // Create active grant in citizen's isolated storage
    const grants = civicStorage.getAccessGrants()
    const newGrant: AccessGrant = {
      id: `grant_${Date.now()}`,
      organizationId: target.organizationId,
      organizationName: target.organizationName,
      serviceName: target.serviceName,
      citizenId: target.citizenId,
      citizenName: target.citizenName,
      purpose: target.purpose,
      authorizedFields: finalFields,
      authorizedDocuments: approvedDocuments,
      grantedAt: target.respondedAt,
      expiresAt: target.expiresAt,
      status: 'active',
    }
    grants.unshift(newGrant)
    civicStorage.saveAccessGrants(grants)

    civicStorage.addAccessHistoryItem({
      actor: target.citizenName,
      actorRole: 'Citizen (Self)',
      organizationName: target.organizationName,
      action: 'approved_access',
      resource: `Granted fields: ${approvedFields.join(', ')}`,
      timestamp: new Date().toISOString(),
      details: `Citizen explicitly granted permission for ${target.durationDays} days.`,
    })

    civicStorage.addAuditEvent({
      workspace: 'citizen',
      actor: target.citizenName,
      actorId: target.citizenId,
      role: 'CITIZEN',
      action: 'CONSENT_GRANTED',
      resource: `AccessGrant #${newGrant.id} (${target.organizationName})`,
      ipAddress: '127.0.0.1',
      status: 'success',
      metadata: { authorizedFields: approvedFields.join(',') },
    })

    realtimeBus.emit('CONSENT_GRANTED', { grant: newGrant, request: target })
    return target
  },

  denyConsentRequest: (requestId: string): ConsentRequest | undefined => {
    const reqs = civicStorage.getConsentRequests()
    const target = reqs.find((r) => r.id === requestId)
    if (!target) return undefined

    target.status = 'denied'
    target.respondedAt = new Date().toISOString()
    civicStorage.saveConsentRequests(reqs)

    const notifs = civicStorage.getNotifications().map((n) =>
      n.consentRequestId === requestId
        ? { ...n, permissionStatus: 'denied' as const, isRead: true }
        : n
    )
    civicStorage.saveNotifications(notifs)

    civicStorage.addAccessHistoryItem({
      actor: target.citizenName,
      actorRole: 'Citizen (Self)',
      organizationName: target.organizationName,
      action: 'denied_access',
      resource: `Denied permission for ${target.purpose}`,
      timestamp: new Date().toISOString(),
      details: 'Citizen rejected permission request.',
    })

    return target
  },

  // Access Grants (Isolated per Citizen)
  getAccessGrants: (civiqIdOverride?: string): AccessGrant[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.ACCESS_GRANTS, civiqIdOverride),
      isPrimaryDemoCitizen(civiqIdOverride) ? INITIAL_ACCESS_GRANTS : []
    ),
  saveAccessGrants: (grants: AccessGrant[], civiqIdOverride?: string): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.ACCESS_GRANTS, civiqIdOverride), grants),

  revokeAccessGrant: (grantId: string): AccessGrant | undefined => {
    const grants = civicStorage.getAccessGrants()
    const target = grants.find((g) => g.id === grantId)
    if (!target) return undefined

    target.status = 'revoked'
    civicStorage.saveAccessGrants(grants)

    const reqs = civicStorage.getConsentRequests()
    const req = reqs.find(
      (r) => r.organizationId === target.organizationId && r.citizenId === target.citizenId
    )
    if (req) {
      req.status = 'revoked'
      civicStorage.saveConsentRequests(reqs)
    }

    civicStorage.addAccessHistoryItem({
      actor: target.citizenName,
      actorRole: 'Citizen (Self)',
      organizationName: target.organizationName,
      action: 'revoked_access',
      resource: `Terminated authorization for ${target.organizationName}`,
      timestamp: new Date().toISOString(),
      details: 'Citizen explicitly revoked access permissions.',
    })

    civicStorage.addAuditEvent({
      workspace: 'citizen',
      actor: target.citizenName,
      actorId: target.citizenId,
      role: 'CITIZEN',
      action: 'CONSENT_REVOKED',
      resource: `AccessGrant #${grantId} revoked`,
      ipAddress: '127.0.0.1',
      status: 'warning',
      metadata: { org: target.organizationName },
    })

    realtimeBus.emit('CONSENT_REVOKED', { grantId, organizationId: target.organizationId })
    return target
  },

  // Emergency 1-Click Privacy Lockdown
  privacyLockdown: (): number => {
    const user = civicStorage.getUser()
    const grants = civicStorage.getAccessGrants()
    let count = 0
    grants.forEach((g) => {
      if (g.status === 'active') {
        g.status = 'revoked'
        count++
      }
    })
    civicStorage.saveAccessGrants(grants)

    const reqs = civicStorage.getConsentRequests()
    reqs.forEach((r) => {
      if (r.status === 'approved' || r.status === 'partially_approved' || r.status === 'pending') {
        r.status = 'revoked'
      }
    })
    civicStorage.saveConsentRequests(reqs)

    civicStorage.addAccessHistoryItem({
      actor: user.name,
      actorRole: 'Citizen (Self)',
      organizationName: 'ALL_PARTNERS',
      action: 'revoked_access',
      resource: 'EMERGENCY_PRIVACY_LOCKDOWN',
      timestamp: new Date().toISOString(),
      details: 'Citizen activated emergency privacy lockdown. All active access tokens frozen and revoked.',
    })

    civicStorage.addAuditEvent({
      workspace: 'citizen',
      actor: user.name,
      actorId: user.nationalId,
      role: 'CITIZEN',
      action: 'PRIVACY_LOCKDOWN_ACTIVATED',
      resource: `Revoked all active third-party access (${count} entities)`,
      ipAddress: '127.0.0.1',
      status: 'warning',
    })

    realtimeBus.emit('PRIVACY_LOCKDOWN', { count })
    realtimeBus.emit('CONSENT_REVOKED', { lockdown: true })
    return count
  },

  // Access History (Isolated per Citizen)
  getAccessHistory: (): AccessHistoryItem[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.ACCESS_HISTORY),
      isPrimaryDemoCitizen() ? INITIAL_ACCESS_HISTORY : []
    ),
  addAccessHistoryItem: (item: Omit<AccessHistoryItem, 'id'>): void => {
    const history = civicStorage.getAccessHistory()
    history.unshift({
      ...item,
      id: `hist_${Date.now()}`,
    })
    saveToStorage(scopedKey(STORAGE_KEYS.ACCESS_HISTORY), history)
  },

  // Audit Events (Platform-wide ledger)
  getAuditEvents: (): AuditEvent[] => getFromStorage(STORAGE_KEYS.AUDIT_EVENTS, INITIAL_AUDIT_EVENTS),
  addAuditEvent: (event: Omit<AuditEvent, 'id' | 'timestamp'> & { timestamp?: string }): void => {
    const events = civicStorage.getAuditEvents()
    events.unshift({
      timestamp: new Date().toISOString(),
      ...event,
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    })
    saveToStorage(STORAGE_KEYS.AUDIT_EVENTS, events)
  },

  // Government Departments & Officials
  getGovDepartments: (): GovernmentDepartment[] =>
    getFromStorage(STORAGE_KEYS.GOV_DEPARTMENTS, INITIAL_GOV_DEPARTMENTS),
  saveGovDepartments: (depts: GovernmentDepartment[]): void =>
    saveToStorage(STORAGE_KEYS.GOV_DEPARTMENTS, depts),

  getGovOfficials: (): GovernmentOfficial[] =>
    getFromStorage(STORAGE_KEYS.GOV_OFFICIALS, INITIAL_GOV_OFFICIALS),
  saveGovOfficials: (officials: GovernmentOfficial[]): void =>
    saveToStorage(STORAGE_KEYS.GOV_OFFICIALS, officials),

  // Multi-workspace session management
  getOrgSession: (): OrgSessionData | null => {
    return getFromStorage<OrgSessionData | null>(STORAGE_KEYS.ORG_SESSION, null)
  },
  setOrgSession: (session: OrgSessionData): void => saveToStorage(STORAGE_KEYS.ORG_SESSION, session),
  clearOrgSession: (): void => localStorage.removeItem(STORAGE_KEYS.ORG_SESSION),

  getGovSession: (): GovSessionData | null => {
    return getFromStorage<GovSessionData | null>(STORAGE_KEYS.GOV_SESSION, null)
  },
  setGovSession: (session: GovSessionData): void => saveToStorage(STORAGE_KEYS.GOV_SESSION, session),
  clearGovSession: (): void => localStorage.removeItem(STORAGE_KEYS.GOV_SESSION),

  getAdminSession: (): AdminSessionData | null => {
    return getFromStorage<AdminSessionData | null>(STORAGE_KEYS.ADMIN_SESSION, null)
  },
  setAdminSession: (session: AdminSessionData): void => saveToStorage(STORAGE_KEYS.ADMIN_SESSION, session),
  clearAdminSession: (): void => localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION),

  // Digital Credentials (Isolated per Citizen)
  getCredentials: (): CivicCredential[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.CREDENTIALS),
      isPrimaryDemoCitizen() ? INITIAL_CREDENTIALS : []
    ),
  saveCredentials: (creds: CivicCredential[]): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.CREDENTIALS), creds),
  addCredential: (cred: CivicCredential): void => {
    const creds = civicStorage.getCredentials()
    creds.unshift(cred)
    civicStorage.saveCredentials(creds)
  },

  // Family Members & Delegated Authority (Isolated per Citizen)
  getFamilyMembers: (): FamilyMember[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.FAMILY_MEMBERS),
      isPrimaryDemoCitizen() ? INITIAL_FAMILY_MEMBERS : []
    ),
  saveFamilyMembers: (members: FamilyMember[]): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.FAMILY_MEMBERS), members),
  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'addedAt'>): FamilyMember => {
    const members = civicStorage.getFamilyMembers()
    const newMember: FamilyMember = {
      ...member,
      id: `fam_${Date.now()}`,
      addedAt: new Date().toISOString().split('T')[0],
    }
    members.push(newMember)
    civicStorage.saveFamilyMembers(members)
    return newMember
  },
  updateFamilyMemberDelegation: (
    id: string,
    permissions: DelegatedPermission[],
    status: FamilyMember['delegationStatus']
  ): void => {
    const members = civicStorage.getFamilyMembers()
    const updated = members.map((m) =>
      m.id === id ? { ...m, delegatedPermissions: permissions, delegationStatus: status } : m
    )
    civicStorage.saveFamilyMembers(updated)
  },

  // Citizen Actions (Isolated per Citizen)
  getActions: (): CitizenActionItem[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.ACTIONS),
      isPrimaryDemoCitizen() ? INITIAL_CITIZEN_ACTIONS : []
    ),
  saveActions: (actions: CitizenActionItem[]): void =>
    saveToStorage(scopedKey(STORAGE_KEYS.ACTIONS), actions),
  completeAction: (id: string): void => {
    const actions = civicStorage.getActions()
    const updated = actions.map((a) => (a.id === id ? { ...a, isCompleted: true } : a))
    civicStorage.saveActions(updated)
  },
  addAction: (action: Omit<CitizenActionItem, 'id' | 'createdAt'>): void => {
    const actions = civicStorage.getActions()
    actions.unshift({
      ...action,
      id: `act_${Date.now()}`,
      createdAt: new Date().toISOString(),
    })
    civicStorage.saveActions(actions)
  },

  // Trusted Devices & Active Sessions (Isolated per Citizen)
  getTrustedDevices: (): TrustedDevice[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.TRUSTED_DEVICES),
      isPrimaryDemoCitizen() ? INITIAL_TRUSTED_DEVICES : []
    ),
  removeTrustedDevice: (id: string): void => {
    const devices = civicStorage.getTrustedDevices().filter((d) => d.id !== id)
    saveToStorage(scopedKey(STORAGE_KEYS.TRUSTED_DEVICES), devices)
  },
  getUserSessions: (): UserSession[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.USER_SESSIONS),
      isPrimaryDemoCitizen() ? INITIAL_USER_SESSIONS : []
    ),
  revokeUserSession: (id: string): void => {
    const sessions = civicStorage.getUserSessions().map((s) =>
      s.id === id ? { ...s, status: 'revoked' as const } : s
    )
    saveToStorage(scopedKey(STORAGE_KEYS.USER_SESSIONS), sessions)
  },

  // Consent Receipts (Isolated per Citizen)
  getConsentReceipts: (): ConsentReceipt[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.CONSENT_RECEIPTS),
      isPrimaryDemoCitizen() ? INITIAL_CONSENT_RECEIPTS : []
    ),
  addConsentReceipt: (receipt: ConsentReceipt): void => {
    const receipts = civicStorage.getConsentReceipts()
    receipts.unshift(receipt)
    saveToStorage(scopedKey(STORAGE_KEYS.CONSENT_RECEIPTS), receipts)
  },

  // Customer Care & Grievances (Isolated per Citizen)
  getTickets: (): CustomerCareTicket[] =>
    getFromStorage(
      scopedKey(STORAGE_KEYS.TICKETS),
      isPrimaryDemoCitizen() ? INITIAL_TICKETS : []
    ),
  saveTickets: (tickets: CustomerCareTicket[]): void => {
    saveToStorage(scopedKey(STORAGE_KEYS.TICKETS), tickets)
    realtimeBus.emit('GRIEVANCE_TICKETS_UPDATED', tickets)
  },
  getTicketById: (id: string): CustomerCareTicket | undefined => {
    return civicStorage.getTickets().find((t) => t.id === id || t.ticketNumber === id)
  },
  createTicket: (
    data: Omit<CustomerCareTicket, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>
  ): CustomerCareTicket => {
    const tickets = civicStorage.getTickets()
    const now = new Date()
    const newTicket: CustomerCareTicket = {
      ...data,
      id: `ticket_${Date.now()}`,
      nodalOfficer: data.nodalOfficer || DEFAULT_NODAL_OFFICER,
      timeline: [
        {
          id: `tl_${Date.now()}`,
          title: 'Grievance Registered with Portal',
          description: `Assigned to ${data.department} Nodal Cell under statutory citizen charter.`,
          timestamp:
            now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
            ', ' +
            now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'completed',
          actor: 'Citizen Self-Service Portal',
          department: data.department,
        },
      ],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }
    tickets.unshift(newTicket)
    civicStorage.saveTickets(tickets)

    civicStorage.addAction({
      title: `Track Grievance #${newTicket.ticketNumber}`,
      description: `${newTicket.subject} — SLA Target: ${newTicket.slaHours} hours`,
      category: 'application_query',
      urgency: newTicket.urgency === 'urgent' || newTicket.urgency === 'critical_statutory' ? 'high' : 'medium',
      dueDate: new Date(Date.now() + newTicket.slaHours * 3600000).toISOString().split('T')[0],
      isCompleted: false,
      targetRoute: '/app/support?tab=tickets',
      sourceEntity: 'Citizen Care Nodal Desk',
      actionLabel: 'Track Grievance',
    })

    return newTicket
  },
  updateTicketStatus: (
    id: string,
    status: GrievanceStatus,
    comment?: string
  ): CustomerCareTicket | undefined => {
    const tickets = civicStorage.getTickets()
    const target = tickets.find((t) => t.id === id)
    if (!target) return undefined

    target.status = status
    target.updatedAt = new Date().toISOString()
    if (comment) {
      target.timeline.unshift({
        id: `tl_${Date.now()}`,
        title: `Status Updated to ${status.replace('_', ' ').toUpperCase()}`,
        description: comment,
        timestamp:
          new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
          ', ' +
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: status === 'resolved' ? 'completed' : 'current',
        actor: target.nodalOfficer.name,
        department: target.department,
      })
    }
    civicStorage.saveTickets(tickets)
    return target
  },

  // Live Chat Sessions (Isolated per Citizen)
  getLiveChatSession: (): LiveChatSession => {
    const user = civicStorage.getUser()
    const initialSession: LiveChatSession = {
      id: 'session_live_01',
      officerName: 'Vikramaditya Rao',
      officerRole: 'Senior Grievance Redressal Officer',
      officerDepartment: 'Centralized Citizen Support (Indiranagar / East)',
      officerAvatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      status: 'active',
      queuePosition: 1,
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages: [
        {
          id: 'msg_officer_welcome',
          sender: 'officer',
          senderName: 'Officer Vikramaditya Rao',
          text: `Namaste ${user.name}. I am Officer Vikramaditya Rao from the Citizen Assistance Nodal Desk. How may I assist you today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }
    return getFromStorage(scopedKey(STORAGE_KEYS.LIVE_CHATS), initialSession)
  },
  saveLiveChatSession: (session: LiveChatSession): void => {
    saveToStorage(scopedKey(STORAGE_KEYS.LIVE_CHATS), session)
    realtimeBus.emit('LIVE_CHAT_UPDATED', session)
  },

  // Helplines & Knowledge FAQs
  getHelplines: (): CivicHelpline[] => INITIAL_HELPLINES,
  getKnowledgeFaqs: (): KnowledgeFaqItem[] => INITIAL_FAQS,

  // Reset helper (clears global + all per-citizen isolated namespaces)
  resetAllToDefault: (): void => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k))
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('civiqone_cit_') || key === 'civiqone_blocked_doc_shares' || key === 'civiqone_global_field_locks') {
        localStorage.removeItem(key)
      }
    })
    sessionStorage.clear()
  },
}
