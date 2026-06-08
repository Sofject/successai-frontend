import { Box, CircularProgress, Typography } from '@mui/material'
import { useCallback, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

const GoogleRedirect = () => {
  const [searchParams] = useSearchParams()

  const createAccount = useCallback(async () => {
    const code = searchParams.get('code')
    const state = searchParams.get('state')

    let targetOrigin
    if (state) {
      targetOrigin = JSON.parse(decodeURIComponent(state))?.origin
    }
    const message = { provider: 'google_oauth', code }
    window.opener.postMessage(message, targetOrigin)
    window.close()
  }, [searchParams])

  useEffect(() => {
    createAccount()
  }, [createAccount])

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column'
          }}
        >
          <CircularProgress color='success' />
          <Typography
            sx={{
              mt: 3,
              fontWeight: 600,
              fontSize: '18px',
              color: 'rgba(0,0,0,0.5)',
              textAlign: 'center'
            }}
          >
            Adding your account...
          </Typography>
        </Box>
      </Box>
    </>
  )
}

export default GoogleRedirect
