import { civicStorage, type AdminSessionData } from './storage'
import type {
  Organization,
  GovernmentDepartment,
  GovernmentOfficial,
  DepartmentAccessStatus,
  DepartmentPermissions,
  User,
  SuperAdminUser,
  AuditEvent,
} from '@/types'

export const DEFAULT_DEPARTMENT_PERMISSIONS: DepartmentPermissions = {
  canGazetteServices: true,
  canEndorseApplications: true,
  canVerifyBiometrics: true,
  canExportReports: true,
}

export const adminService = {
  async getSession(): Promise<AdminSessionData | null> {
    return civicStorage.getAdminSession()
  },

  async login(email: string): Promise<AdminSessionData> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const user: SuperAdminUser = {
      id: 'adm_01',
      name: 'Chief Systems Administrator',
      email: email || 'admin@civiqone.gov.in',
      avatar: '',
      role: 'SUPER_ADMIN',
    }

    const session: AdminSessionData = { user }
    civicStorage.setAdminSession(session)

    civicStorage.addAuditEvent({
      workspace: 'admin',
      actor: user.name,
      actorId: user.id,
      role: 'SUPER_ADMIN',
      action: 'SUPER_ADMIN_LOGIN',
      resource: 'Sovereign Control Console',
      ipAddress: '127.0.0.1',
      status: 'success',
    })

    return session
  },

  async logout(): Promise<void> {
    const session = civicStorage.getAdminSession()
    if (session) {
      civicStorage.addAuditEvent({
        workspace: 'admin',
        actor: session.user.name,
        actorId: session.user.id,
        role: 'SUPER_ADMIN',
        action: 'SUPER_ADMIN_LOGOUT',
        resource: 'Console Locked',
        ipAddress: '127.0.0.1',
        status: 'success',
      })
    }
    civicStorage.clearAdminSession()
  },

  async getPlatformStats() {
    const orgs = civicStorage.getOrganizations()
    const depts = civicStorage.getGovDepartments()
    const services = civicStorage.getAllMarketplaceServices()
    const audits = civicStorage.getAuditEvents()

    return {
      totalCitizensRegistered: 482910,
      activeOrganizations: orgs.length,
      connectedDepartments: depts.length,
      activeServicesPublished: services.length,
      dailyTransactions: 18420,
      systemUptime: '99.98%',
      securityAuditsLogged: audits.length + 1042,
      incidentAlerts: 0,
    }
  },

  async getOrganizations(): Promise<Organization[]> {
    return civicStorage.getOrganizations()
  },

  async updateOrganizationStatus(id: string, status: Organization['verificationStatus']): Promise<void> {
    const orgs = civicStorage.getOrganizations()
    const org = orgs.find((o) => o.id === id)
    if (org) {
      org.verificationStatus = status
      civicStorage.saveOrganizations(orgs)

      civicStorage.addAuditEvent({
        workspace: 'admin',
        actor: 'Chief Systems Administrator',
        actorId: 'adm_01',
        role: 'SUPER_ADMIN',
        action: `ORGANIZATION_STATUS_${status.toUpperCase()}`,
        resource: `Organization #${org.id} (${org.name})`,
        ipAddress: '127.0.0.1',
        status: 'success',
      })
    }
  },

  async getDepartments(): Promise<GovernmentDepartment[]> {
    return civicStorage.getGovDepartments()
  },

  async getDepartmentOfficials(): Promise<GovernmentOfficial[]> {
    return civicStorage.getGovOfficials()
  },

  async updateDepartmentAccess(
    departmentId: string,
    updates: {
      accessStatus?: DepartmentAccessStatus
      accessCode?: string
      permissions?: DepartmentPermissions
      adminDirectiveNote?: string
      avgSlaDays?: number
      contactOfficer?: string
      officerEmail?: string
    }
  ): Promise<GovernmentDepartment> {
    const depts = civicStorage.getGovDepartments()
    const idx = depts.findIndex((d) => d.id === departmentId)
    if (idx === -1) throw new Error('Department not found')

    const prev = depts[idx]
    const updated: GovernmentDepartment = {
      ...prev,
      accessStatus: updates.accessStatus ?? prev.accessStatus ?? 'active',
      accessCode: updates.accessCode !== undefined ? updates.accessCode : prev.accessCode,
      permissions: updates.permissions ?? prev.permissions ?? { ...DEFAULT_DEPARTMENT_PERMISSIONS },
      adminDirectiveNote:
        updates.adminDirectiveNote !== undefined ? updates.adminDirectiveNote : prev.adminDirectiveNote,
      avgSlaDays: updates.avgSlaDays ?? prev.avgSlaDays,
      contactOfficer: updates.contactOfficer ?? prev.contactOfficer,
      directedByAdminAt: new Date().toISOString(),
    }
    depts[idx] = updated
    civicStorage.saveGovDepartments(depts)

    // Sync officer email/name if updated
    const officials = civicStorage.getGovOfficials()
    const offIdx = officials.findIndex((o) => o.departmentId === departmentId)
    if (offIdx !== -1 && (updates.officerEmail || updates.contactOfficer)) {
      officials[offIdx] = {
        ...officials[offIdx],
        name: updates.contactOfficer ?? officials[offIdx].name,
        email: updates.officerEmail ?? officials[offIdx].email,
      }
      civicStorage.saveGovOfficials(officials)
    }

    // Enforce immediately on active government session
    const activeGov = civicStorage.getGovSession()
    if (activeGov && activeGov.department.id === departmentId) {
      if (updated.accessStatus === 'suspended') {
        civicStorage.clearGovSession()
      } else {
        civicStorage.setGovSession({
          official: offIdx !== -1 ? officials[offIdx] : activeGov.official,
          department: updated,
        })
      }
    }

    civicStorage.addAuditEvent({
      workspace: 'admin',
      actor: 'Chief Systems Administrator',
      actorId: 'adm_01',
      role: 'SUPER_ADMIN',
      action: `SUPER_ADMIN_DEPT_${(updated.accessStatus || 'active').toUpperCase()}`,
      resource: `${updated.name} (${updated.code})`,
      ipAddress: '127.0.0.1',
      status: 'success',
      metadata: {
        accessStatus: updated.accessStatus || 'active',
        directive: updated.adminDirectiveNote || 'Standard departmental mandate',
      },
    })

    return updated
  },

  async createDepartment(input: {
    name: string
    code: string
    ministry: string
    jurisdiction: 'Central' | 'State' | 'Municipal'
    officerName: string
    officerDesignation: string
    officerEmail: string
    badgeId: string
    accessCode: string
    statutoryAct?: string
    jurisdictionScope?: string
    permissions?: DepartmentPermissions
  }): Promise<{ department: GovernmentDepartment; official: GovernmentOfficial }> {
    const depts = civicStorage.getGovDepartments()
    const officials = civicStorage.getGovOfficials()
    const deptId = `dept_${Date.now()}`
    const cleanCode = input.code.trim().toUpperCase()

    const department: GovernmentDepartment = {
      id: deptId,
      name: input.name.trim(),
      code: cleanCode,
      ministry: input.ministry.trim() || input.name.trim(),
      jurisdiction: input.jurisdiction,
      contactOfficer: input.officerName.trim(),
      officerDesignation: input.officerDesignation.trim() || 'Nodal Commissioner',
      activeServicesCount: 0,
      pendingApplicationsCount: 0,
      jurisdictionScope: input.jurisdictionScope?.trim() || `${input.jurisdiction} Jurisdiction`,
      statutoryAct: input.statutoryAct?.trim() || 'Right to Public Services & Digital Governance Act',
      avgSlaDays: 4,
      complianceRate: 100,
      description: `Super Admin provisioned isolated desk for ${input.name.trim()}.`,
      accessStatus: 'active',
      accessCode: input.accessCode.trim() || 'GovSecure#2026',
      permissions: input.permissions || { ...DEFAULT_DEPARTMENT_PERMISSIONS },
      adminDirectiveNote: 'Provisioned and authorized by Super Admin.',
      directedByAdminAt: new Date().toISOString(),
    }

    const official: GovernmentOfficial = {
      id: `off_${Date.now()}`,
      name: input.officerName.trim(),
      badgeId: input.badgeId.trim() || `GOV-${cleanCode}-001`,
      departmentId: deptId,
      departmentName: department.name,
      designation: department.officerDesignation,
      role: 'COMMISSIONER',
      avatar: '',
      email: input.officerEmail.trim(),
    }

    civicStorage.saveGovDepartments([department, ...depts])
    civicStorage.saveGovOfficials([official, ...officials])

    civicStorage.addAuditEvent({
      workspace: 'admin',
      actor: 'Chief Systems Administrator',
      actorId: 'adm_01',
      role: 'SUPER_ADMIN',
      action: 'SUPER_ADMIN_DEPT_PROVISIONED',
      resource: `${department.name} (${department.code})`,
      ipAddress: '127.0.0.1',
      status: 'success',
    })

    return { department, official }
  },

  async revokeDepartmentSession(departmentId: string): Promise<boolean> {
    const activeGov = civicStorage.getGovSession()
    const depts = civicStorage.getGovDepartments()
    const dept = depts.find((d) => d.id === departmentId)
    if (activeGov && activeGov.department.id === departmentId) {
      civicStorage.clearGovSession()
    }
    civicStorage.addAuditEvent({
      workspace: 'admin',
      actor: 'Chief Systems Administrator',
      actorId: 'adm_01',
      role: 'SUPER_ADMIN',
      action: 'SUPER_ADMIN_REVOKED_GOV_SESSION',
      resource: dept ? `${dept.name} (${dept.code})` : departmentId,
      ipAddress: '127.0.0.1',
      status: 'warning',
    })
    return true
  },

  async getUsers(): Promise<User[]> {
    return [
      civicStorage.getUser(),
      {
        id: 'usr_civiqone_1024',
        name: 'Ananya Deshmukh',
        email: 'ananya.d@civicmail.gov.in',
        phone: '9845099882',
        avatar: '',
        nationalId: '8112-4491-0021',
        verificationLevel: 'Level 3 - Biometric Sovereign',
        state: 'Maharashtra',
        city: 'Pune',
        pincode: '411001',
        memberSince: 'January 2024',
        securityScore: 98,
      },
    ]
  },

  async getAuditStream(): Promise<AuditEvent[]> {
    return civicStorage.getAuditEvents()
  },
}

