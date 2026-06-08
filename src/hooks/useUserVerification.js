import { useEffect, useState, useMemo, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { config, planNames } from 'src/config'
import { useGetCurrentPlanQuery } from 'src/services/billing-service.js'
import { useGetMeAndWorkspaceQuery } from 'src/services/user-service'
import { useGetAccountsLengthMutation } from 'src/services/account-service'
import { useGetPartnerUsageQuery } from 'src/services/partnerUser-service'

const useUserVerification = (options = {}) => {
  const { fetchAccountData = false } = options
  const [totalEmailAccountCount, setTotalEmailAccountCount] = useState(0)
  const [accountUsage, setAccountUsage] = useState(0)
  const { data, isLoading: isUserDataLoading } = useGetMeAndWorkspaceQuery(undefined, {
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
    refetchOnReconnect: false
  })
  const { data: currentPlan, isLoading: isPlanLoading } = useGetCurrentPlanQuery(undefined, {
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
    refetchOnReconnect: false
  })
  const [getAccountsLength, { isLoading: isAccountsLoading }] = useGetAccountsLengthMutation(undefined, {
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
    refetchOnReconnect: false
  })
  const { data: usage } = useGetPartnerUsageQuery()
  const accountsLimit = useSelector((state) => state.accounts)
  const { _id: workspaceId } = useSelector((state) => state.workspace)
  const user = useSelector((state) => state.user || [])

  const advanceApis = { successai_tier1_: true, successai_tier2_: true, successai_tier3_: true, successai_tier4_: false, successai_tier5_: false }
  const newAppSumoPlans = { successai_tier1_: true, successai_tier2_: true, successai_tier3_: true, successai_tier4_: true, successai_tier5_: true }
  const appSumoPlanNames = { successai_tier1_: 'License Tier 1', successai_tier2_: 'License Tier 2', successai_tier3_: 'License Tier 3', successai_tier4_: 'License Tier 4', successai_tier5_: 'License Tier 5' }
  const newAppSumoEmailExports = { successai_tier1_: false, successai_tier2_: false, successai_tier3_: true, successai_tier4_: true, successai_tier5_: true }
  const newAppSumoLeadExports = { successai_tier1_: false, successai_tier2_: false, successai_tier3_: false, successai_tier4_: true, successai_tier5_: true }

  const isWhiteLabelUser = user?.isWhiteLabelUser;
  const isLoading = isUserDataLoading || isPlanLoading || isAccountsLoading

  // Helper functions to determine user type
  const isAppSumoUser = () => data?.workspace?.assignedPlan?.length > 0 && !data?.workspace?.isAppSumoRefund
  const newAppSumoUser = () => isAppSumoUser() && newAppSumoPlans[data?.workspace?.assignedPlan]
  const isEarlyBirdAccessUser = () => data?.workspace?.isEarlyBirdAccessUser && !data?.workspace?.isEarlyBirdDealRefund

  const isPaidUser = () => {
    if (!data?.workspace || !currentPlan) return false

    const warmupPlan = currentPlan.subscription?.sendingWarmup
    const leadsPlan = currentPlan.subscription?.leads

    const isWarmupPaid = warmupPlan?.planType !== 'weekly' && new Date(warmupPlan?.expiresAt) > new Date()
    const isLeadsPaid = new Date(leadsPlan?.expiresAt) > new Date()

    return isWarmupPaid || isLeadsPaid || isWhiteLabelUser
  }

  const fetchAccountsData = useCallback(async () => {
    if (workspaceId) {
      try {
        const res = await getAccountsLength({ workspaceId })
        setTotalEmailAccountCount(res?.data?.total || 0)
        setAccountUsage(res?.data?.emailAccountUsage || 0)
        return res?.data
      } catch (error) {
        return null
      }
    }
    return null
  }, [workspaceId, getAccountsLength])

  const checkIfDisableButton = useCallback(() => {
    if (isWhiteLabelUser) {
      return totalEmailAccountCount >= accountUsage
    }

    if (!user?.emailVerified && !isPaidUser()) {
      return true
    }

    if (newAppSumoUser()) {
      return totalEmailAccountCount >= accountUsage
    }

    if (isAppSumoUser() || isEarlyBirdAccessUser()) {
      return false
    }

    if ((totalEmailAccountCount ?? accountsLimit.length) >= accountUsage && !isPaidUser()) {
      return true
    }

    if (isPaidUser()) {
      const planId = currentPlan?.subscription?.sendingWarmup?.planId || currentPlan?.subscription?.leads?.planId
      const plan = planNames[planId]

      if (plan?.includes('Starter') && (accountUsage > 0 ? totalEmailAccountCount >= accountUsage : totalEmailAccountCount >= 5)) return true
      if (plan?.includes('Growth') && (accountUsage > 0 ? totalEmailAccountCount >= accountUsage : totalEmailAccountCount >= 100)) return true
      if (plan?.includes('Infinity') && (accountUsage > 0 ? totalEmailAccountCount >= accountUsage : totalEmailAccountCount >= 250)) return true
    }
    return false
  }, [isWhiteLabelUser, totalEmailAccountCount, accountUsage, user?.emailVerified, isPaidUser, newAppSumoUser, isAppSumoUser, isEarlyBirdAccessUser, accountsLimit.length, currentPlan])

  // Only fetch account data if explicitly requested
  useEffect(() => {
    if (fetchAccountData && workspaceId) {
      fetchAccountsData()
    }
  }, [fetchAccountData, fetchAccountsData, workspaceId])

  const isExcludedIntegrationFeature = useMemo(() => {
    return usage?.enableAllIntegration !== true
  }, [usage])

  const hasAnyLeadPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentLeadPlanId = currentPlan?.subscription?.leads?.priceId || currentPlan?.subscription?.leads?.planId

    const specificLeadPlanIds = [
      config.LEAD_MONTHLY_STARTER,
      config.LEAD_YEARLY_STARTER,
      config.LEADS_MONTHLY_GROWTH_PRICE_ID,
      config.LEADS_YEARLY_GROWTH_PRICE_ID,
      config.LEAD_MONTHLY_INFINITY,
      config.LEAD_YEARLY_INFINITY
    ]

    const hasSpecificLeadPlan = typeof currentLeadPlanId === 'string' && currentLeadPlanId && specificLeadPlanIds.includes(currentLeadPlanId)
    return hasSpecificLeadPlan
  }, [currentPlan])

  const hasAnyOutreachPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentOutreachPlanId = currentPlan?.subscription?.sendingWarmup?.priceId || currentPlan?.subscription?.sendingWarmup?.planId

    const specificOutreachPlanIds = [
      config.OUTREACH_MONTHLY_STARTER,
      config.OUTREACH_YEARLY_STARTER,
      config.OUTREACH_MONTHLY_GROWTH,
      config.OUTREACH_YEARLY_GROWTH,
      config.OUTREACH_MONTHLY_INFINITY,
      config.OUTREACH_YEARLY_INFINITY
    ]

    const hasSpecificOutreachPlan = typeof currentOutreachPlanId === 'string' && currentOutreachPlanId && specificOutreachPlanIds.includes(currentOutreachPlanId)
    return hasSpecificOutreachPlan
  }, [currentPlan])

  const hasAnyLeadsStarterPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentLeadPlanId = currentPlan?.subscription?.leads?.priceId || currentPlan?.subscription?.leads?.planId
    const specificLeadPlanIds = [
      config.LEAD_MONTHLY_STARTER,
      config.LEAD_YEARLY_STARTER
    ]
    const hasSpecificStarterLeadPlan = typeof currentLeadPlanId === 'string' && currentLeadPlanId && specificLeadPlanIds.includes(currentLeadPlanId)
    return hasSpecificStarterLeadPlan
  }, [currentPlan])

  const hasAnyLeadsGrowthPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentLeadPlanId = currentPlan?.subscription?.leads?.priceId || currentPlan?.subscription?.leads?.planId
    const specificLeadPlanIds = [
      config.LEAD_MONTHLY_GROWTH,
      config.LEAD_YEARLY_GROWTH
    ]
    const hasSpecificGrowthLeadPlan = typeof currentLeadPlanId === 'string' && currentLeadPlanId && specificLeadPlanIds.includes(currentLeadPlanId)
    return hasSpecificGrowthLeadPlan
  }, [currentPlan])

  const hasAnyLeadsInfinityPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentLeadPlanId = currentPlan?.subscription?.leads?.priceId || currentPlan?.subscription?.leads?.planId
    const specificLeadPlanIds = [
      config.LEAD_MONTHLY_INFINITY,
      config.LEAD_YEARLY_INFINITY
    ]
    const hasSpecificInfinityLeadPlan = typeof currentLeadPlanId === 'string' && currentLeadPlanId && specificLeadPlanIds.includes(currentLeadPlanId)
    return hasSpecificInfinityLeadPlan
  }, [currentPlan])

  const hasAnyOutreachStarterPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentOutreachPlanId = currentPlan?.subscription?.sendingWarmup?.priceId || currentPlan?.subscription?.sendingWarmup?.planId
    const specificOutreachPlanIds = [
      config.OUTREACH_MONTHLY_STARTER,
      config.OUTREACH_YEARLY_STARTER
    ]
    const hasSpecificStarterOutreachPlan = typeof currentOutreachPlanId === 'string' && currentOutreachPlanId && specificOutreachPlanIds.includes(currentOutreachPlanId)
    return hasSpecificStarterOutreachPlan
  }, [currentPlan])

  const hasAnyOutreachGrowthPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentOutreachPlanId = currentPlan?.subscription?.sendingWarmup?.priceId || currentPlan?.subscription?.sendingWarmup?.planId
    const specificOutreachPlanIds = [
      config.OUTREACH_MONTHLY_GROWTH,
      config.OUTREACH_YEARLY_GROWTH
    ]
    const hasSpecificGrowthOutreachPlan = typeof currentOutreachPlanId === 'string' && currentOutreachPlanId && specificOutreachPlanIds.includes(currentOutreachPlanId)
    return hasSpecificGrowthOutreachPlan
  }, [currentPlan])

  const hasAnyOutreachInfinityPlan = useMemo(() => {
    if (!currentPlan) return false
    const currentOutreachPlanId = currentPlan?.subscription?.sendingWarmup?.priceId || currentPlan?.subscription?.sendingWarmup?.planId
    const specificOutreachPlanIds = [
      config.OUTREACH_MONTHLY_INFINITY,
      config.OUTREACH_YEARLY_INFINITY
    ]
    const hasSpecificInfinityOutreachPlan = typeof currentOutreachPlanId === 'string' && currentOutreachPlanId && specificOutreachPlanIds.includes(currentOutreachPlanId)
    return hasSpecificInfinityOutreachPlan
  }, [currentPlan])

  return {
    isAppSumoUser: isAppSumoUser(),
    newAppSumoUser: newAppSumoUser(),
    isEarlyBirdAccessUser: isEarlyBirdAccessUser(),
    isPaidUser: isPaidUser(),
    isFreeUser: !isAppSumoUser() && !isEarlyBirdAccessUser() && !isPaidUser() && !newAppSumoUser(),
    shouldDisableButton: checkIfDisableButton(),
    advancedApiButton: data?.workspace?.assignedPlan ? advanceApis[data?.workspace.assignedPlan] : false,
    buyersIntendFields: !isAppSumoUser() && !isEarlyBirdAccessUser() && !isPaidUser() && !newAppSumoUser(),
    accountsLimit,
    appSumoPlanNames,
    newAppSumoEmailExports: data?.workspace?.assignedPlan ? newAppSumoEmailExports[data?.workspace.assignedPlan] : false,
    newAppSumoLeadExports: data?.workspace?.assignedPlan ? newAppSumoLeadExports[data?.workspace.assignedPlan] : false,
    isWhiteLabelUser,
    isPartner: user.isPartner,
    isTeamMember: user.isTeamMember,
    partnerAccountId: user.partnerAccountId,
    isLoading,
    isExcludedIntegrationFeature,
    totalEmailAccountCount,
    accountUsage,
    hasAnyLeadPlan,
    hasAnyOutreachPlan,
    hasAnyLeadsStarterPlan,
    hasAnyLeadsGrowthPlan,
    hasAnyLeadsInfinityPlan,
    hasAnyOutreachStarterPlan,
    hasAnyOutreachGrowthPlan,
    hasAnyOutreachInfinityPlan,
    fetchAccountsData
  }
}

export default useUserVerification
