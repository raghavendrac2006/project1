import { useState, useEffect, useCallback } from 'react'
import { civicStorage } from '@/services/storage'
import { realtimeBus } from '@/services/eventBus'
import type { CiviqOneCardData, CiviqOneCardStatus } from './civiqone-card.types'

export function useCiviqOneCardData(): {
  data: CiviqOneCardData
  refresh: () => void
} {
  const computeCardData = useCallback((): CiviqOneCardData => {
    const identity = civicStorage.getIdentity()
    const user = civicStorage.getUser()
    const credentials = civicStorage.getCredentials()
    const accessGrants = civicStorage.getAccessGrants()
    const docs = civicStorage.getDocuments()

    const activeShares = accessGrants.filter(
      (g) => g.status === 'active' || g.status === 'expiring_soon'
    ).length
    const credentialCount = credentials.length > 0 ? credentials.length : docs.length

    let verificationStatus: CiviqOneCardStatus = 'verified'
    if (identity.status === 'suspended') {
      verificationStatus = 'locked'
    } else if (identity.status === 'pending') {
      verificationStatus = 'pending'
    }

    const rawId = identity.nationalId || user?.nationalId || 'CIV-NEW'
    const maskedCitizenId = identity.maskedNationalId || rawId
    const displayName = user?.name || identity.fullName || 'Verified Citizen'

    return {
      displayName,
      maskedCitizenId,
      rawCitizenId: rawId,
      verificationStatus,
      verificationReference: rawId,
      lastVerifiedAt: identity.issueDate || user?.memberSince || 'Verified',
      credentialCount,
      activeShares,
      photoUrl: identity.photoUrl || user?.avatar || '',
      phoneVerified: Boolean(user?.phone),
      emailVerified: Boolean(user?.email),
      mfaEnabled: true,
      dateOfBirth: identity.dateOfBirth || 'Not Set',
      bloodGroup: identity.bloodGroup || 'Not Set',
      digitalSignature: identity.digitalSignature || `SIG-${rawId}`,
      expiryDate: identity.expiryDate || 'Active',
    }
  }, [])

  const [data, setData] = useState<CiviqOneCardData>(computeCardData)

  const refresh = useCallback(() => {
    setData(computeCardData())
  }, [computeCardData])

  useEffect(() => {
    const unsub1 = realtimeBus.subscribe('CREDENTIAL_PROOF_GENERATED', () => refresh())
    const unsub2 = realtimeBus.subscribe('CONSENT_GRANTED', () => refresh())
    const unsub3 = realtimeBus.subscribe('CONSENT_REVOKED', () => refresh())
    const unsub4 = realtimeBus.subscribe('PRIVACY_LOCKDOWN', () => refresh())

    return () => {
      unsub1()
      unsub2()
      unsub3()
      unsub4()
    }
  }, [refresh])

  return { data, refresh }
}
