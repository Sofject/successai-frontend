import { Box, CircularProgress, Typography } from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useVerifyMutation } from 'src/services/auth-service.js'
import toast from 'react-hot-toast'
import { config } from 'src/config'
const VerifyPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [verify] = useVerifyMutation()
  const [expired, setExpired] = useState(false)
  const fetchTokens = useCallback(async () => {
    const token = searchParams.get('token')
    const skipUpdate = searchParams.get('skipUpdate')
    const authTokenSearch = searchParams.get('auth_token')
    const priceId = searchParams.get('priceId')
    const leadFinder = searchParams.get('leadFinder')
    const lead = searchParams.get('lead')
    const company = searchParams.get('company')
    const search = searchParams.get('search')
    const companySearch = searchParams.get('companySearch')

    // Helper function to build leadFinder redirect URL
    const getLeadFinderRedirectUrl = () => {
      if (lead) {
        return `/leadFinder?lead=${lead}`
      } else if (company) {
        return `/leadFinder?company=${company}`
      } else if (search) {
        return `/leadFinder?search=${search}`
      } else if (companySearch) {
        return `/leadFinder?companySearch=${companySearch}`
      }
      return '/leadFinder'
    }

    const setAuthToken = (authToken) => localStorage.setItem('auth_token', authToken)
    const authToken = localStorage.getItem('auth_token')
    if (
      authToken && priceId === config.FREE_USER_PRICE && skipUpdate === null &&
      window.location.pathname === '/verify'
    ) {
      if (leadFinder === 'true') {
        navigate(getLeadFinderRedirectUrl())
      } else {
        navigate(`/onboardinghub`)
      }
      return
    } else if (authToken && window.location.pathname === '/verify' && skipUpdate === null ) {
      if (leadFinder === 'true') {
        navigate(getLeadFinderRedirectUrl())
      } else {
        navigate('/settingsUpdated/signup/billing')
      }
      return
    }

    try {
      if (authTokenSearch) {
        try {
          setAuthToken(authTokenSearch)
          if (leadFinder === 'true') {
            navigate(getLeadFinderRedirectUrl())
          } else if (priceId && priceId !== config.FREE_USER_PRICE) {
            navigate(
              `/settingsUpdated/signup/billing`
            )
          } else {
            navigate(`/onboardinghub`)
          }
          return
        } catch (error) {
        }
      }
     else {
      const { authToken } = await verify({ token, skipUpdate: skipUpdate === 'true' }).unwrap()
      setAuthToken(authToken)
      const pwreset = searchParams.get('pwreset')
      if (leadFinder === 'true') {
        navigate(getLeadFinderRedirectUrl())
      } else if (pwreset) {
        navigate('/settingsUpdated?pwreset=true')
      } else {
        navigate('/settingsUpdated')
        }
    }
    } catch (error) {
      setExpired(true)
      toast.error('Link expired')
    }
  }, [searchParams, verify, navigate])

  useEffect(() => {
    fetchTokens()
  }, [fetchTokens])

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100vw',
          height: '100vh'
        }}
      >
        {!expired
          ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column'
              }}
            >
              {' '}
              <CircularProgress color='success' />
              <Typography
                sx={{ mt: 3, fontWeight: 600, color: 'rgba(0,0,0,0.5)', textAlign: 'center' }}
              >
                <span style={{ fontSize: '18px' }}>Please hold a minute</span> <br /> while we are
                verifying{' '}
              </Typography>
            </Box>
            )
          : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column'
              }}
            >
              {' '}
              <Typography
                sx={{ mt: 3, fontWeight: 600, color: 'rgba(0,0,0,0.5)', textAlign: 'center' }}
              >
                <span style={{ fontSize: '18px' }}>Link is expired</span> <br /> Try resending
                verification link{' '}
              </Typography>
            </Box>
            )}
      </Box>
    </>
  )
}

export default VerifyPage
