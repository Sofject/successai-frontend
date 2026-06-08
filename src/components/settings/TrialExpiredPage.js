import { Box, Typography, useTheme } from '@mui/material'
import { useGetCurrentPlanQuery } from 'src/services/billing-service.js'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGetMeQuery } from 'src/services/user-service'
import { removeAuthToken, useLogoutMutation } from 'src/services/auth-service.js'
import LogoutButton from 'src/components/LogoutButton'
import HeaderWithPopover from '../HeaderWithPopover.js'
import BilingPage from './BillingPage.js'
import { useAuth } from 'src/auth/auth'

const Page = () => {
  const theme = useTheme()
  const { data: currentPlan } = useGetCurrentPlanQuery()
  const { data: user } = useGetMeQuery()
  const navigate = useNavigate()
  const [type, setType] = useState('')
  const [logout] = useLogoutMutation()
  const { canEdit } = useAuth()

  const expiresSubscription = currentPlan?.subscription?.sendingWarmup?.expiresAt ||
                             currentPlan?.subscription?.leads?.expiresAt

  const freeTrialExpiresSubscription = currentPlan?.freeTrialExpiresAt

  const haveSubscription = currentPlan?.subscription?.sendingWarmup?.active ||
                          currentPlan?.subscription?.leads?.active ||
                          (user?.assignedPlan?.length > 0 && !user?.isAppSumoRefund)

  useEffect(() => {
    if (!currentPlan) return

    const currentDate = new Date()

    if (haveSubscription) {
      const isWeeklyPlanActive =
        currentPlan?.subscription?.sendingWarmup?.planType === 'weekly' &&
        new Date(currentPlan?.subscription?.sendingWarmup?.expiresAt) > currentDate

      if (isWeeklyPlanActive) {
        navigate('/')
        return
      }
    } else {
      if (freeTrialExpiresSubscription && new Date(freeTrialExpiresSubscription) > currentDate) {
        navigate('/')
        return
      }
    }

    if (expiresSubscription && new Date(currentDate) > new Date(expiresSubscription)) {
      setType('subscription')
    } else if (freeTrialExpiresSubscription && new Date(currentDate) > new Date(freeTrialExpiresSubscription)) {
      setType('trial')
    }
  }, [haveSubscription, expiresSubscription, freeTrialExpiresSubscription, navigate, currentPlan])

  const handleLogout = async () => {
    await logout().unwrap()
    removeAuthToken()
    window.location.href = '/login'
  }

  return type === ''
    ? (
      <></>
      )
    : (
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
          flexDirection: 'column',
          p: 8,
          overflowX: 'hidden'
        }}
      >
        <HeaderWithPopover title='Trial Expiry' />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '85%',
            flexDirection: 'column'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'column',
              width: '100%'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                width: '75%',
                flexDirection: 'column',
                mb: 3
              }}
            >
              {' '}
              <Typography
                sx={{
                  color: theme.palette.primary.primaryText,
                  fontSize: '24px',
                  fontWeight: 900,
                  lineHeight: '32px',
                  letterSpacing: '0px'
                }}
              >
                {type === 'trial'
                  ? 'Hey there! 🌱 Your 7-day free trial has come to an end.'
                  : type === 'subscription'
                    ? 'Hey there! 🌱 Your subscription has come to an end.'
                    : 'Hey there! 🌱'}
              </Typography>
              <Typography
                sx={{
                  color: '#8181B0',
                  fontSize: '16px',
                  fontWeight: 400,
                  lineHeight: '24px',
                  letterSpacing: '0px',
                  mt: 2
                }}
              >
                We've been so excited to be part of your growth journey so far. At Success.ai, we're
                more than just a tool - we're your partners in infinite growth. Our dedicated team
                works around the clock to put over 700 million verified leads right at your
                fingertips.
              </Typography>
              <Typography
                sx={{
                  color: '#8181B0',
                  fontSize: '16px',
                  fontWeight: 400,
                  lineHeight: '24px',
                  letterSpacing: '0px',

                  mt: 2
                }}
              >
                We genuinely want to see you thrive, and we're here for you 24/7. For the cost of a
                daily cup of coffee, you can continue to harness the full power of Success.ai every
                day for an entire month.
              </Typography>
              <Typography
                sx={{
                  color: theme.palette.primary.primaryText,
                  fontSize: '16px',
                  fontWeight: 600,
                  lineHeight: '24px',
                  letterSpacing: '0px',
                  mt: 3
                }}
              >
                🚀 <span style={{ fontWeight: 900 }}>Join us on this journey!</span> Dive back in and
                let's achieve greatness together.
              </Typography>
            </Box>

            {/* <BillingAndUsage mode='trial' /> */}
            <BilingPage mode='trial' canEdit={canEdit} />
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                width: '100%'
              }}
            >
              <LogoutButton onClick={handleLogout} />
            </Box>
          </Box>
        </Box>
      </Box>
      )
}

export default Page
