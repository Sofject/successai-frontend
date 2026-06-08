'use client'

import { Button, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { IHForward } from '@assets/inboxHub/InboxHubIcons'

export default function ForwardButton ({ onClick }) {
  const theme = useTheme()
  const isSmallLaptop = useMediaQuery('(max-width:1024px)')

  return (
    <Button
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 400,
        lineHeight: '18px',
        py: 1,
        color: theme.palette.primary.primaryText,
        border: '1px solid #E4E4E5',
        backgroundColor: 'white',
        '&:hover': {
          backgroundColor: 'white'
        },
        minWidth: { xs: '2rem', sm: '2rem', md: '2rem', lg: '2rem', xl: '2rem' }
      }}
      onClick={onClick}
    >
      {isSmallLaptop ? '' : <IHForward />}
      <Typography
        sx={{
          fontSize: '14px',
          fontWeight: 600,
          lineHeight: '18px',
          color: '#000000',
          ml: '5px'
        }}
      >
        Forward
      </Typography>
    </Button>
  )
}
