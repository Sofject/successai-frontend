import AppBar from '@mui/material/AppBar'
import { Box, Alert } from '@mui/material'
import IconButton from '@mui/material/IconButton'

import MenuIcon from '@mui/icons-material/Menu'
import Toolbar from '@mui/material/Toolbar'
import { Link as RouterLink } from 'react-router-dom'
import { Logo } from 'src/components/logo'
import VerificationLink from '../verification-link'
import { useTheme } from '@emotion/react'

const topNavHeight = 64

const TopBar = ({ handleDrawerToggle, user, isMobile, isLoading }) => {
  const theme = useTheme()
  return (
    <>
      <AppBar
        position='fixed'
        sx={{
          width: '100vw',
          height: topNavHeight,
          display: {
            xs: 'block',
            '@media (min-width:1001px)': {
              display: 'none'
            }
          }
        }}
      >
        <Toolbar sx={{ display: 'flex', width: '100%', justifyContent: 'space-between' }}>
          <Box
            component={RouterLink}
            to='/'
            sx={{
              ml: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '150px',
              height: '30px'
            }}
          >
            {
              !theme.themeLogo
                ? (<Logo color='white' logoTextColor='white' />)
                : (<img src={theme.themeLogo} alt='company' maxWidth={100} height={50} />)
            }
          </Box>
          <IconButton
            color='inherit'
            aria-label='open drawer'
            edge='start'
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { lg: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Box>
        {user && !isLoading && !user?.emailVerified && isMobile && (
          <Alert
            variant='outlined'
            severity='warning'
            sx={{
              backgroundColor: '#fff',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '14px',
              marginTop: '65px'
            }}
          >
            Your account needs verification to access all features.
            <VerificationLink />
          </Alert>
        )}
      </Box>
    </>
  )
}

export default TopBar
