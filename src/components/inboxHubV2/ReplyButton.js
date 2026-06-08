'use client'

import { IHReply } from '@assets/inboxHub/InboxHubIcons'
import { Button, Typography, useMediaQuery } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'

export default function ReplyButton ({ onClick }) {
  const theme = useTheme()
  const isSmallLaptop = useMediaQuery('(max-width:1024px)')

  return (
    <Button
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
        lineHeight: '18px',
        py: 1,
        color: theme.palette.primary.contrastText,
        backgroundColor: theme.palette.primary.main,
        '&:hover': {
          color: theme.palette.primary.contrastText,
          backgroundColor: alpha(theme.palette.primary.main, 0.8)
        },
        minWidth: { xs: '2rem', sm: '2rem', md: '2rem', lg: '2rem', xl: '2rem' }
      }}
      onClick={onClick}
    >
      {isSmallLaptop ? '' : <IHReply />}
      <Typography
        sx={{
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '18px',
          color: '#ffffff',
          ml: '5px'
        }}
      >
        Reply
      </Typography>
    </Button>
  )
}
