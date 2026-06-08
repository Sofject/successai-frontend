import { Box, Typography, Tabs, Tab, useMediaQuery } from '@mui/material'
import PropTypes from 'prop-types'
import { useLocation, useNavigate, Outlet } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from 'src/auth/auth'
import { useGetMeAndWorkspaceQuery } from 'src/services/user-service'
import UpgradePage from 'src/components/settings/BillingPage'
import UsagePage from 'src/components/settings/UsagePage'
import MyAccountPage from 'src/components/settings/MyAccountPage'
import WorkspacePage from 'src/components/settings/WorkspacePage'
import BlocklistPage from 'src/components/settings/BlocklistPage'
import { useTheme } from '@mui/material/styles'
import { useSelector } from 'react-redux'
import useUserVerification from 'src/hooks/useUserVerification'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'
import { styled } from '@mui/system'

const StyledTabs = styled(Tabs)(({ theme }) => ({
  backgroundColor: '#E1E3EC',
  minHeight: '44px',
  padding: 4,
  width: '100%',
  maxWidth: '900px',
  border: '1px solid #D7D9E6',
  borderRadius: '8px',
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    maxWidth: '100%'
  },
  '& .MuiTabs-indicator': {
    height: '100%',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: 'white',
    zIndex: 0
  },
  '& .MuiTabs-flexContainer': {
    [theme.breakpoints.down('md')]: {
      justifyContent: 'flex-start'
    }
  },
  '& .MuiTabs-scrollButtons': {
    color: theme.palette.text.secondary,
    '&.Mui-disabled': {
      opacity: 0.3
    }
  }
}))

const StyledTab = styled(Tab)(({ theme }) => ({
  color: theme.palette.text.secondary,
  minHeight: '36px',
  zIndex: 1,
  textTransform: 'none',
  fontWeight: 600,
  borderRadius: '6px',
  fontSize: '14px',
  minWidth: 'auto',
  [theme.breakpoints.down('sm')]: {
    fontSize: '0.875rem',
    minWidth: '120px', // Ensure consistent width for scrolling
    padding: '6px 16px',
    whiteSpace: 'nowrap'
  },
  '&.Mui-selected': {
    color: theme.palette.primary.main
  }
}))

function CustomTabPanel (props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
      style={{ width: '100%' }}
    >
      {value === index && (
        <Box sx={{}}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  )
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
}

const SettingsUpdated = ({ tab }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const fromCreateWorkspace = location.state?.fromCreateWorkspace || false
  const { isExcludedIntegrationFeature } = useUserVerification()

  const { canEdit, canDelete } = useAuth()

  if (fromCreateWorkspace) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column'
        }}
      >
        <UpgradePage
          fromCreateWorkspace={fromCreateWorkspace}
          canEdit={canEdit}
          canDelete={canDelete}
        />
      </Box>
    )
  }

  // Original implementation for the regular settings page
  const theme = useTheme()
  const user = useSelector((state) => state.user)
  const isPartner = user?.isPartner
  const partnerAccountId = user?.partnerAccountId
  const { data, refetch } = useGetMeAndWorkspaceQuery()
  const isWhitelabelUser = isPartner || partnerAccountId

  // Map tab names to values
  const getTabValue = (tabName) => {
    if (isWhitelabelUser) {
      // Whitelabel users
      if (isExcludedIntegrationFeature) {
        // Integrations tab is hidden
        switch (tabName) {
          case 'myAccount': return 0
          case 'Plan&Usage': return 1
          case 'blocklist': return 2
          default: return 0
        }
      } else {
        // Integrations tab is shown
        switch (tabName) {
          case 'myAccount': return 0
          case 'Plan&Usage': return 1
          case 'integrations': return 2
          case 'blocklist': return 3
          default: return 0
        }
      }
    } else {
      // Non-whitelabel users
      switch (tabName) {
        case 'myAccount': return 0
        case 'Plan&Usage': return 1
        case 'upgrade': return 2
        case 'workspace': return 3
        case 'integrations': return 4
        case 'blocklist': return 5
        default: return 0
      }
    }
  }

  const [value, setValue] = useState(getTabValue(tab))
  const [selectedTimeline, setSelectedTimeline] = useState(data?.workspace)

  // Map values back to tab names for navigation
  const getTabRoute = (tabValue) => {
    if (isWhitelabelUser) {
      // Whitelabel users
      if (isExcludedIntegrationFeature) {
        // Integrations tab is hidden
        switch (tabValue) {
          case 0: return 'myAccount'
          case 1: return 'planusage'
          case 2: return 'blocklist'
          default: return 'myAccount'
        }
      } else {
        // Integrations tab is shown
        switch (tabValue) {
          case 0: return 'myAccount'
          case 1: return 'planusage'
          case 2: return 'integrations'
          case 3: return 'blocklist'
          default: return 'myAccount'
        }
      }
    } else {
      // Non-whitelabel users
      switch (tabValue) {
        case 0: return 'myAccount'
        case 1: return 'planusage'
        case 2: return 'upgrade'
        case 3: return 'workspace'
        case 4: return 'integrations'
        case 5: return 'blocklist'
        default: return 'myAccount'
      }
    }
  }

  const handleChange = (event, newValue) => {
    setValue(newValue)
    if (newValue === 0) {
      refetch()
    }

    // Navigate to the corresponding route
    const route = getTabRoute(newValue)
    navigate(`/settingsUpdated/${route}`)
  }

  const handleWorkspaceChange = (timeline) => {
    setSelectedTimeline(timeline)
  }

  useEffect(() => {
    setValue(getTabValue(tab))
  }, [tab, isPartner, partnerAccountId, isExcludedIntegrationFeature])

  // logic to determine if integration tab should be shown
  const shouldShowIntegrations = () => {
    if (isWhitelabelUser) {
      // For whitelabel users, show only if NOT excluded
      return !isExcludedIntegrationFeature
    }
    // For normal SuccessAI users, always show
    return true
  }

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // Determine variant based on screen size
  const getTabsVariant = () => {
    if (isMobile) return 'scrollable'
    return 'fullWidth'
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        width: '100%',
        height: '100%',
        overflowY: 'scroll',
        '&::-webkit-scrollbar': {
          display: 'none' // Hide scrollbar for WebKit browsers
        }
      }}
    >
      <Box
        sx={{
          width: '96%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center'
        }}
      >

        <Box
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexDirection: 'row',
            pb: 2
          }}
        >
          <HeaderWithPopoverUpdated
            title='Settings'
            onWorkspaceChange={handleWorkspaceChange}
            selectedTimeline={selectedTimeline}
          />
        </Box>
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-start', alignItems: 'center', ml: 0 }}>
          <StyledTabs
            value={value}
            onChange={handleChange}
            variant={getTabsVariant()}
            scrollButtons='auto'
            allowScrollButtonsMobile
            aria-label='subscription tabs'
            sx={{
              width: '100%',
              '& .MuiTabs-scrollButtons': {
                [theme.breakpoints.down('sm')]: {
                  display: 'flex' // Show scroll buttons on mobile
                }
              }
            }}
          >
            <StyledTab label='My Account' />
            <StyledTab label='Plan & Usage' />
            {!isWhitelabelUser && (
              <StyledTab label='Upgrade' />
            )}
            {!isWhitelabelUser && (
              <StyledTab label='Workspace' />
            )}
            {shouldShowIntegrations() && (
              <StyledTab label='Integrations' />
            )}
            <StyledTab label='Block list' />
          </StyledTabs>
        </Box>
        <Box
          sx={{
            mb: 4,
            mt: 3,
            width: '100%'
          }}
        >
          <CustomTabPanel value={value} index={0}>
            <MyAccountPage canEdit={canEdit} />
          </CustomTabPanel>
          <CustomTabPanel value={value} index={1}>
            <UsagePage setValue={setValue} canEdit={canEdit} />
          </CustomTabPanel>
          {!isWhitelabelUser && (
            <CustomTabPanel value={value} index={2}>
              <UpgradePage
                fromCreateWorkspace={fromCreateWorkspace}
                canEdit={canEdit}
                canDelete={canDelete}
                setTab={setValue}
              />
            </CustomTabPanel>
          )}
          {!isWhitelabelUser && (
            <CustomTabPanel value={value} index={3}>
              <WorkspacePage setSelectedTimeline={setSelectedTimeline} canEdit={canEdit} />
            </CustomTabPanel>
          )}
          {shouldShowIntegrations() && (
            <CustomTabPanel value={value} index={isWhitelabelUser ? 2 : 4}>
              <Outlet />
            </CustomTabPanel>
          )}
          <CustomTabPanel
            value={value} index={
            isWhitelabelUser
              ? (isExcludedIntegrationFeature ? 2 : 3)
              : 5
          }
          >
            <BlocklistPage campaign={[]} canEdit={canEdit} />
          </CustomTabPanel>
        </Box>
      </Box>
    </Box>
  )
}

SettingsUpdated.propTypes = {
  tab: PropTypes.string.isRequired
}

export default SettingsUpdated
