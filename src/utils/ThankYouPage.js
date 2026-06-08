import { useEffect, useState } from 'react'
import { Box, Typography, Button, Stack, Paper } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { Logo } from 'src/components/logo'
import { planNames } from 'src/config.js'

const ThankYouPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [planName, setPlanName] = useState('')
  const handleRedirect = () => {
    navigate('/')
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const encodedData = params.get('data')

    if (encodedData) {
      try {
        const decodedData = JSON.parse(atob(encodedData))
        setEmail(decodedData?.email)
        const matchedPlanName = planNames[decodedData?.priceId]
        setPlanName(matchedPlanName || 'Unknown Plan')
      } catch (error) {
      }
    }
  }, [])

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        bgcolor: 'linear-gradient(180deg, #eef2f7, #ffffff)',
        padding: 4
      }}
    >
      <Box sx={{ textAlign: 'center', marginTop: 6 }}>
        <Logo sx={{ width: 80, height: 80 }} />
      </Box>

      <Paper
        elevation={3}
        sx={{
          maxWidth: 900,
          width: '100%',
          textAlign: 'center',
          borderRadius: 4,
          padding: 4
        }}
      >
        <Typography
          variant='h3'
          sx={{
            fontWeight: 'bold',
            marginBottom: 2,
            color: '#3f51b5'
          }}
        >
          🎉 Thank You for Subscribing!
        </Typography>
        <Typography
          variant='h6'
          sx={{ marginBottom: 3, fontSize: '1.2rem', color: '#555' }}
        >
          You’ve successfully subscribed to the <strong>{planName}</strong>.
          <strong style={{ color: '#3f51b5' }}>{email}</strong>.
        </Typography>

        <Stack
          direction='row'
          spacing={2}
          justifyContent='center'
          sx={{
            flexWrap: 'wrap',
            gap: 3,
            marginTop: 4,
            marginBottom: 4
          }}
        >
          {[
            { text: 'Access to premium features', icon: '✅' },
            { text: 'Exclusive customer support', icon: '💬' },
            { text: 'Priority access to new tools', icon: '🚀' }
          ].map((benefit, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '200px',
                height: '200px',
                borderRadius: '16px',
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
                bgcolor: '#f9fafc',
                padding: 2,
                textAlign: 'center'
              }}
            >
              <Typography variant='h4' sx={{ marginBottom: 1 }}>
                {benefit.icon}
              </Typography>
              <Typography variant='body1' sx={{ color: '#333' }}>
                {benefit.text}
              </Typography>
            </Box>
          ))}
        </Stack>

        <Button
          variant='contained'
          size='large'
          sx={{
            bgcolor: '#3f51b5',
            color: '#fff',
            fontWeight: 'bold',
            paddingX: 4,
            textTransform: 'none',
            '&:hover': {
              bgcolor: '#334296'
            }
          }}
          onClick={handleRedirect}
        >
          Go to Dashboard
        </Button>
      </Paper>

      <Box
        sx={{
          textAlign: 'center',
          marginBottom: 4,
          color: '#8181B0',
          fontSize: '13px',
          fontWeight: 500,
          lineHeight: '18px'
        }}
      >
        2024 Success.ai, All right Reserved
      </Box>
    </Box>
  )
}

export default ThankYouPage
