import React, { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Popover,
  Stack,
  TextField,
  Typography,
  useTheme
} from '@mui/material'
import { Logo } from 'src/components/logo'
import { Add, Logout } from '@mui/icons-material'
import { removeAuthToken, useLogoutMutation } from 'src/services/auth-service.js'
import { TNNotification } from 'src/assets/topnav/TNNotification'
import { DropDown } from 'src/assets/general/DropDown'
import SubscriptionChecker from './SubscriptionChecker'
import { allowedDomains, config } from 'src/config'
import { useUser } from 'src/hooks/user'
const TOP_NAV_HEIGHT = 64

export const TopNav = () => {
  const [anchorEl, setAnchorEl] = useState(null)
  const [anchorEl2, setAnchorEl2] = useState(null)
  const [anchorEl3, setAnchorEl3] = useState(null)
  const [anchorEl4, setAnchorEl4] = useState(null)
  const [buttonClicked, setButtonClicked] = useState(false)
  const [isLogoutLoading, setIsLogoutLoading] = useState(false)
  const theme = useTheme()
  const navigate = useNavigate()
  const [logout] = useLogoutMutation()
  const user = useUser()

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
    setButtonClicked(!buttonClicked)
  }

  const handleClose = () => {
    setAnchorEl(null)
    setButtonClicked(!buttonClicked)
  }
  const handleClose2 = () => {
    setAnchorEl2(null)
    setButtonClicked(!buttonClicked)
  }
  const handleClick3 = (event) => {
    setAnchorEl3(event.currentTarget)
    setButtonClicked(!buttonClicked)
  }
  const handleClose3 = () => {
    setAnchorEl3(null)
    setButtonClicked(!buttonClicked)
  }
  const handleClose4 = () => {
    setAnchorEl4(null)
    setButtonClicked(!buttonClicked)
  }

  const open = Boolean(anchorEl)
  const open2 = Boolean(anchorEl2)
  const open3 = Boolean(anchorEl3)
  const open4 = Boolean(anchorEl4)
  const id = open ? 'simple-popover' : undefined

  const handleLogout = async () => {
    let currentDomain
    setIsLogoutLoading(true)
    await logout().unwrap()
    removeAuthToken()
    if (typeof window !== 'undefined') {
      currentDomain = window.location.hostname
    }
    window.location.href = allowedDomains.includes(currentDomain) ? '/login' : '/w-login'
  }

  useEffect(() => {
    if (!user) {
      return
    }
  
    if (user?.partnerAccountId) {
      if (window.Intercom) {
        window.Intercom('shutdown')
      }
      return
    }
  
    window.intercomSettings = {
      app_id: config.INTERCOM_APP_ID,
      name: `${user.name?.first} ${user.name?.last}`,
      email: user.email,
    }
  }, [user])
  
  return (
    <>
      <SubscriptionChecker navigate={navigate} />
      <Box
        component='header'
        sx={{
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          color: 'common.white',
          position: 'fixed',
          width: '100%',
          zIndex: (theme) => theme.zIndex.appBar,
          pr: buttonClicked && 1.9,
          borderBottom: '1px solid #E6E6E6'
        }}
      >
        <Stack
          direction='row'
          justifyContent='space-between'
          sx={{
            minHeight: TOP_NAV_HEIGHT,
            px: 3
          }}
        >
          <Stack alignItems='center' direction='row' spacing={3}>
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
              <Logo />
            </Box>
          </Stack>
          <Stack alignItems='center' direction='row' spacing={2}>
            {/* <IconButton onClick={handleClick4}>
              <Help />
            </IconButton> */}
            <IconButton onClick={handleClick3}>
              <TNNotification />
            </IconButton>
            {/* <IconButton
              sx={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#101828",
                backgroundColor: "#98A2B3",
                "&:hover": {
                  backgroundColor: "#98A2B3",
                },
              }}
              onClick={handleClick2}
            >
              M
            </IconButton> */}
            <Button
              sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}
              onClick={handleClick}
            >
              <Avatar
                sx={{
                  backgroundColor: theme?.palette.primary.light,
                  width: 35,
                  height: 35,
                  color: theme?.palette.primary.dark
                }}
              >
                {user?.name?.first.charAt(0).toUpperCase()}
                {user?.name?.last.charAt(0).toUpperCase()}
              </Avatar>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-start',
                  flexDirection: 'column',
                  mx: 1
                }}
              >
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '18px',
                    letterSpacing: '0em',
                    color: `${theme.palette.primary.primaryText}`
                  }}
                >
                  {' '}
                  {user?.name?.first} {user?.name?.last}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '13px',
                    fontWeight: 400,
                    lineHeight: '16px',
                    letterSpacing: '0em',
                    color: '#8181B0'
                  }}
                >
                  {user?.email}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <DropDown />
              </Box>
              {/*
              <Typography
                sx={{ fontFamily: "Inter, sans-serif", fontSize: "14px", fontWeight: 600, ml: 1 }}
              >
                {user?.name?.first} {user?.name?.last}
              </Typography> */}
            </Button>
          </Stack>
        </Stack>
      </Box>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: 200
          }}
        >
          <Button fullWidth sx={{ py: 2 }} onClick={() => navigate('/settingsUpdated')}>
            Settings
          </Button>
          <Button fullWidth sx={{ py: 2 }} onClick={handleLogout}>
            Logout
            {isLogoutLoading
              ? (
                <CircularProgress color='inherit' size={20} sx={{ ml: 1 }} />
                )
              : (
                <Logout fontSize='small' sx={{ ml: 1 }} />
                )}
          </Button>
        </Box>
      </Popover>
      <Popover
        id={id}
        open={open4}
        anchorEl={anchorEl4}
        onClose={handleClose4}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: 200
          }}
        >
          <Button fullWidth sx={{ py: 2 }}>
            Help
          </Button>
        </Box>
      </Popover>
      <Popover
        id={id}
        open={open3}
        anchorEl={anchorEl3}
        onClose={handleClose3}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: 200
          }}
        >
          <Typography sx={{ p: 2, fontSize: '14px', fontWeight: 600 }}>No notifications</Typography>
        </Box>
      </Popover>
      <Popover
        id={id}
        open={open2}
        anchorEl={anchorEl2}
        onClose={handleClose2}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: 200
          }}
        >
          <TextField
            fullWidth
            sx={{
              '& div': { borderRadius: 0, p: 1.5, px: 5 },
              '& div fieldset': { borderRadius: 0 }
            }}
            placeholder='Search'
            variant='filled'
          />
          <Button
            fullWidth
            sx={{ py: 2, backgroundColor: '#BCEBDA', borderRadius: 0, color: '#101828' }}
          >
            My Organization
          </Button>
          <Button fullWidth sx={{ py: 2, color: '#101828' }}>
            <Add fontSize='small' sx={{ mr: 1, color: '#101828' }} /> Create Workspace
          </Button>
        </Box>
      </Popover>
    </>
  )
}
