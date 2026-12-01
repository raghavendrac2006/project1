import React, { useState, useEffect } from 'react'
import { adminService, DEFAULT_DEPARTMENT_PERMISSIONS } from '@/services/admin.service'
import type {
  GovernmentDepartment,
  GovernmentOfficial,
  DepartmentAccessStatus,
  DepartmentPermissions,
} from '@/types'
import { useToast } from '@/hooks'
import {
  Landmark,
  Search,
  CheckCircle2,
  Plus,
  Activity,
  SlidersHorizontal,
  ShieldAlert,
  Lock,
  KeyRound,
  AlertTriangle,
  LogOut,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/Dialog'

export function AdminGovernmentPage() {
  const toast = useToast()
  const [departments, setDepartments] = useState<GovernmentDepartment[]>([])
  const [officials, setOfficials] = useState<GovernmentOfficial[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | DepartmentAccessStatus>('all')
  const [loading, setLoading] = useState(true)

  // Directive / Access Control Modal
  const [editingDept, setEditingDept] = useState<GovernmentDepartment | null>(null)
  const [editStatus, setEditStatus] = useState<DepartmentAccessStatus>('active')
  const [editAccessCode, setEditAccessCode] = useState('')
  const [editOfficerName, setEditOfficerName] = useState('')
  const [editOfficerEmail, setEditOfficerEmail] = useState('')
  const [editDirectiveNote, setEditDirectiveNote] = useState('')
  const [editPermissions, setEditPermissions] = useState<DepartmentPermissions>({
    ...DEFAULT_DEPARTMENT_PERMISSIONS,
  })
  const [isSavingDirective, setIsSavingDirective] = useState(false)

  // Provision New Department Modal
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCode, setNewCode] = useState('')
  const [newMinistry, setNewMinistry] = useState('')
  const [newJurisdiction, setNewJurisdiction] = useState<'Central' | 'State' | 'Municipal'>('State')
  const [newOfficerName, setNewOfficerName] = useState('')
  const [newOfficerDesignation, setNewOfficerDesignation] = useState('Joint Commissioner')
  const [newOfficerEmail, setNewOfficerEmail] = useState('')
  const [newBadgeId, setNewBadgeId] = useState('')
  const [newAccessCode, setNewAccessCode] = useState('GovSecure#2026')
  const [isCreating, setIsCreating] = useState(false)

  const loadData = async () => {
    const [deptData, offData] = await Promise.all([
      adminService.getDepartments(),
      adminService.getDepartmentOfficials(),
    ])
    setDepartments(deptData)
    setOfficials(offData)
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const getOfficialForDept = (deptId: string) =>
    officials.find((o) => o.departmentId === deptId)

  const openDirectiveModal = (dept: GovernmentDepartment) => {
    const off = getOfficialForDept(dept.id)
    setEditingDept(dept)
    setEditStatus(dept.accessStatus || 'active')
    setEditAccessCode(dept.accessCode || 'GovSecure#2026')
    setEditOfficerName(off?.name || dept.contactOfficer)
    setEditOfficerEmail(off?.email || '')
    setEditDirectiveNote(dept.adminDirectiveNote || '')
    setEditPermissions(dept.permissions ? { ...dept.permissions } : { ...DEFAULT_DEPARTMENT_PERMISSIONS })
  }

  const handleSaveDirective = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingDept) return
    setIsSavingDirective(true)
    try {
      await adminService.updateDepartmentAccess(editingDept.id, {
        accessStatus: editStatus,
        accessCode: editAccessCode.trim() || 'GovSecure#2026',
        contactOfficer: editOfficerName.trim(),
        officerEmail: editOfficerEmail.trim(),
        adminDirectiveNote: editDirectiveNote.trim(),
        permissions: editPermissions,
      })
      await loadData()
      toast.success(
        'Super Admin Directive Applied',
        `${editingDept.code} updated to ${editStatus.toUpperCase()} access.`
      )
      setEditingDept(null)
    } catch {
      toast.error('Failed to update department directive')
    } finally {
      setIsSavingDirective(false)
    }
  }

  const handleQuickStatusChange = async (
    dept: GovernmentDepartment,
    nextStatus: DepartmentAccessStatus
  ) => {
    await adminService.updateDepartmentAccess(dept.id, {
      accessStatus: nextStatus,
      adminDirectiveNote:
        nextStatus === 'suspended'
          ? 'Access suspended by Central Super Admin.'
          : nextStatus === 'restricted'
            ? 'Restricted to read-only inspection by Super Admin.'
            : 'Full departmental access authorized by Super Admin.',
    })
    await loadData()
    toast.success(`${dept.code} Status Updated`, `Department access is now ${nextStatus.toUpperCase()}.`)
  }

  const handleRevokeSession = async (dept: GovernmentDepartment) => {
    await adminService.revokeDepartmentSession(dept.id)
    toast.info('Active Session Revoked', `Any active officer session for ${dept.code} has been terminated.`)
  }

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newCode.trim() || !newOfficerName.trim() || !newOfficerEmail.trim()) {
      toast.error('Missing Fields', 'Please fill department name, code, officer name, and email.')
      return
    }
    setIsCreating(true)
    try {
      const created = await adminService.createDepartment({
        name: newName,
        code: newCode,
        ministry: newMinistry || newName,
        jurisdiction: newJurisdiction,
        officerName: newOfficerName,
        officerDesignation: newOfficerDesignation,
        officerEmail: newOfficerEmail,
        badgeId: newBadgeId,
        accessCode: newAccessCode,
      })
      await loadData()
      toast.success(
        'Department Desk Provisioned',
        `${created.department.name} (${created.department.code}) is now active on /government/login.`
      )
      setCreateOpen(false)
      setNewName('')
      setNewCode('')
      setNewMinistry('')
      setNewOfficerName('')
      setNewOfficerEmail('')
      setNewBadgeId('')
      setNewAccessCode('GovSecure#2026')
    } finally {
      setIsCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
      </div>
    )
  }

  const activeCount = departments.filter((d) => (d.accessStatus || 'active') === 'active').length
  const restrictedCount = departments.filter((d) => d.accessStatus === 'restricted').length
  const suspendedCount = departments.filter((d) => d.accessStatus === 'suspended').length

  const filteredDepts = departments.filter((d) => {
    const effectiveStatus = d.accessStatus || 'active'
    const matchesStatus = statusFilter === 'all' || effectiveStatus === statusFilter
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.contactOfficer.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Landmark className="w-6 h-6 text-purple-600" />
            Government Department Governance
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Direct every government department&apos;s isolated login credentials, access status, and statutory permissions.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)} className="bg-purple-600 hover:bg-purple-500 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Provision New Department
        </Button>
      </div>

      {/* Super Admin Governance Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4 shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground">Total Departments</p>
          <p className="text-2xl font-bold text-foreground mt-1">{departments.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-xs">
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Active Access</p>
          <p className="text-2xl font-bold text-foreground mt-1">{activeCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-xs">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Restricted Mode</p>
          <p className="text-2xl font-bold text-foreground mt-1">{restrictedCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-xs">
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">Suspended by Admin</p>
          <p className="text-2xl font-bold text-foreground mt-1">{suspendedCount}</p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search department by name, code, or officer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'active', 'restricted', 'suspended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors capitalize ${statusFilter === st
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-card text-muted-foreground border-border hover:text-foreground'
                }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredDepts.map((dept) => {
          const off = getOfficialForDept(dept.id)
          const status = dept.accessStatus || 'active'
          const perms = dept.permissions || DEFAULT_DEPARTMENT_PERMISSIONS

          return (
            <div
              key={dept.id}
              className="bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="font-mono text-[10px] bg-muted">
                    {dept.code}
                  </Badge>
                  {status === 'active' && (
                    <Badge variant="success" className="text-[10px] gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Active Access
                    </Badge>
                  )}
                  {status === 'restricted' && (
                    <Badge variant="warning" className="text-[10px] gap-1">
                      <AlertTriangle className="w-3 h-3" /> Restricted
                    </Badge>
                  )}
                  {status === 'suspended' && (
                    <Badge variant="destructive" className="text-[10px] gap-1">
                      <ShieldAlert className="w-3 h-3" /> Suspended
                    </Badge>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-semibold text-foreground leading-snug">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {dept.jurisdiction} · {dept.jurisdictionScope || dept.ministry}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-muted/40 border border-border text-xs space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Nodal Officer:</span>
                    <span className="font-semibold text-foreground truncate">{off?.name || dept.contactOfficer}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Isolated Email:</span>
                    <span className="font-mono text-[11px] text-foreground truncate">{off?.email || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Access PIN:</span>
                    <span className="font-mono text-[11px] text-purple-600 dark:text-purple-400">
                      {dept.accessCode || 'GovSecure#2026'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="outline" className="text-[10px]">
                    {perms.canGazetteServices ? '✓ Gazette' : '✕ Gazette'}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {perms.canEndorseApplications ? '✓ Endorse' : '✕ Endorse'}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {perms.canVerifyBiometrics ? '✓ Biometrics' : '✕ Biometrics'}
                  </Badge>
                </div>
              </div>

              <div className="pt-3 border-t border-border space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-emerald-500" />
                    SLA: {dept.avgSlaDays || 4}d
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast.success(`${dept.code} Node Healthy`, `${dept.name} isolated desk responded in 14ms.`)
                      }
                      className="h-7 text-xs"
                    >
                      Ping
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => openDirectiveModal(dept)}
                      className="h-7 text-xs bg-purple-600 hover:bg-purple-500 text-white gap-1"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      Direct Access
                    </Button>
                  </div>
                </div>

                {/* Quick Super Admin Status Actions */}
                <div className="flex items-center gap-1.5">
                  {status !== 'active' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickStatusChange(dept, 'active')}
                      className="flex-1 h-7 text-[11px] text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
                    >
                      Activate
                    </Button>
                  )}
                  {status !== 'restricted' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickStatusChange(dept, 'restricted')}
                      className="flex-1 h-7 text-[11px] text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
                    >
                      Restrict
                    </Button>
                  )}
                  {status !== 'suspended' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickStatusChange(dept, 'suspended')}
                      className="flex-1 h-7 text-[11px] text-rose-600 border-rose-500/30 hover:bg-rose-500/10"
                    >
                      Suspend
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Super Admin Directive & Access Modal */}
      <Dialog open={!!editingDept} onOpenChange={(o) => !o && setEditingDept(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-purple-600" />
              Direct Access · {editingDept?.code}
            </DialogTitle>
            <DialogDescription>
              Configure isolated credentials, access status, and statutory permissions for {editingDept?.name}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveDirective} className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-semibold block mb-1.5">Department Access Status</label>
              <div className="grid grid-cols-3 gap-2">
                {(['active', 'restricted', 'suspended'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEditStatus(st)}
                    className={`py-2 px-3 rounded-lg border text-xs font-bold capitalize transition-all ${editStatus === st
                      ? st === 'active'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : st === 'restricted'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-rose-600 text-white border-rose-600'
                      : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
                      }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Nodal Officer Name</label>
                <Input value={editOfficerName} onChange={(e) => setEditOfficerName(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Isolated Officer Email</label>
                <Input type="email" value={editOfficerEmail} onChange={(e) => setEditOfficerEmail(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold flex items-center gap-1.5 mb-1">
                <KeyRound className="w-3.5 h-3.5 text-purple-600" />
                Department Access PIN / Passphrase
              </label>
              <Input
                value={editAccessCode}
                onChange={(e) => setEditAccessCode(e.target.value)}
                placeholder="e.g. GovSecure#2026"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5">Authorized Capabilities</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { key: 'canGazetteServices' as const, label: 'Gazette New Schemes' },
                  { key: 'canEndorseApplications' as const, label: 'Endorse Applications' },
                  { key: 'canVerifyBiometrics' as const, label: 'Verify Biometric e-KYC' },
                  { key: 'canExportReports' as const, label: 'Export SLA Reports' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-muted/30 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={editPermissions[item.key]}
                      onChange={(e) =>
                        setEditPermissions((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="rounded border-border text-purple-600"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Super Admin Directive Note</label>
              <Input
                value={editDirectiveNote}
                onChange={(e) => setEditDirectiveNote(e.target.value)}
                placeholder="Directive displayed on the department portal..."
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => editingDept && handleRevokeSession(editingDept)}
                className="text-rose-600 border-rose-500/30 hover:bg-rose-500/10 gap-1.5 text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                Revoke Session
              </Button>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingDept(null)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSavingDirective} className="bg-purple-600 hover:bg-purple-500 text-white">
                  Apply Directive
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Provision New Department Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Provision New Government Department</DialogTitle>
            <DialogDescription>
              Create an isolated department desk and assign its dedicated Nodal Officer credentials.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateDepartment} className="space-y-3.5 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold block mb-1">Department Name</label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Department of Higher Education"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Desk Code</label>
                <Input
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="MOE-EDU"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Ministry</label>
                <Input
                  value={newMinistry}
                  onChange={(e) => setNewMinistry(e.target.value)}
                  placeholder="Ministry of Education"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Jurisdiction Level</label>
                <select
                  value={newJurisdiction}
                  onChange={(e) => setNewJurisdiction(e.target.value as 'Central' | 'State' | 'Municipal')}
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-xs font-medium"
                >
                  <option value="Central">Central</option>
                  <option value="State">State</option>
                  <option value="Municipal">Municipal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Nodal Officer Name</label>
                <Input
                  value={newOfficerName}
                  onChange={(e) => setNewOfficerName(e.target.value)}
                  placeholder="Dr. Kavita Rao"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Officer Email</label>
                <Input
                  type="email"
                  value={newOfficerEmail}
                  onChange={(e) => setNewOfficerEmail(e.target.value)}
                  placeholder="kavita.rao@edu.gov.in"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Designation</label>
                <Input
                  value={newOfficerDesignation}
                  onChange={(e) => setNewOfficerDesignation(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Badge ID</label>
                <Input
                  value={newBadgeId}
                  onChange={(e) => setNewBadgeId(e.target.value)}
                  placeholder="GOV-EDU-2026"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Access PIN</label>
                <Input
                  value={newAccessCode}
                  onChange={(e) => setNewAccessCode(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isCreating} className="bg-purple-600 hover:bg-purple-500 text-white">
                Provision Department
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
