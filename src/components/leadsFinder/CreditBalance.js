import React from 'react'
import { Box, Typography, Divider, Tooltip } from '@mui/material'
import { ExportBlueIcon } from 'src/icons/export'
import { InfoIcon } from 'src/icons/infoIcon'
import VerifiedIcon from '@mui/icons-material/Verified'
import { useTheme } from '@mui/material/styles'
const CreditBalance = ({ usage }) => {
  // Helper function to format numbers with commas
  const formatNumber = (num) => {
    return num?.toLocaleString() || '0'
  }
  const theme = useTheme()
  const stats = [
    { icon: <VerifiedIcon sx={{ color: theme.palette.primary.main, height: '20px', width: '20px' }} />, label: 'Verification Credits', value: formatNumber(usage?.bounceCredit) },
    { icon: <ExportBlueIcon />, label: 'Contact Credits', value: formatNumber(usage?.leadsCredits) }
  ]

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        border: '1px solid #D7D9E6',
        borderRadius: '6px',
        padding: { xs: '8px 12px', sm: '6px 12px' },
        minWidth: { xs: '100%', sm: 'fit-content' },
        gap: { xs: 0.5, sm: 0 }
      }}
    >
      {/* Header with title and info icon */}
      <Box
        sx={{
          display: { xs: 'flex', sm: 'none' },
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: { xs: '4px', sm: '0' },
          width: '100%'
        }}
      >
        <Typography
          sx={{
            fontSize: '13px',
            fontWeight: 700,
            color: '#333333'
          }}
        >
          Credits balance:
        </Typography>
        <InfoIcon
          sx={{
            fontSize: '16px',
            color: '#9DA4B7'
          }}
        />
      </Box>

      {/* Stats container - different layout for mobile and desktop */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'row', sm: 'row' },
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          marginTop: { xs: '6px', sm: '0' },
          gap: { xs: 2, sm: 0 }
        }}
      >
        {stats.map((stat, index) => (
          <Box
            key={stat.label}
            sx={{
              display: 'flex',
              flex: 1,
              justifyContent: 'flex-start',
              gap: { xs: 2, md: 0 }
            }}
          >
            <Box sx={{
              width: '100%',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', md: 'center' },
              justifyContent: 'space-between',
              gap: 0.5
            }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {stat.icon}
                <Typography sx={{ fontSize: { xs: '12px', md: '13px' }, fontWeight: '700', textWrap: 'nowrap' }}>{stat.label}: </Typography>
              </Box>
              <Typography sx={{ fontSize: { xs: '12px', md: '13px' }, fontWeight: '400', textWrap: 'nowrap', ml: { xs: 3, md: 0 } }}>{stat.value}</Typography>
            </Box>

            {/* Divider - adjust for mobile/desktop */}
            {index < stats.length - 1 && (
              <Divider
                orientation='vertical'
                flexItem
                sx={{
                  height: { xs: '40px', sm: '22px' },
                  borderColor: '#D7D9E6',
                  mx: { xs: '4px', sm: '8px' }
                }}
              />
            )}
          </Box>
        ))}
      </Box>
      <Tooltip title='Used when exporting leads or adding them to campaigns or lists.' placement='bottom' arrow>
        <InfoIcon sx={{
          fontSize: '16px',
          marginLeft: '5px',
          color: '#9DA4B7',
          display: { xs: 'none', sm: 'block' }
        }}
        />
      </Tooltip>
    </Box>
  )
}

export default CreditBalance
