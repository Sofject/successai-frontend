import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'

import CreditBalance from './leadsFinder/CreditBalance'

const HeaderWithPopover = ({ title, usage }) => {
  const theme = useTheme()
  return (
    <Box
      sx={{
        width:
          title === 'InboxHub' || title === 'Onboarding Hub' || title === 'Campaigns'
            ? { xs: '100%', lg: 'calc(100% - 30px)', xl: 'calc(100% - 70px)' }
            : { xs: '100%', xl: 'calc(100% + 90px)' },
        display: 'flex',
        justifyContent: 'space-between',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: 'center',
        ...((title !== 'Lead Finder' && title !== 'Campaigns' && title !== 'Analytics' && title !== 'Accounts') && {
          borderBottom: '1px solid #E4E4E5',
          pb: 2,
          ml: { xs: '0px', lg: '-10px' },
          mb: { xs: 2, md: 3 },
        })
      }}
    >
      <Typography
        sx={{
          color: theme.palette.primary.primaryText,
          fontSize: { xs: '26px', md: '32px' },
          fontWeight: 700,
          lineHeight: '40px',
          letterSpacing: '0px',
          mb: { xs: 2, md: 0 }
        }}
      >
        {title}
      </Typography>
      {title === 'Lead Finder' && <CreditBalance usage={usage} />}
      {/* <WorkspaceSelector /> */}
    </Box>
  )
}

export default HeaderWithPopover
