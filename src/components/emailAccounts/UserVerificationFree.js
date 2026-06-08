import { useState, useEffect } from 'react'
import { useGetCurrentPlanQuery } from 'src/services/billing-service.js'
import { useGetMeQuery } from 'src/services/user-service'
import { useSelector } from 'react-redux'

const UserVerificationFree = () => {
  const { data: user, refetch: refetchUser } = useGetMeQuery()
  const [, setUserSumoPlanKey] = useState('')
  const { data: currentPlan } = useGetCurrentPlanQuery()
  const [, setUserSumoPlan] = useState(false)
  const [expiresSubscription, setExpiresSubscription] = useState('')
  const freeAccountsLimit = useSelector((state) => state.accounts)

  const isAppSumoUserTrialPeriod = ((user && (user?.assignedPlan && user?.assignedPlan?.length > 0) && user?.isAppSumoRefund) && freeAccountsLimit.length >= 0)
  let isFreeTrailUser = false
  if (isAppSumoUserTrialPeriod || isAppSumoUserTrialPeriod == null) {
    isFreeTrailUser = (!expiresSubscription && freeAccountsLimit.length >= 0)
  }
  const isDisabledButtonFree = isAppSumoUserTrialPeriod || isFreeTrailUser

  useEffect(() => {
    const expiresSubscription =
      currentPlan?.subscription?.sendingWarmup?.expiresAt ||
      currentPlan?.subscription?.leads?.expiresAt
    setUserSumoPlan(user?.isAppSumoRefund)
    setUserSumoPlanKey(user?.appSumoCode)
    setExpiresSubscription(expiresSubscription)
    refetchUser()
  }, [currentPlan, freeAccountsLimit])

  return isDisabledButtonFree
}

export default UserVerificationFree
