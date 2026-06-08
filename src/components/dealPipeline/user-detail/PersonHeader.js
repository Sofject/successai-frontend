import React from 'react'
import { Box, Typography, Avatar } from '@mui/material'
import VerifiedBadgeIcon from 'src/assets/dealPipeline/verified-badge.svg'

import SvgRenderer from '../SvgRenderer'

const PersonHeader = ({ name, title, email, emailStatus, logo }) => (
  <Box display='flex' alignItems='center' mb={2}>
    <Avatar
      src={logo || 'https://avatar.iran.liara.run/public/boy?username=Ash'}
      alt='User'
      sx={{ width: 50, height: 50, mr: 2 }}
    />
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}
      >
        <Typography variant='h6' sx={{ fontWeight: '700' }}>
          {name}
        </Typography>
        {emailStatus === 'verified' && <SvgRenderer src={VerifiedBadgeIcon} />}
      </Box>
      <Typography variant='body2' color='text.secondary' display='flex' alignItems='center'>
        {email}
      </Typography>
      <Typography
        variant='body2'
        color='text.secondary'
        display='flex'
        alignItems='center'
        sx={{
          color: '#8181B0',
          fontWeight: '500'
        }}
      >
        {title}
      </Typography>
    </Box>
  </Box>
)

export default PersonHeader
