import { useState } from 'react'
import { Box, Button, Grid, IconButton, Typography, useTheme } from '@mui/material'
import PropTypes from 'prop-types'
import WarmupTab from './WarmupTab.js'
import SettingTab from './SettingTab.js'
import ErrorTab from './ErrorTab.js'
import ActivityLogsTab from './ActivityLogsTab.js'
import { EACloseIcon } from 'src/assets/emailAccounts/EACloseIcon.js'
import { useAuth } from 'src/auth/auth.js'

const scrollbarStyle = {
  // width
  '&::-webkit-scrollbar': {
    width: '14px'
  },

  // Track
  '&::-webkit-scrollbar-track': {
    borderRadius: '60px'
  },

  // /* Handle */
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: '#E4E4E5',
    borderRadius: '10px',
    border: '4px solid rgba(0, 0, 0, 0)',
    backgroundClip: 'padding-box'
  },

  // /* Handle on hover */
  '&::-webkit-scrollbar-thumb:hover': {
    backgroundColor: '#d5d5d5'
  }
}
function TabPanel (props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ height: '90%', overflowY: 'auto', overflowX: 'hidden', ...scrollbarStyle }}>
          {children}
        </Box>
      )}
    </div>
  )
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
}

const EmailDrawer = ({ account, onClose, tabValue }) => {
  const theme = useTheme()
  const [value, setValue] = useState(tabValue)
  const { canEdit } = useAuth()
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          p: 3,
          overflow: 'hidden',

          ...scrollbarStyle
        }}
      >
        <Box
          sx={{
            display: 'flex',
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Typography
            sx={{
              fontSize: '20px',
              fontWeight: 700,
              lineHeight: '28px',
              color: `${theme.palette.primary.primaryText}`
            }}
          >
            Email settings
          </Typography>
          <IconButton onClick={onClose}>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <EACloseIcon />
            </Box>
          </IconButton>
        </Box>
        <Typography
          sx={{
            color: `${theme.palette.primary.primaryText}`,
            textAlign: 'left',
            width: '100%',
            mt: 3,
            fontSize: '14px',
            fontWeight: 700,
            lineHeight: '20px'
          }}
        >
          {account.email}
        </Typography>
        <Box
          sx={{
            width: '100%',
            mt: 2,
            height: '100%',
            overflow: 'hidden'
          }}
        >
          <Grid
            container
            sx={{
              backgroundColor: '#F2F4F6',
              width: '100%',
              borderRadius: '8px',
              p: 0.4,
              border: '1px solid #F2F4F7',
              mb: 3
            }}
          >
            <Grid item xs={3}>
              <Button
                fullWidth
                sx={{
                  backgroundColor: value === 0 ? 'white' : 'transparent',
                  color: value === 0 ? `${theme?.palette.primary.dark}` : theme?.palette.primary.main,
                  '&:hover': {
                    backgroundColor: value === 0 ? 'white' : 'transparent'
                  },
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '0em',
                  boxShadow: value === 0 && '0px 1px 2px 0px #1018280F',
                  borderRadius: '5px',
                  py: 1
                }}
                onClick={() => {
                  setValue(0)
                }}
              >
                Warmup
              </Button>
            </Grid>
            <Grid item xs={3}>
              <Button
                fullWidth
                sx={{
                  backgroundColor: value === 1 ? 'white' : 'transparent',
                  color: value === 1 ? theme?.palette.primary.dark : theme?.palette.primary.main,
                  '&:hover': {
                    backgroundColor: value === 1 ? 'white' : 'transparent'
                  },
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '0em',
                  boxShadow: value === 1 && '0px 1px 2px 0px #1018280F',
                  borderRadius: '5px',
                  py: 1
                }}
                onClick={() => {
                  setValue(1)
                }}
              >
                Settings
              </Button>
            </Grid>
            <Grid item xs={3}>
              <Button
                fullWidth
                sx={{
                  backgroundColor: value === 2 ? 'white' : 'transparent',
                  color: value === 2 ? `${theme?.palette.primary.dark}` : theme?.palette.primary.main,
                  '&:hover': {
                    backgroundColor: value === 2 ? 'white' : 'transparent'
                  },
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '0em',
                  boxShadow: value === 2 && '0px 1px 2px 0px #1018280F',
                  borderRadius: '5px',
                  py: 1
                }}
                onClick={() => {
                  setValue(2)
                }}
              >
                Error Logs
              </Button>
            </Grid>
            <Grid item xs={3}>
              <Button
                fullWidth
                sx={{
                  backgroundColor: value === 3 ? 'white' : 'transparent',
                  color: value === 3 ? `${theme?.palette.primary.dark}` : theme?.palette.primary.main,
                  '&:hover': {
                    backgroundColor: value === 3 ? 'white' : 'transparent'
                  },
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '0em',
                  boxShadow: value === 3 && '0px 1px 2px 0px #1018280F',
                  borderRadius: '5px',
                  py: 1
                }}
                onClick={() => {
                  setValue(3)
                }}
              >
                Activity Logs
              </Button>
            </Grid>
          </Grid>
          <TabPanel
            value={value}
            index={0}
            style={{ height: '90%', overflow: 'hidden', ...scrollbarStyle }}
          >
            <WarmupTab account={account} canEdit={canEdit} />
          </TabPanel>
          <TabPanel
            value={value}
            index={1}
            style={{ height: '90%', overflow: 'hidden', ...scrollbarStyle }}
          >
            <SettingTab account={account} />
          </TabPanel>
          <TabPanel
            value={value}
            index={2}
            style={{ height: '90%', overflow: 'hidden', ...scrollbarStyle }}
          >
            <ErrorTab account={account} />
          </TabPanel>
          <TabPanel
            value={value}
            index={3}
            style={{ height: '90%', overflow: 'hidden', ...scrollbarStyle }}
          >
            <ActivityLogsTab account={account} />
          </TabPanel>
        </Box>
      </Box>
    </>
  )
}

export default EmailDrawer
