import React from 'react'
import { Card, Typography, Button, Box, useTheme } from '@mui/material'
import { WarningAmber } from '@mui/icons-material'

const WarmupBounceWarningPopup = ({
  account,
  onClose,
  onEnableWarmup
}) => {
  const theme = useTheme()
  if (!account || !account.warmup) return null

  const warmupStatus = account.warmup.status
  const isFirstBounce = warmupStatus === 'first_warmup_bounce'
  const isSecondBounce = warmupStatus === 'second_warmup_bounce'

  const firstBounceMessage = "Your warmup function is disabled because the warmup emails were getting bounced due to non-existence / mis-configuration of DNS records. It's highly recommended to properly configure following records:"
  const secondBounceMessage = (
    <>
      Your warmup function is disabled because the warmup emails were getting bounced due to non-existence / mis-configuration of DNS records.
      <br />
      <strong>Please contact support to enable warmup</strong>
    </>
  )

  const warningMessage = isFirstBounce ? firstBounceMessage : secondBounceMessage
  const dnsRecords = ['SPF', 'DKIM Record', 'DMARC']

  const handleEnableClick = async () => {
    await onEnableWarmup()
    onClose()
  }

  const handleRemindMeClick = () => {
    onClose()
  }

  const handleContactSupportClick = () => {
    openIntercomChat()
  }

  const openIntercomChat = () => {
    if (window.Intercom) {
      window.Intercom('trackEvent', 'Email account warmup initiated')
    }
  }

  return (
    <Card sx={{ width: '416px', borderRadius: '16px', padding: '24px', marginBottom: '8px', margin: '0px auto' }}>
      <Box display='flex' flexDirection='column' gap='8px'>
        <Box display='flex' justifyContent='space-between' alignItems='flex-start'>
          <Box display='flex' alignItems='center' gap='12px'>
            <WarningAmber sx={{ color: '#004EEB', fontSize: 15 }} />
            <Typography
              variant='h6'
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: '15px',
                lineHeight: '20px',
                color: '#004EEB'
              }}
            >
              Warmup Disabled
            </Typography>
          </Box>
        </Box>
        <Box>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 500,
              fontSize: '13px',
              lineHeight: '20px',
              color: '#425466',
              mb: 1
            }}
          >
            {warningMessage}
          </Typography>
          {isFirstBounce &&
            <Box>
              <ul style={{
                display: 'flex',
                flexWrap: 'nowrap',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                paddingLeft: 0,
                listStyle: 'none'
              }}
              >
                {dnsRecords.map((record, index) => (
                  <li
                    key={index} style={{
                      marginRight: '24px',
                      flexShrink: 0
                    }}
                  >
                    <Typography
                      variant='body2' sx={{
                        color: '#425466',
                        fontWeight: 600,
                        fontSize: '13px',
                        lineHeight: '20px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      • {record}
                    </Typography>
                  </li>
                ))}
              </ul>
            </Box>}
        </Box>

        <Box display='flex' justifyContent='flex-end' gap={2}>
          {isFirstBounce && (
            <>
              <Button
                id='Remind Me Later'
                sx={{
                  fontSize: { xs: '10px', sm: '12px', md: '13px', lg: '14', xl: '14px' },
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0em',
                  color: 'inherit',
                  minWidth: 'fit-content',
                  borderRadius: '8px',
                  height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' }
                }}
                variant='outlined'
                size='small'
                onClick={handleRemindMeClick}
                title='Remind Me Later'
                color='inherit'
              >
                Remind Me Later
              </Button>
              <Button
                id='Enable Warmup'
                sx={{
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark,
                    boxShadow: 10
                  },
                  fontSize: { xs: '10px', sm: '12px', md: '13px', lg: '14px', xl: '14px' },
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0em',
                  color: 'white',
                  minWidth: 'fit-content',
                  backgroundColor: theme.palette.primary.main,
                  borderRadius: '8px',
                  height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' }
                }}
                variant='outlined'
                size='small'
                onClick={handleEnableClick}
                title='Enable Warmup'
              >
                Enable Warmup
              </Button>
            </>
          )}
          {isSecondBounce && (
            <>
              <Button onClick={handleContactSupportClick} variant='contained' sx={{ textTransform: 'none', fontSize: '12px' }}>
                Contact Support
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Card>
  )
}

export default WarmupBounceWarningPopup
