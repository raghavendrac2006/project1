import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { governmentService, buildJurisdictionOfficerEmail } from '@/services/government.service'
import { civicStorage } from '@/services/storage'
import { ROUTES } from '@/constants/routes'
import { useTheme } from '@/hooks'
import type { GovernmentDepartment, GovernmentOfficial, GovJurisdictionContext } from '@/types'
import {
  Landmark,
  Shield,
  Lock,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Building2,
  Search,
  Briefcase,
  HeartPulse,
  Truck,
  DollarSign,
  Sun,
  Moon,
  Scale,
  ShieldCheck,
  ShieldAlert,
  Home,
  Eye,
  EyeOff,
  ChevronDown,
  AlertTriangle,
  FileCheck2,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface TerritoryItem {
  name: string
  code: string
  capital: string
  type: 'State' | 'Union Territory'
  portalName: string
}

const ALL_JURISDICTIONS: TerritoryItem[] = [
  // 28 States
  { name: 'Andhra Pradesh', code: 'AP', capital: 'Amaravati', type: 'State', portalName: 'MeeSeva Portal' },
  { name: 'Arunachal Pradesh', code: 'AR', capital: 'Itanagar', type: 'State', portalName: 'e-Service Arunachal' },
  { name: 'Assam', code: 'AS', capital: 'Dispur', type: 'State', portalName: 'Sewa Setu Assam' },
  { name: 'Bihar', code: 'BR', capital: 'Patna', type: 'State', portalName: 'RTPS Bihar Portal' },
  { name: 'Chhattisgarh', code: 'CG', capital: 'Raipur', type: 'State', portalName: 'e-District Chhattisgarh' },
  { name: 'Goa', code: 'GA', capital: 'Panaji', type: 'State', portalName: 'Goa Online Portal' },
  { name: 'Gujarat', code: 'GJ', capital: 'Gandhinagar', type: 'State', portalName: 'Digital Gujarat Portal' },
  { name: 'Haryana', code: 'HR', capital: 'Chandigarh', type: 'State', portalName: 'Antyodaya Saral Haryana' },
  { name: 'Himachal Pradesh', code: 'HP', capital: 'Shimla', type: 'State', portalName: 'e-District Himachal' },
  { name: 'Jharkhand', code: 'JH', capital: 'Ranchi', type: 'State', portalName: 'JharSewa Jharkhand' },
  { name: 'Karnataka', code: 'KA', capital: 'Bengaluru', type: 'State', portalName: 'Seva Sindhu Karnataka' },
  { name: 'Kerala', code: 'KL', capital: 'Thiruvananthapuram', type: 'State', portalName: 'e-District Kerala' },
  { name: 'Madhya Pradesh', code: 'MP', capital: 'Bhopal', type: 'State', portalName: 'MP e-District Lok Seva' },
  { name: 'Maharashtra', code: 'MH', capital: 'Mumbai', type: 'State', portalName: 'Aaple Sarkar Maharashtra' },
  { name: 'Manipur', code: 'MN', capital: 'Imphal', type: 'State', portalName: 'e-District Manipur' },
  { name: 'Meghalaya', code: 'ML', capital: 'Shillong', type: 'State', portalName: 'e-District Meghalaya' },
  { name: 'Mizoram', code: 'MZ', capital: 'Aizawl', type: 'State', portalName: 'Mizoram Citizen Portal' },
  { name: 'Nagaland', code: 'NL', capital: 'Kohima', type: 'State', portalName: 'e-District Nagaland' },
  { name: 'Odisha', code: 'OD', capital: 'Bhubaneswar', type: 'State', portalName: 'Odisha One Portal' },
  { name: 'Punjab', code: 'PB', capital: 'Chandigarh', type: 'State', portalName: 'Sewa Kendra Punjab' },
  { name: 'Rajasthan', code: 'RJ', capital: 'Jaipur', type: 'State', portalName: 'e-Mitra Rajasthan' },
  { name: 'Sikkim', code: 'SK', capital: 'Gangtok', type: 'State', portalName: 'Sikkim Citizen Service Portal' },
  { name: 'Tamil Nadu', code: 'TN', capital: 'Chennai', type: 'State', portalName: 'TNeGA e-Sevai Tamil Nadu' },
  { name: 'Telangana', code: 'TS', capital: 'Hyderabad', type: 'State', portalName: 'MeeSeva 2.0 Telangana' },
  { name: 'Tripura', code: 'TR', capital: 'Agartala', type: 'State', portalName: 'e-District Tripura' },
  { name: 'Uttar Pradesh', code: 'UP', capital: 'Lucknow', type: 'State', portalName: 'e-District Uttar Pradesh' },
  { name: 'Uttarakhand', code: 'UK', capital: 'Dehradun', type: 'State', portalName: 'e-District Uttarakhand' },
  { name: 'West Bengal', code: 'WB', capital: 'Kolkata', type: 'State', portalName: 'Duare Sarkar WB' },

  // 8 Union Territories
  { name: 'Andaman and Nicobar Islands', code: 'AN', capital: 'Port Blair', type: 'Union Territory', portalName: 'e-District Andaman' },
  { name: 'Chandigarh', code: 'CH', capital: 'Chandigarh', type: 'Union Territory', portalName: 'e-JanSampark Chandigarh' },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', code: 'DH', capital: 'Daman', type: 'Union Territory', portalName: 'e-Sugam Citizen Portal' },
  { name: 'Delhi (NCT)', code: 'DL', capital: 'New Delhi', type: 'Union Territory', portalName: 'e-District Delhi NCT' },
  { name: 'Jammu and Kashmir', code: 'JK', capital: 'Srinagar / Jammu', type: 'Union Territory', portalName: 'e-UNNAT J&K Portal' },
  { name: 'Ladakh', code: 'LA', capital: 'Leh', type: 'Union Territory', portalName: 'e-District UT Ladakh' },
  { name: 'Lakshadweep', code: 'LD', capital: 'Kavaratti', type: 'Union Territory', portalName: 'Lakshadweep Service Portal' },
  { name: 'Puducherry', code: 'PY', capital: 'Puducherry', type: 'Union Territory', portalName: 'e-District Puducherry' },
]

function getDepartmentIcon(code: string) {
  const c = code.toUpperCase()
  if (c.includes('MORTH') || c.includes('TRANS')) return Truck
  if (c.includes('REV') || c.includes('LAND')) return MapPin
  if (c.includes('HEALTH') || c.includes('NHA')) return HeartPulse
  if (c.includes('FIN') || c.includes('CBDT')) return DollarSign
  if (c.includes('AGRI') || c.includes('SOLAR') || c.includes('MNRE')) return Sun
  if (c.includes('FOOD') || c.includes('DFPD')) return Briefcase
  if (c.includes('LABOUR') || c.includes('EPFO')) return Scale
  if (c.includes('BBMP') || c.includes('CIVIC')) return Building2
  if (c.includes('CPGRAMS') || c.includes('NIC')) return ShieldCheck
  return Landmark
}

function getStatusPill(status?: GovernmentDepartment['accessStatus']) {
  if (status === 'suspended') {
    return {
      label: 'Suspended',
      classes: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
      dot: 'bg-rose-500',
    }
  }
  if (status === 'restricted') {
    return {
      label: 'Restricted',
      classes: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
      dot: 'bg-amber-500',
    }
  }
  return {
    label: 'Active',
    classes: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    dot: 'bg-emerald-500',
  }
}

export function GovernmentLoginPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const departments = useMemo(() => civicStorage.getGovDepartments(), [])
  const officials = useMemo(() => civicStorage.getGovOfficials(), [])

  const getOfficialForDept = (deptId: string): GovernmentOfficial | undefined =>
    officials.find((o) => o.departmentId === deptId)

  // Step 1: Governance tier & State / UT jurisdiction
  const [govTier, setGovTier] = useState<'Central' | 'State' | 'Union Territory'>('State')
  const [selectedTerritoryCode, setSelectedTerritoryCode] = useState<string>('KA')
  const [territoryMenuOpen, setTerritoryMenuOpen] = useState(false)
  const [territorySearch, setTerritorySearch] = useState('')

  // Step 2: Searchable Department Access Picker (closed by default)
  const initialDept = departments[0]
  const [selectedDeptId, setSelectedDeptId] = useState(initialDept?.id || 'dept_transport')
  const [deptMenuOpen, setDeptMenuOpen] = useState(false)
  const [deptSearch, setDeptSearch] = useState('')

  // Credentials
  const initialEmail = initialDept
    ? buildJurisdictionOfficerEmail(initialDept, getOfficialForDept(initialDept.id), 'KA')
    : 'morth.ka@gov.in'
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState(initialDept?.accessCode || 'GovSecure#2026')
  const [showPassword, setShowPassword] = useState(false)
  const [hardwareDsc, setHardwareDsc] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const territoryRef = useRef<HTMLDivElement>(null)
  const deptRef = useRef<HTMLDivElement>(null)

  // Close dropdown popovers on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (territoryRef.current && !territoryRef.current.contains(event.target as Node)) {
        setTerritoryMenuOpen(false)
      }
      if (deptRef.current && !deptRef.current.contains(event.target as Node)) {
        setDeptMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentDept = departments.find((d) => d.id === selectedDeptId) || departments[0]
  const currentOfficial = currentDept ? getOfficialForDept(currentDept.id) : undefined

  const territoriesForTier = useMemo(
    () => ALL_JURISDICTIONS.filter((t) => t.type === govTier),
    [govTier]
  )

  const filteredTerritories = useMemo(() => {
    const q = territorySearch.trim().toLowerCase()
    if (!q) return territoriesForTier
    return territoriesForTier.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.capital.toLowerCase().includes(q) ||
        t.portalName.toLowerCase().includes(q)
    )
  }, [territoriesForTier, territorySearch])

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase()
    if (!q) return departments
    return departments.filter((d) => {
      const off = getOfficialForDept(d.id)
      return (
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.ministry.toLowerCase().includes(q) ||
        (off?.name.toLowerCase().includes(q) ?? false)
      )
    })
  }, [departments, deptSearch, officials])

  const activeTerritory =
    govTier === 'Central'
      ? undefined
      : territoriesForTier.find((t) => t.code === selectedTerritoryCode) || territoriesForTier[0]

  const currentJurisdiction: GovJurisdictionContext =
    govTier === 'Central'
      ? {
          level: 'Central',
          code: 'IN',
          name: 'Government of India (Central)',
          portalName: 'National Central Secretariat',
          capital: 'New Delhi',
        }
      : {
          level: govTier,
          code: activeTerritory?.code || 'KA',
          name: activeTerritory?.name || 'Karnataka',
          portalName: activeTerritory?.portalName || 'State Portal',
          capital: activeTerritory?.capital || 'Bengaluru',
        }

  const syncCredentialsFor = (dept: GovernmentDepartment, jurCode: string) => {
    const off = getOfficialForDept(dept.id)
    setEmail(buildJurisdictionOfficerEmail(dept, off, jurCode))
    setPassword(dept.accessCode || 'GovSecure#2026')
    setError(null)
  }

  const handleTierChange = (tier: 'Central' | 'State' | 'Union Territory') => {
    setGovTier(tier)
    setTerritoryMenuOpen(false)
    setTerritorySearch('')
    if (tier === 'Central') {
      if (currentDept) syncCredentialsFor(currentDept, 'IN')
    } else {
      const firstInTier = ALL_JURISDICTIONS.find((t) => t.type === tier)
      const nextCode = firstInTier?.code || 'KA'
      setSelectedTerritoryCode(nextCode)
      if (currentDept) syncCredentialsFor(currentDept, nextCode)
    }
  }

  const handleSelectTerritory = (item: TerritoryItem) => {
    setSelectedTerritoryCode(item.code)
    setTerritoryMenuOpen(false)
    setTerritorySearch('')
    if (currentDept) syncCredentialsFor(currentDept, item.code)
  }

  const handleSelectDepartment = (dept: GovernmentDepartment) => {
    setSelectedDeptId(dept.id)
    setDeptMenuOpen(false)
    setDeptSearch('')
    syncCredentialsFor(dept, currentJurisdiction.code)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentDept) return
    setLoading(true)
    setError(null)
    try {
      await governmentService.login(email, currentDept.id, password, currentJurisdiction)
      navigate(ROUTES.GOVERNMENT.DASHBOARD)
    } catch (err) {
      setError((err as Error).message || 'Authentication failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const deptStatus = getStatusPill(currentDept?.accessStatus)
  const isSuspended = currentDept?.accessStatus === 'suspended'
  const DeptIcon = currentDept ? getDepartmentIcon(currentDept.code) : Landmark

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between relative font-sans transition-colors duration-200">
      {/* Calm ambient backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_-15%,rgba(37,99,235,0.07),transparent)] dark:bg-[radial-gradient(ellipse_75%_60%_at_50%_-15%,rgba(37,99,235,0.16),transparent)] pointer-events-none" />

      {/* Clean Official Header */}
      <header className="relative z-20 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        <Link to={ROUTES.ROOT} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-800 p-1.5 shrink-0 group-hover:scale-105 transition-transform">
            <img src="/civiqone-icon.png" alt="CiviQone" className="h-full w-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight font-display">
                Civi<span className="text-[#E11D48]">Q</span>one{' '}
                <span className="text-blue-600 dark:text-blue-400 font-black text-xs px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">
                  GOV
                </span>
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              National Civic Governance Gateway · Union, 28 States & 8 UTs
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          <Link
            to={ROUTES.ROOT}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content: Balanced, Calm, Trust-Focused Layout */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* LEFT COLUMN (6 cols): Public Trust & Accountable Governance */}
        <section className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>Sovereign Public Governance · DPDP Act 2023</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight font-display">
              Accountable Governance.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600 dark:from-blue-400 dark:to-emerald-400">
                Built for Public Trust.
              </span>
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Every Union Ministry, State Directorate, and Union Territory department operates inside its own verified, strictly isolated workspace—protecting citizen privacy while guaranteeing transparent, timely public service.
            </p>
          </div>

          {/* 3 Clean Society Trust Pillars */}
          <div className="space-y-3.5">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Dedicated State, UT &amp; Department Access
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Each department across all 28 States, 8 Union Territories, and Central Ministries authenticates exclusively into its own statutory docket with zero cross-department leakage.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Citizen Consent &amp; Zero-Trust Verification
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Officers inspect only the minimum attributes authorized by citizens for a specific scheme or application, backed by cryptographic integrity checks.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Transparent SLA &amp; Signed Audit Accountability
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Every citizen verification, approval, and gazette action is time-stamped and cryptographically signed to uphold public trust and statutory timelines.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              28 States
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              8 Union Territories
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              {departments.length} Isolated Department Desks
            </span>
          </div>
        </section>

        {/* RIGHT COLUMN (6 cols): Clean Progressive Officer Sign-In Card */}
        <section className="lg:col-span-6">
          <div className="bg-white dark:bg-slate-900/95 backdrop-blur-md p-6 sm:p-8 shadow-xl rounded-3xl border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight font-display">
                    Officer Desk Sign-In
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Choose your jurisdiction and search your department
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${deptStatus.classes}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${deptStatus.dot}`} />
                {deptStatus.label}
              </span>
            </div>

            {/* 1. Governance Level Switcher */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                1. Governance Level
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {(['Central', 'State', 'Union Territory'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleTierChange(tier)}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all ${
                      govTier === tier
                        ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs border border-slate-200/80 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tier === 'Central' ? 'Central' : tier === 'State' ? 'State (28)' : 'UT (8)'}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Searchable State / Union Territory Picker (Closed until clicked) */}
            {govTier !== 'Central' && (
              <div ref={territoryRef} className="relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  2. {govTier === 'State' ? 'State Government' : 'Union Territory'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setTerritoryMenuOpen((o) => !o)
                    setDeptMenuOpen(false)
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 hover:border-blue-500 flex items-center justify-between gap-2 text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                        {currentJurisdiction.name} ({currentJurisdiction.code})
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                        {currentJurisdiction.portalName} · Capital: {currentJurisdiction.capital}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      territoryMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {territoryMenuOpen && (
                  <div className="absolute z-30 mt-1.5 w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                    <div className="p-2 border-b border-slate-200 dark:border-slate-800 relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoFocus
                        value={territorySearch}
                        onChange={(e) => setTerritorySearch(e.target.value)}
                        placeholder={`Search ${govTier === 'State' ? '28 states' : '8 union territories'}...`}
                        className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
                      {filteredTerritories.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-4">
                          No matching {govTier.toLowerCase()} found.
                        </p>
                      ) : (
                        filteredTerritories.map((item) => {
                          const selected = item.code === currentJurisdiction.code
                          return (
                            <button
                              key={item.code}
                              type="button"
                              onClick={() => handleSelectTerritory(item)}
                              className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                                selected
                                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="block truncate">
                                  {item.name}{' '}
                                  <span className="font-mono text-[10px] text-slate-500">
                                    ({item.code})
                                  </span>
                                </span>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                                  {item.portalName}
                                </span>
                              </div>
                              {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                            </button>
                          )
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. Searchable Department Access Dictionary (Hidden until user clicks / searches) */}
            <div ref={deptRef} className="relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                {govTier === 'Central' ? '2.' : '3.'} Department Access Desk
              </label>
              <button
                type="button"
                onClick={() => {
                  setDeptMenuOpen((o) => !o)
                  setTerritoryMenuOpen(false)
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 hover:border-blue-500 flex items-center justify-between gap-2 text-left transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <DeptIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                      {currentDept?.name || 'Select Department'}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                      {currentDept?.code} · {currentOfficial?.name || currentDept?.contactOfficer}
                    </span>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    deptMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {deptMenuOpen && (
                <div className="absolute z-30 mt-1.5 w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                  <div className="p-2 border-b border-slate-200 dark:border-slate-800 relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoFocus
                      value={deptSearch}
                      onChange={(e) => setDeptSearch(e.target.value)}
                      placeholder="Search department by name, code, or officer..."
                      className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="max-h-60 overflow-y-auto p-1.5 space-y-1">
                    {filteredDepartments.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">
                        No matching department found.
                      </p>
                    ) : (
                      filteredDepartments.map((dept) => {
                        const ItemIcon = getDepartmentIcon(dept.code)
                        const off = getOfficialForDept(dept.id)
                        const selected = dept.id === currentDept?.id
                        const itemStatus = getStatusPill(dept.accessStatus)
                        return (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => handleSelectDepartment(dept)}
                            className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                              selected
                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ItemIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                              <div className="min-w-0">
                                <span className="font-semibold block truncate">{dept.name}</span>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                                  {dept.code} · {off?.name || dept.contactOfficer}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 text-[9px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${itemStatus.classes}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${itemStatus.dot}`} />
                              {itemStatus.label}
                            </span>
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Suspension / Restriction Notices (no admin wording/buttons) */}
            {isSuspended && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Department Access Temporarily Suspended</p>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    This department desk is currently paused under central governance policy.
                  </p>
                </div>
              </div>
            )}

            {currentDept?.accessStatus === 'restricted' && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Read-Only Inspection Mode</p>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    Scheme publishing and approvals are temporarily restricted for this desk.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 4. Officer Credentials Form */}
            <form className="space-y-4 pt-1" onSubmit={handleLogin}>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Official GovID / NIC Email
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer.name@gov.in"
                  className="bg-slate-50 dark:bg-slate-950/80 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs h-10"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Department Passphrase / Access PIN
                  </label>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    {currentJurisdiction.code} · {currentDept?.code}
                  </span>
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950/80 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs h-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hardwareDsc}
                  onChange={(e) => setHardwareDsc(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                />
                <span>Verify with PKI Smart Card / USB Digital Signature Token</span>
              </label>

              <Button
                type="submit"
                disabled={loading || isSuspended}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 shadow-md shadow-blue-600/20 text-xs h-11 disabled:opacity-50"
              >
                {loading
                  ? 'Verifying Isolated Desk Access...'
                  : isSuspended
                    ? 'Desk Access Currently Suspended'
                    : `Sign In to ${currentJurisdiction.code} · ${currentDept?.code || 'GOV'} Desk`}
                {!isSuspended && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
            </form>

            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              Isolated access for <strong className="text-slate-700 dark:text-slate-200">{currentJurisdiction.name}</strong> ·{' '}
              <strong className="text-slate-700 dark:text-slate-200">{currentDept?.code}</strong>
            </p>
          </div>
        </section>
      </main>

      {/* Clean Sovereign Footer */}
      <footer className="relative z-20 border-t border-slate-200/80 dark:border-slate-900 bg-white/90 dark:bg-slate-950/90 px-4 sm:px-8 py-3 text-center text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>© 2026 National Portal of India · Digital Public Infrastructure</span>
        <span>Official Secrets Act 1923 · DPDP Act 2023 · Zero-Trust Department Isolation</span>
      </footer>
    </div>
  )
}
