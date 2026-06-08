import useUserVerification from '@hooks/useUserVerification'
import { Box, Button, IconButton, Menu, MenuItem, Typography, Drawer, Tabs, Tab } from '@mui/material'
import { useGetCurrentPlanQuery } from '@services/billing-service'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import GeneralFilter from './subFilter/general'
import LocationFilter from './subFilter/locationFilter'
import TitleRoleFilter from './subFilter/titleRole'
import LanguageFilter from './subFilter/language'
import KeywordFilter from './subFilter/keyword'
import LinkedInFilter from './subFilter/linkedin'
import DomainFilter from './subFilter/domain'
import IndustryFilter from './subFilter/industry'
import EmployeeCountFilter from './subFilter/employeeCount'
import CompanyKeywordFilter from './subFilter/companyKeyword'
import CompanyLinkedInFilter from './subFilter/companyLinkedin'
import FundingFilter from './subFilter/funding'
import TechnologyFilter from './subFilter/technology'
import BuyingIntent from './subFilter/buyingIntent'
import DataAvailabilityFilter from './subFilter/dataAvailability'
import { isEqual } from 'lodash'
import { planNames } from '@utils/constant'
import { Close, CloseOutlined } from '@mui/icons-material'
import ToggleComponent from './ToggleComponent'

export default function FilterColumn ({
  handleChange, isMobile, filterCount, handleClear, clearLocation, setClearLocation, isSavingSearch,
  handleSaveSearchClick, handleShowAllSavedSearchClick, filter, handleFilterChange, alignment, delayedSearch, prevFilter,
  toggle, handleClose, handleClickButton,
  // handleReturnPlan,
  theme, handleMultipleFilterChange, leadId, companyId, searchQuery, companySearchQuery, openMobileDrawer
}) {
  const navigate = useNavigate()
  const currentPlan = useGetCurrentPlanQuery()
  const planId = currentPlan?.currentData?.subscription?.leads?.planId ?? currentPlan?.currentData?.subscription?.sendingWarmup?.planId
  const { isEarlyBirdAccessUser: isEarlyBirdUser, isAppSumoUser: isAppSumo, isWhiteLabelUser } = useUserVerification()
  const planName = isEarlyBirdUser || isAppSumo ? 'earlyBird' : (planNames[planId] ?? 'free')
  const isWithStartUserLocked = !isWhiteLabelUser && [''].includes(planName)
  const isFreeUserLocked = !isWhiteLabelUser && ['free'].includes(planName)
  const [openFilter, setOpenFilter] = useState(null)
  const [openMobileFiltersDrawer, setOpenMobileFiltersDrawer] = useState(false)

  // Effect to handle external trigger to open mobile drawer
  useEffect(() => {
    if (openMobileDrawer && isMobile) {
      setOpenMobileFiltersDrawer(true)
    }
  }, [openMobileDrawer, isMobile])

  // handle external trigger to open mobile drawer
  useEffect(() => {
    if (openMobileDrawer && isMobile) {
      setOpenMobileFiltersDrawer(true)
    }
  }, [openMobileDrawer, isMobile])

  const handleFilterToggle = (filterKey) => {
    setOpenFilter(openFilter === filterKey ? null : filterKey)
  }

  const handleDrawerToggle = () => {
    if (isMobile) {
      setOpenMobileFiltersDrawer(true)
    }
  }

  const handleClearClick = () => {
    if (leadId || companyId || searchQuery || companySearchQuery) {
      handleClear()
      navigate('/leadFinder')
    } else {
      handleClear()
    }
  }

  const renderFilterContent = () => (
    <>
      <Box
        sx={{
          width: '100%',
          backgroundColor: 'white',
          p: 2,
          pt: 0,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '12px',
          overflowY: 'none',
          boxShadow: ' 0px 12px 15px 0px #4B71970D',
          '&::-webkit-scrollbar': {
            width: '14px'
          },
          '&::-webkit-scrollbar-track': {
            borderRadius: '60px'
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#E4E4E5',
            borderRadius: '10px',
            border: '4px solid rgba(0, 0, 0, 0)',
            backgroundClip: 'padding-box'
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#d5d5d5'
          }
        }}
      >
        <Box sx={{ width: '100%' }}>
          {alignment === 'Companies'
            ? (
              <>
                <h4 style={{ fontSize: '1em', fontWeight: 'bold', marginBottom: '1em' }}>
                  Company Info
                </h4>
                <DomainFilter
                  key='company-domain'
                  type='company'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'company-domain'}
                  onToggle={() => handleFilterToggle('company-domain')}
                />
                <LocationFilter
                  key='company-location'
                  type='company'
                  value={filter}
                  handleFilterChange={handleFilterChange}
                  clearLocation={clearLocation}
                  setClearLocation={setClearLocation}
                  isOpen={openFilter === 'company-location'}
                  onToggle={() => handleFilterToggle('company-location')}
                  fieldPrefix=''
                />
                <KeywordFilter
                  isLocked={isFreeUserLocked}
                  key='company-keywords'
                  type='company'
                  onChange={handleFilterChange}
                  plan={planName}
                  isOpen={openFilter === 'company-keywords'}
                  onToggle={() => handleFilterToggle('company-keywords')}
                />
                <CompanyLinkedInFilter
                  key='company-linkedin'
                  type='company'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'company-linkedin'}
                  onToggle={() => handleFilterToggle('company-linkedin')}
                />
                <TechnologyFilter
                  isLocked={isWithStartUserLocked}
                  plan={planName}
                  key='company-technology'
                  type='company'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'company-technology'}
                  onToggle={() => handleFilterToggle('company-technology')}
                />
                <IndustryFilter
                  key='company-industry'
                  type='company'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'company-industry'}
                  onToggle={() => handleFilterToggle('company-industry')}
                />
                <EmployeeCountFilter
                  key='company-employee'
                  type='company'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'company-employee'}
                  onToggle={() => handleFilterToggle('company-employee')}
                />
                <DataAvailabilityFilter
                  key='company-data-availability'
                  type='company'
                  handleFilterChange={handleFilterChange}
                  isOpen={openFilter === 'company-data-availability'}
                  onToggle={() => handleFilterToggle('company-data-availability')}
                />
              </>
              )
            : (
              <>
                <h4 style={{ fontSize: '1em', fontWeight: 'bold', marginBottom: '1em' }}>
                  People Info
                </h4>

                <GeneralFilter
                  key='person-general'
                  type='person'
                  onChange={handleMultipleFilterChange}
                  isOpen={openFilter === 'person-general'}
                  onToggle={() => handleFilterToggle('person-general')}
                />
                <LocationFilter
                  key='person-location'
                  type='person'
                  value={filter}
                  handleFilterChange={handleFilterChange}
                  clearLocation={clearLocation}
                  setClearLocation={setClearLocation}
                  isOpen={openFilter === 'person-location'}
                  onToggle={() => handleFilterToggle('person-location')}
                  fieldPrefix='person'
                />
                <TitleRoleFilter
                  key='person-title'
                  type='person'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'person-title'}
                  onToggle={() => handleFilterToggle('person-title')}
                />
                <LanguageFilter
                  key='person-language'
                  type='person'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'person-language'}
                  onToggle={() => handleFilterToggle('person-language')}
                />
                <KeywordFilter
                  isLocked={isFreeUserLocked}
                  key='people-keywords'
                  type='person'
                  onChange={handleFilterChange}
                  plan={planName}
                  isOpen={openFilter === 'person-keywords'}
                  onToggle={() => handleFilterToggle('person-keywords')}
                />
                <LinkedInFilter
                  key='person-linkedin'
                  type='person'
                  onChange={handleFilterChange}
                  isOpen={openFilter === 'person-linkedin'}
                  onToggle={() => handleFilterToggle('person-linkedin')}
                />
                <DataAvailabilityFilter
                  key='person-data-availability'
                  type='people'
                  handleFilterChange={handleFilterChange}
                  isOpen={openFilter === 'person-data-availability'}
                  onToggle={() => handleFilterToggle('person-data-availability')}
                />
              </>
              )}
        </Box>
      </Box>
      {alignment === 'People' && (
        <Box
          sx={{
            width: '100%',
            backgroundColor: 'white',
            p: 2,
            pt: 0,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: '12px',
            overflowY: 'none',
            '&::-webkit-scrollbar': {
              width: '14px'
            },
            '&::-webkit-scrollbar-track': {
              borderRadius: '60px'
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#E4E4E5',
              borderRadius: '10px',
              border: '4px solid rgba(0, 0, 0, 0)',
              backgroundClip: 'padding-box'
            },
            '&::-webkit-scrollbar-thumb:hover': {
              backgroundColor: '#d5d5d5'
            }
          }}
        >
          <Box sx={{ width: '100%' }}>
            <h4 style={{ fontSize: '1em', fontWeight: 'bold', marginBottom: '1em' }}>
              Company Info
            </h4>

            <LocationFilter
              key='company-location'
              type='company'
              value={filter}
              handleFilterChange={handleFilterChange}
              clearLocation={clearLocation}
              setClearLocation={setClearLocation}
              isOpen={openFilter === 'company-location'}
              onToggle={() => handleFilterToggle('company-location')}
              fieldPrefix=''
            />

            <DomainFilter
              key='person-domain'
              type='person'
              onChange={handleFilterChange}
              isOpen={openFilter === 'person-domain'}
              onToggle={() => handleFilterToggle('person-domain')}
            />
            <IndustryFilter
              key='person-industry'
              type='person'
              onChange={handleFilterChange}
              isOpen={openFilter === 'person-industry'}
              onToggle={() => handleFilterToggle('person-industry')}
            />
            <EmployeeCountFilter
              key='person-employee'
              type='person'
              onChange={handleFilterChange}
              isOpen={openFilter === 'person-employee'}
              onToggle={() => handleFilterToggle('person-employee')}
            />
            <CompanyKeywordFilter
              isLocked={isFreeUserLocked}
              key='company-keywords'
              type='company'
              onChange={handleFilterChange}
              plan={planName}
              isOpen={openFilter === 'company-keywords'}
              onToggle={() => handleFilterToggle('company-keywords')}
            />
            <CompanyLinkedInFilter
              key='company-linkedin'
              type='company'
              onChange={handleFilterChange}
              isOpen={openFilter === 'company-linkedin'}
              onToggle={() => handleFilterToggle('company-linkedin')}
            />
            <FundingFilter
              handleFilterChange={handleFilterChange}
              clear={clearLocation}
              setClear={setClearLocation}
              isLocked={isWithStartUserLocked}
              plan={planName}
              isOpen={openFilter === 'funding'}
              onToggle={() => handleFilterToggle('funding')}
            />
            <TechnologyFilter
              isLocked={isWithStartUserLocked}
              plan={planName}
              key='person-technology'
              type='person'
              onChange={handleFilterChange}
              isOpen={openFilter === 'person-technology'}
              onToggle={() => handleFilterToggle('person-technology')}
            />
            <BuyingIntent
              plan={planName}
              value={{ intent: filter?.intent }}
              handleFilterChange={handleFilterChange}
              clear={clearLocation}
              setClear={setClearLocation}
              isOpen={openFilter === 'buying-intent'}
              onToggle={() => handleFilterToggle('buying-intent')}
              topics={currentPlan?.currentData?.planUsage?.buyerIntendDataTopiscs}
            />
          </Box>
        </Box>
      )}
    </>
  )
  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      gap: 1,
      justifyContent: 'space-between',
      maxHeight: 'calc(100vh - 80px)'
    }}
    >
      {/* section tabs and total filter count  */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          bgcolor: { xs: 'transparent', md: 'white' },
          borderRadius: '12px',
          p: { xs: 0, md: 2 },
          gap: { xs: '12px', md: 2 },
          position: 'sticky',
          top: 0,
          zIndex: 999,
          boxShadow: { xs: 'none', md: '0px 12px 15px 0px #4B71970D' }
        }}
      >
        {/* for desktop view */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <ToggleComponent
            alignment={alignment}
            handleChange={handleChange}
            isMobile={isMobile}
            tabValues='People|Companies'
            tabTitles='People|Company'
            showSearchIcon
            onClick={handleDrawerToggle}
          />
        </Box>
        {/* for mobile view */}
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <Tabs
            value={alignment}
            onChange={handleChange}
            aria-label='lead search type tabs'
            sx={{ bgcolor: 'none' }}
          >
            <Tab value='People' label='People' sx={{ flex: 1 }} onClick={handleDrawerToggle} />
            <Tab value='Companies' label='Company' sx={{ flex: 1 }} onClick={handleDrawerToggle} />
          </Tabs>
        </Box>
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            justifyContent: 'flex-start',
            alignItems: 'center',
            width: '100%',
            p: { xs: '8px 12px', md: 0 },
            backgroundColor: 'white',
            border: { xs: '1px solid #D7D9E6', md: 'none' },
            borderRadius: '8px'
          }}
        >
          {' '}
          <Typography
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: { xs: '14px', md: '1rem' },
              fontWeight: { xs: 600, md: 700 },
              lineHeight: '18px',
              letterSpacing: '0px',
              color: theme.palette.primary.primaryText
            }}
          >
            Filters{' '}
            {(filterCount !== 0 || leadId || companyId) && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  background: `${theme.palette.primary.main}`,
                  fontWeight: 700,
                  color: 'white',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '12px',
                  ml: 1
                }}
              >
                {leadId || companyId ? 1 : filterCount}
                <IconButton
                  size='small'
                  onClick={handleClearClick}
                  sx={{
                    color: 'white',
                    p: 0,
                    ml: 0.5,
                    '&:hover': { color: '#90caf9' }
                  }}
                >
                  <Close sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
            )}
          </Typography>
          <Button
            variant='text'
            onClick={isMobile ? handleDrawerToggle : handleClickButton}
            sx={{
              textTransform: 'none',
              minWidth: '40px',
              ml: 'auto',
              border: '1px solid  #D7D9E6',
              borderRadius: '6px'
            }}
          >
            <MoreVertIcon sx={{ color: 'black' }} />
          </Button>
          <Menu
            anchorEl={toggle}
            open={Boolean(toggle)}
            onClose={handleClose}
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
                width: '200px',
                padding: '8px'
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
            <MenuItem
              disableRipple
              sx={{ p: 0, '&:hover': { backgroundColor: 'transparent' } }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 1 }}>
                <Button
                  variant='outlined'
                  fullWidth
                  size='small'
                  sx={{
                    fontSize: '13px',
                    fontWeight: 700,
                    lineHeight: '20px'
                  }}
                  onClick={() => {
                    handleShowAllSavedSearchClick()
                    handleClose()
                  }}
                >
                  Saved Searches
                </Button>
                <Button
                  variant='contained'
                  fullWidth
                  size='small'
                  sx={{
                    fontSize: '13px',
                    fontWeight: 700,
                    lineHeight: '20px'
                  }}
                  disabled={filterCount === 0 || (isSavingSearch || false)}
                  onClick={() => {
                    handleSaveSearchClick()
                    handleClose()
                  }}
                >
                  Save Current Search
                </Button>
              </Box>
            </MenuItem>
          </Menu>
        </Box>
      </Box>
      {/* All filters - only show on non-mobile screens */}
      {!isMobile && (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            '&::-webkit-scrollbar': {
              display: 'none'
            },
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
            borderRadius: '12px',
            gap: 1
          }}
        >
          {renderFilterContent()}
        </Box>
      )}
      {/* Search Button - only show on non-mobile screens */}
      {!isMobile && (
        <Box
          sx={{
            width: '100%',
            borderRadius: '12px',
            backgroundColor: 'white',
            boxShadow: ' 0px 12px 15px 0px #4B71970D',
            padding: 1
          }}
        >
          <Button
            variant='contained'
            color='primary'
            sx={{
              width: '100%',
              minHeight: '48px',
              borderRadius: '8px',
              color: 'white',
              backgroundColor: isEqual(alignment === 'Companies' ? filter : filter, prevFilter)
                ? '#D7D9E6'
                : `${theme.palette.primary.main}`,
              '&:hover': {
                backgroundColor: isEqual(alignment === 'Companies' ? filter : filter, prevFilter) ? ' #D7D9E6' : 'primary.dark'
              },
              '&.Mui-disabled': {
                backgroundColor: '#D7D9E6',
                color: 'white'
              }
            }}
            disabled={isEqual(alignment === 'Companies' ? filter : filter, prevFilter)}
            onClick={delayedSearch}
          >
            Search
          </Button>
        </Box>
      )}
      {/* Mobile bottom drawer for filters */}
      <Drawer
        anchor='bottom'
        open={isMobile && openMobileFiltersDrawer}
        onClose={() => setOpenMobileFiltersDrawer(false)}
        sx={{
          '& .MuiDrawer-paper': {
            borderTopLeftRadius: '12px',
            borderTopRightRadius: '12px',
            maxHeight: '90vh'
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontWeight: 700, color: theme.palette.primary.primaryText }}>
                Filters
              </Typography>
              {(filterCount !== 0 || leadId || companyId) && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    background: `${theme.palette.primary.main}`,
                    fontWeight: 700,
                    color: 'white',
                    borderRadius: '6px',
                    padding: '4px 8px',
                    fontSize: '12px',
                    ml: 1
                  }}
                >
                  {leadId || companyId ? 1 : filterCount}
                  <IconButton
                    size='small'
                    onClick={handleClearClick}
                    sx={{
                      color: 'white',
                      p: 0,
                      ml: 0.5,
                      '&:hover': { color: '#90caf9' }
                    }}
                  >
                    <Close sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
              )}
            </Box>
            <IconButton onClick={() => setOpenMobileFiltersDrawer(false)}>
              <CloseOutlined />
            </IconButton>
          </Box>
          <Box
            sx={{
              overflowY: 'auto',
              maxHeight: 'calc(90vh - 120px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 1
            }}
          >
            {renderFilterContent()}
          </Box>
          {/* Search Button - only show in drawer for mobile view */}
          {isMobile && (
            <Box
              sx={{
                width: '100%',
                borderRadius: '12px',
                backgroundColor: 'white',
                padding: 1
              }}
            >
              <Button
                variant='contained'
                color='primary'
                sx={{
                  width: '100%',
                  minHeight: '48px',
                  borderRadius: '8px',
                  color: 'white',
                  backgroundColor: isEqual(alignment === 'Companies' ? filter : filter, prevFilter)
                    ? '#D7D9E6'
                    : `${theme.palette.primary.main}`,
                  '&:hover': {
                    backgroundColor: isEqual(alignment === 'Companies' ? filter : filter, prevFilter) ? ' #D7D9E6' : 'primary.dark'
                  },
                  '&.Mui-disabled': {
                    backgroundColor: '#D7D9E6',
                    color: 'white'
                  }
                }}
                disabled={isEqual(alignment === 'Companies' ? filter : filter, prevFilter)}
                onClick={() => {
                  delayedSearch()
                  setOpenMobileFiltersDrawer(false)
                }}
              >
                Search
              </Button>
            </Box>
          )}
        </Box>
      </Drawer>
    </Box>
  )
};
