import { Box, Button, Typography } from '@mui/material'
import ToggleComponent from './Filter/ToggleComponent'
import { DownloadIcon } from '@icons/download'

export const LeadInfo = ({
  setLeadCreditDialogOpen, setLeadCreditTab, fetchDownloadedData, isMobile, theme, handleClickOpenImportLeadsDialog,
  relevanceToggle, handleCloseRelevance, isPanelOpen, setIsPanelOpen, descendingOpen, setDescendingOpen, handleRelevanceFilter,
  setActiveSavedTab, activeSavedTab, usedTotal
}) => {
  function handleChange (event, newValue) {
    setActiveSavedTab(newValue)
  }
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        gap: '6px',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%'
      }}
    >
      <ToggleComponent
        alignment={activeSavedTab}
        handleChange={handleChange}
        tabValues='all|new|saved'
        tabTitles='All|New|Saved'
        customWidth='496px'
      />
      <Button
        sx={{
          p: '10px 14px 10px 14px',
          gap: '6px',
          display: { xs: usedTotal ? 'none' : 'flex', sm: 'flex' },
          justifyContent: 'center',
          alignItems: 'center',
          border: '1px solid #E4E4E5',
          background: theme.palette.primary.contrastText,
          borderRadius: '8px',
          width: { xs: '100%', sm: 'auto' },
          '&:hover': {
            background: ' #E1E3EC'
          }
        }}
        onClick={() => {
          setLeadCreditDialogOpen(true)
          setLeadCreditTab('download summary')
          fetchDownloadedData()
        }}
      >
        <DownloadIcon sx={{ height: '16px', width: '16px' }} />
        <Typography
          sx={{
            fontSize: '14px',
            fontWeight: 600,
            lineHeight: '17.64px',
            letterSpacing: '0em',
            color: `${theme.palette.primary.primaryText}`
          }}
        >
          Summary
        </Typography>
      </Button>

      {/* <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          marginLeft: 'auto',
          width: { xs: '100%', sm: 'auto' },
          gap: { xs: '8px', sm: '10px' }
        }}
      >
        <Button
          sx={{
            p: '10px 14px 10px 14px',
            gap: '6px',
            display: {xs:usedTotal?'none':'flex',sm:'flex'},
            justifyContent: 'center',
            alignItems: 'center',
            border: '1px solid #E4E4E5',
            background: theme.palette.primary.contrastText,
            borderRadius: '8px',
            '&:hover': {
              background: ' #E1E3EC'
            }
          }}
          onClick={() => {
            setLeadCreditDialogOpen(true)
            setLeadCreditTab('download summary')
            fetchDownloadedData()
          }}
        >
          {!isMobile && <DownloadIcon sx={{ height: '16px', width: '16px' }} />}
          <Typography
            sx={{
              fontSize: '14px',
              fontWeight: 600,
              lineHeight: '17.64px',
              letterSpacing: '0em',
              color: `${theme.palette.primary.primaryText}`
            }}
          >
            Summary
          </Typography>
        </Button>
         <Button
          sx={{
            p: '10px 10px 10px 14px',
            gap: '6px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            border: '1px solid #E4E4E5',
            borderRadius: '8px',
            background: theme.palette.primary.contrastText,
            '&:hover': {
              background: ' #E1E3EC'
            }
          }}
          onClick={handleClickOpenImportLeadsDialog}
        >
          {!isMobile && <Workspaces sx={{ color: 'gray', width: '20px', height: '20px' }} />}
          <Typography
            sx={{
              fontSize: '14px',
              fontWeight: 600,
              lineHeight: '17.64px',
              letterSpacing: '0em',
              color: `${theme.palette.primary.primaryText}`
            }}
          >
            Lead Enrichment
          </Typography>
        </Button> 
        <Menu
          anchorEl={relevanceToggle}
          open={Boolean(relevanceToggle)}
          onClose={handleCloseRelevance}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
          sx={{
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1,
            '& .MuiListItemIcon-root': {
              mr: 0
            },
            '& .MuiAvatar-root': {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1
            },
            '& .MuiPaper-root': {
              width: '250px',
              padding: '10px'
            },
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0
            }
          }}
        >
          <MenuItem disableRipple sx={{ p: 0, '&:hover': { backgroundColor: 'transparent' } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '8px' }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Sort By....</Typography>
              <Box>
                <Button
                  fullWidth
                  size='small'
                  sx={{
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '20px',
                    border: ' 1px solid #E4E4E5',
                    color: 'black',
                    borderRadius: '8px',
                    py: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    px: 2
                  }}
                  onClick={() => {
                    setIsPanelOpen(!isPanelOpen)
                  }}
                >
                  Relevance
                  <IconButton size='small' onClick={() => setIsPanelOpen(!isPanelOpen)}>
                    <KeyboardArrowDown
                      sx={{
                        color: 'action.active',
                        rotate: isPanelOpen ? '180deg' : '0deg',
                        transition: '0.2s linear rotate'
                      }}
                    />
                  </IconButton>
                </Button>
              </Box>
              {isPanelOpen && (
                <Box>
                  {[
                    'Company',
                    'Name',
                    'Country',
                    'Number of Employees',
                    'Industry',
                    'Contact Stage',
                    'Contact Last Activity',
                    'Contact Owner',
                    'Contact Created',
                    'State',
                    'City',
                    'Email',
                    'Phone',
                    'Company Country',
                    'Company City',
                    'Account Stage',
                    'Account Owner'
                  ].map((item, index) => (
                    <MenuItem
                      key={index}
                      sx={{
                        fontSize: '14px',
                        fontWeight: 500,
                        borderRadius: item ? '8px' : '0px'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          width: '100%'
                        }}
                      >
                        {item}
                      </Box>
                    </MenuItem>
                  ))}
                </Box>
              )}
              <Button
                fullWidth
                size='small'
                sx={{
                  fontSize: '14px',
                  fontWeight: 500,
                  lineHeight: '20px',
                  border: ' 1px solid #E4E4E5',
                  color: 'black',
                  borderRadius: '8px',
                  py: 1.5,
                  display: 'flex',
                  justifyContent: 'space-between',
                  px: 2
                }}
                onClick={() => {
                  setDescendingOpen(!descendingOpen)
                }}
              >
                Descending
                <IconButton
                  size='small'
                  onClick={() => {
                    setDescendingOpen(!descendingOpen)
                  }}
                >
                  <KeyboardArrowDown
                    sx={{
                      color: 'action.active',
                      rotate: isPanelOpen ? '180deg' : '0deg',
                      transition: '0.2s linear rotate'
                    }}
                  />
                </IconButton>
              </Button>
              {descendingOpen && (
                <Box>
                  {['Ascending', 'Descending'].map((item, index) => (
                    <MenuItem
                      key={index}
                      sx={{
                        fontSize: '14px',
                        fontWeight: 500,
                        borderRadius: item ? '8px' : '0px'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          width: '100%'
                        }}
                      >
                        {item}
                      </Box>
                    </MenuItem>
                  ))}
                </Box>
              )}
              <Button
                variant='contained'
                fullWidth
                size='small'
                sx={{
                  fontSize: '14px',
                  fontWeight: 500,
                  lineHeight: '20px',
                  borderRadius: '8px',
                  py: 1.5
                }}
                onClick={handleRelevanceFilter}
              >
                Apply
              </Button>
            </Box>
          </MenuItem>
        </Menu>
      </Box> */}
    </Box>
  )
}
