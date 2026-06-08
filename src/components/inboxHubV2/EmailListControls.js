import {
  ArrowDropDown, MoreVert, Check
  // , Close
  , AlternateEmailOutlined
} from '@mui/icons-material'
import {
  Box,
  Button,
  Checkbox,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
  useMediaQuery
  // useTheme
} from '@mui/material'
import { React, useState, useEffect, useContext } from 'react'
import { FilterIcon } from 'src/assets/general/FilterIcon'
import { IHCampaignsIcon, VariablesMenuLinkedInIcon } from 'src/assets/inboxHub/InboxHubIcons'
import { SBEmail } from 'src/assets/sidebar/SBEmail'
import { useGetAllLabelsQuery } from 'src/services/campaign-service'
import { InboxHubContext } from 'src/pages/InboxHub'
import { useCampaignsList, useMenu } from 'src/hooks/InboxHubHooks'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { useSelector } from 'react-redux'

const EmailListControls = () => {
  const {
    setSelectedCampaignId,
    setSelectedStatusLabelId,
    allChecked,
    setAllChecked,
    markedEmailIds,
    markedEmails,
    setCurrentBulkDialogOpened,
    isMobile,
    isViewingLinkedInChats,
    setIsViewingLinkedInChats,
    setCurrentlyOpenedEmail,
    setCreateAnEmailOpen,
    setCurrentlyOpenedLinkedInChat,
    selectedCampaignId,
    selectedStatusLabelId
  } = useContext(InboxHubContext)
  const { anchorEl, currentFilter, open, handleClick, handleClose } = useMenu()
  const navMenuOpen = useSelector((state) => state.sideNavLayout.navMenuOpen)
  const [statuses, setStatuses] = useState([])
  const checkboxOfIcon = <OffCheckboxCustomIcon />
  const checkboxOnIcon = <OnCheckboxCustomIcon />
  const isSmallLaptop = useMediaQuery('(max-width: 1024px)')

  const {
    offset,
    campaignList,
    total: totalCampaigns,
    isLoading: isCampaignsLoading,
    handleClickMore
  } = useCampaignsList()

  const { data: { labels: statusLabels } = { labels: [] }, isFetching: isLabelsLoading } =
    useGetAllLabelsQuery()

  useEffect(() => {
    setStatuses([...statuses, ...statusLabels])
  }, [statusLabels])

  const handleSelectCampaign = (campaignId) => {
    setSelectedCampaignId(campaignId)
    handleClose()
  }
  const handleSelectStatus = (statusId) => {
    setSelectedStatusLabelId(statusId)
    handleClose()
  }

  const handleClickAllChecked = () => {
    setAllChecked(!allChecked)
  }

  function handleClickDeleteSelected () {
    if (markedEmailIds.length) {
      setCurrentBulkDialogOpened('deleteSelectedEmails')
      handleClose()
    }
  }
  function handleClickMarkAsReadSelected () {
    if (markedEmailIds.length) {
      setCurrentBulkDialogOpened('markAsReadSelectedEmails')
    }
  }
  function handleClickMarkAsUnreadSelected () {
    if (markedEmailIds.length) {
      setCurrentBulkDialogOpened('markAsUnreadSelectedEmails')
    }
  }
  function handleClickRemoveSelectedLeads () {
    if (markedEmails.length) {
      setCurrentBulkDialogOpened('bulkremovelead')
      handleClose()
    }
  }
  function handleClickLinkedInChats () {
    if (isViewingLinkedInChats) {
      setCurrentlyOpenedLinkedInChat(null)
    }
    setIsViewingLinkedInChats(!isViewingLinkedInChats)
    setCreateAnEmailOpen(false)
    setCurrentlyOpenedEmail(null)
  }

  const styles = {
    display: 'flex',
    py: 1,
    boxShadow: '0 2px 3px rgba(0, 0, 0, 0.1)',
    position: 'relative',
    zIndex: 2
  }

  return (
    <Box
      sx={
        isMobile
          ? {
              ...styles,
              alignItems: 'start',
              justifyContent: 'space-between',
              flexDirection: 'row',
              flexWrap: 'wrap',
              height: 'fit-content',
              paddingX: 1
            }
          : {
              ...styles,
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              px: 1
            }
      }
    >
      <Stack key={0} direction='row' gap='0px' width={isMobile ? 'fit-content' : { xs: '24%', sm: '24%', md: '24%', lg: '25%', xl: '25%' }}>
        <Checkbox
          disableRipple
          icon={checkboxOfIcon}
          checkedIcon={checkboxOnIcon}
          size='small'
          sx={{}}
          checked={allChecked}
          onChange={handleClickAllChecked}
          disabled={isViewingLinkedInChats}
        />

        <Typography
          variant='body2'
          color='#000'
          sx={{
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'center',
            borderRadius: '50%',
            marginTop: '6px'
          }}
        >
          {`${markedEmailIds.length} selected`}
          {/* {`${markedEmailIds.length}`} */}
        </Typography>
      </Stack>
      <Stack
        direction='row'
        width={isMobile ? 'fit-content' : 'fit-content'}
        justifyContent={{ xs: 'space-between', sm: 'space-between', md: 'space-between', lg: 'space-between' }}
        sx={{ flexWrap: 'wrap', gap: 1 }}
      >
        {/* <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ position: 'relative', display: 'inline-block' }}>
            <FilterButton
              key={0}
              buttonLabel='Email'
              popoverContent='email'
              handleClick={handleClick}
            />

            {selectedEmailId && (
              <Box
                onClick={() => setSelectedEmailId(null)}
                sx={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  width: 18,
                  height: 18,
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: 1,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: theme.palette.primary.main,
                    color: '#fff',
                    transform: 'scale(1.1)'
                  },
                  '&:active': {
                    transform: 'scale(0.95)'
                  }
                }}
              >
                <Close sx={{ fontSize: 14 }} />
              </Box>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ position: 'relative', display: 'inline-block' }}>
            <FilterButton
              disabled={isViewingLinkedInChats}
              key={0}
              buttonLabel='Campaigns'
              popoverContent='campaign'
              icon={<IHCampaignsIcon />}
              handleClick={handleClick}
              isSmallLaptop={isSmallLaptop}
            />

            {selectedCampaignId && (
              <Box
                onClick={() => setSelectedCampaignId(null)}
                sx={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  width: 18,
                  height: 18,
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: 1,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: theme.palette.primary.main,
                    color: '#fff',
                    transform: 'scale(1.1)'
                  },
                  '&:active': {
                    transform: 'scale(0.95)'
                  }
                }}
              >
                <Close sx={{ fontSize: 14 }} />
              </Box>
            )}
          </Box>
        </Box> */}
        {/* <Box sx={{ position: 'relative', display: 'inline-block' }}>
          {!isViewingLinkedInChats && (
            <FilterButton
              key={1}
              buttonLabel='Status'
              popoverContent='status'
              icon={<SBEmail />}
              handleClick={handleClick}
              isSmallLaptop={isSmallLaptop}
            />
          )}
          {selectedStatusLabelId && (
            <Box
              onClick={() => setSelectedStatusLabelId(null)}
              sx={{
                position: 'absolute',
                top: -6,
                right: -6,
                width: 18,
                height: 18,
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: theme.palette.primary.main,
                  color: '#fff',
                  transform: 'scale(1.1)'
                },
                '&:active': {
                  transform: 'scale(0.95)'
                }
              }}
            >
              <Close sx={{ fontSize: 14 }} />
            </Box>
          )}
        </Box> */}

        {/* {!isViewingLinkedInChats && (
          <FilterButton
            disabled={isViewingLinkedInChats}
            key={3}
            buttonLabel={null}
            popoverContent='more'
            icon={<MoreVert sx={{ fontSize: '18px' }} />}
            handleClick={handleClick}
            isSmallLaptop={isSmallLaptop}
          />
        )} */}
        <Menu
          id='basic-menu'
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          MenuListProps={{
            'aria-labelledby': 'basic-button'
          }}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'left'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left'
          }}
          PaperProps={{
            sx: {
              mt: (currentFilter === 'filters' || currentFilter === 'more') ? 0 : '200px',
              ml: (currentFilter === 'filters' || currentFilter === 'more') ? 0 : navMenuOpen ? '350px' : '200px'
            }
          }}
        >
          {
            currentFilter === 'campaign'
              ? (
                  isCampaignsLoading
                    ? (
                      <Box>loading...</Box>
                      )
                    : (
                        [
                          campaignList?.map((campaign, i) => (
                            <MenuItem
                              key={i}
                              onClick={() => {
                                handleSelectCampaign(campaign._id)
                              }}
                            >
                              <Typography textOverflow='ellipsis' overflow='hidden' width='20rem'>
                                {campaign?.name ?? ''}
                              </Typography>
                              {selectedCampaignId === campaign._id && <Check fontSize='small' />}
                            </MenuItem>
                          )),
                          offset < totalCampaigns && <MenuItem onClick={handleClickMore}>more</MenuItem>
                        ]
                      )
                )
              : currentFilter === 'status' &&
              (
                isLabelsLoading
                  ? (
                    <Box>loading...</Box>
                    )
                  : (
                      statuses.map((status, i) => (
                        <MenuItem
                          key={i}
                          onClick={() => {
                            handleSelectStatus(status._id)
                          }}
                        >
                          <Typography textOverflow='ellipsis' overflow='hidden' width='15rem'>
                            {status?.name ?? ''}
                          </Typography>
                          {selectedStatusLabelId === status._id && <Check fontSize='small' />}
                        </MenuItem>
                      ))
                    )
              )}
          {/* : currentFilter === 'filters' */}
          {currentFilter === 'filters'
            ? (
              <>
                {/* <MenuItem
                  key={0} sx={{
                    opacity: selectedEmailId ? 1 : 0.5,
                    '&:hover': {
                      opacity: 1
                    }
                  }}
                  onClick={(e) => {
                    if (selectedEmailId) {
                      setSelectedEmailId(null)
                    } else {
                      handleClick(e, 'email')
                    }
                  }}
                >
                  <ListItemIcon>
                    <AlternateEmailOutlined />
                  </ListItemIcon>
                  <ListItemText>Email Account</ListItemText>
                  {selectedEmailId && <Check fontSize='small' />}
                </MenuItem> */}
                <MenuItem
                  key={0} sx={{
                    opacity: selectedCampaignId ? 1 : 0.5,
                    '&:hover': {
                      opacity: 1
                    }
                  }}
                  onClick={(e) => {
                    if (selectedCampaignId) {
                      setSelectedCampaignId(null)
                    } else {
                      handleClick(e, 'campaign')
                    }
                  }}
                >
                  <ListItemIcon>
                    <IHCampaignsIcon />
                  </ListItemIcon>
                  <ListItemText>Campaigns</ListItemText>
                  {selectedCampaignId && <Check fontSize='small' />}
                </MenuItem>
                <MenuItem
                  key={0} sx={{
                    opacity: selectedStatusLabelId ? 1 : 0.5,
                    '&:hover': {
                      opacity: 1
                    }
                  }}
                  onClick={(e) => {
                    if (selectedStatusLabelId) {
                      setSelectedStatusLabelId(null)
                    } else {
                      handleClick(e, 'status')
                    }
                  }}
                >
                  <ListItemIcon>
                    <SBEmail />
                  </ListItemIcon>
                  <ListItemText>Status</ListItemText>
                  {selectedStatusLabelId && <Check fontSize='small' />}
                </MenuItem>
                <MenuItem
                  key={0} sx={{
                    opacity: isViewingLinkedInChats ? 1 : 0.5,
                    '&:hover': {
                      opacity: 1
                    }
                  }}
                  onClick={handleClickLinkedInChats}
                >

                  <ListItemIcon>
                    <VariablesMenuLinkedInIcon />
                  </ListItemIcon>

                  <ListItemText>LinkedIn Chats</ListItemText>
                </MenuItem>
              </>
              )
            : (
                [
                  <MenuItem key={0} onClick={handleClickMarkAsReadSelected}>
                    Mark as Read
                  </MenuItem>,
                  <MenuItem key={1} onClick={handleClickMarkAsUnreadSelected}>
                    Mark as Unread
                  </MenuItem>,
                  <MenuItem key={1} onClick={handleClickRemoveSelectedLeads}>
                    Bulk Lead Remove
                  </MenuItem>,
                  <MenuItem key={1} onClick={handleClickDeleteSelected}>
                    Delete
                  </MenuItem>
                ]
              )}
        </Menu>
        <Button
          key={2}
          onClick={(e) => { handleClick(e, 'filters') }}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '13px',
            fontWeight: 700,
            lineHeight: '16.38px',
            color: '#28287B',
            backgroundColor: 'white',
            '&:hover': {
              backgroundColor: 'white'
            },
            px: 2,
            py: 0,
            padding: 0,
            height: '34px',
            minWidth: 'auto'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <FilterIcon />
            <ArrowDropDown />
          </Box>
        </Button>
        {!isViewingLinkedInChats && (
          <FilterButton
            disabled={isViewingLinkedInChats}
            key={3}
            buttonLabel={null}
            popoverContent='more'
            icon={<MoreVert sx={{ fontSize: '18px' }} />}
            handleClick={handleClick}
            isSmallLaptop={isSmallLaptop}
          />
        )}
      </Stack>
    </Box>
  )
}

export default EmailListControls

const FilterButton = ({ popoverContent, buttonLabel, icon, handleClick, disabled, isSmallLaptop }) => {
  if (popoverContent !== 'more') {
    return (
      <Button
        disabled={disabled}
        onClick={(e) => {
          handleClick(e, popoverContent)
        }}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: { xs: '12px', sm: '14px' },
          fontWeight: 600,
          color: '#000',
          backgroundColor: 'white',
          '&:hover': {
            backgroundColor: 'white'
          },
          border: '1px solid #E4E4E5',
          height: '34px',
          flexShrink: 0,
          gap: { xs: 1, sm: 1, md: 0, lg: 0, xl: 0 }
        }}
      >
        {isSmallLaptop ? '' : icon}
        {buttonLabel}
      </Button>
    )
  }
  return (
    <IconButton
      disabled={disabled}
      onClick={(e) => {
        handleClick(e, popoverContent)
      }}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: '#28287B',
        backgroundColor: 'white',
        '&:hover': {
          backgroundColor: 'white'
        },
        border: '1px solid #E4E4E5',
        borderRadius: 1,
        height: '34px',
        width: '34px',
        minWidth: { xs: '40px', sm: '34px' }
      }}
    >
      {icon}
    </IconButton>
  )
}
