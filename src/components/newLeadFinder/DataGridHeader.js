import { OffCheckboxCustomIcon } from '@assets/general/OffCheckboxCustomIcon'
import {
  Box,
  Button,
  Checkbox,
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  TextField,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material'
import { AllCheckboxCustomIcon } from '@assets/general/AllCheckboxCustomIcon'
import { useState } from 'react'
import { alpha } from '@mui/material/styles'
import { Send } from 'src/icons/send.js'
import { FilterIcon } from 'src/assets/general/FilterIcon.js'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import { useDispatch, useSelector } from 'react-redux'
import { setSeachData } from '@store/reducers/search'
import SearchIcon from '@mui/icons-material/Search'
import { ExportIcon } from 'src/icons/export.js'
import { toast } from 'react-hot-toast'
import { AddToList } from '@icons/addToList'

export default function DataGridHeader ({
  alignment,
  selectedRows,
  selectedCompanyRows,
  selectLastResults,
  setSelectLastResults,
  selectFirstResults,
  setSelectFirstResults,
  usedTotal,
  selectMenuDropdown,
  handleAddToCampaignClick,
  handleOpenFilter,
  handleConfirmDownload,
  handleConfirmListDownload,
  handleClickToggleButton,
  toggleButton,
  handleCloseToggleButton,
  handleOpenColumnMenuForManagement,
  setSelectMenuDropdown,
  isFindLeadsLoading,
  isfindCompaniesLoading,
  canEdit,
  usedLeads,
  handleEmployeesSeachBulk,
  paginationModel,
  setLeadCreditDialogOpen,
  setLeadCreditTab,
  fetchDownloadedData,
  leadsCredits,
  phoneNumberLimit,
  dailyLeadLimit,
  user,
  total,
  companiesTotal,
  handleOpenFilterMenu
}) {
  const dispatch = useDispatch()
  const serachDataFromRedux = useSelector((state) => state?.search)
  const checkboxOfIcon = <OffCheckboxCustomIcon />
  const CheckboxAllIcon = <AllCheckboxCustomIcon />
  const theme = useTheme()
  const [anchorEl, setAnchorEl] = useState(null)
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null)
  const [lastErrorToast, setLastErrorToast] = useState(null)
  const bypassRangeEmails = [
    'ramzey@doemedia.com',
    'zaki@doemedia.com',
    'leo@doemedia.com',
    'jacob@doemedia.com',
    'productioninfinity@gmail.com'
  ]
  const handleSelectAllClick = (checked) => {
    if (getActiveSelectedRows()?.length > 0) {
      dispatch(
        setSeachData({
          ...serachDataFromRedux,
          selectedRows: [],
          selectedCompanyRows: []
        })
      )
      return
    }
    setAnchorEl(checked.currentTarget)

    setSelectMenuDropdown(() => ({
      selectPage: false,
      selectAll: false,
      selectFirst: false
    }))
  }

  const getActiveSelectedRows = () => {
    return alignment === 'Companies' ? selectedCompanyRows : selectedRows
  }
  const handleSelectLastResults = (e) => {
    const enteredValue = Number(e.target.value)
    setSelectLastResults(enteredValue)
  }

  const handleClearRange = () => {
    setSelectFirstResults(1)
    setSelectLastResults(25)
    setSelectMenuDropdown({
      selectPage: false,
      selectAll: false,
      selectFirst: false
    })
  }

  const handleSelectMenuOption = async (option) => {

    switch (option) {
      case 0:
        if (usedLeads?.length > leadsCredits && usedLeads?.length > phoneNumberLimit) {
          const toastId = toast.error(
            `You don't have enough lead balance to select ${usedLeads.length} leads`,
            {
              duration: 2000,
              id: lastErrorToast
            }
          )
          setLastErrorToast(toastId)
          return
        }

        if (usedLeads?.length > dailyLeadLimit) {
          const toastId = toast.error(
            `You don't have enough daily lead balance to select ${usedLeads.length} leads`,
            {
              duration: 2000,
              id: lastErrorToast
            }
          )
          setLastErrorToast(toastId)
          return
        }

        setSelectMenuDropdown((prev) => ({
          ...prev,
          selectPage: true
        }))
        dispatch(
          setSeachData({
            ...serachDataFromRedux,
            selectedRows: usedLeads.map((lead) => lead.id)
          })
        )
        setAnchorEl(false)
        break
      case 3:
        // eslint-disable-next-line no-case-declarations
        const rangeValue = (selectLastResults ?? 0) - (selectFirstResults ?? 0)
        if (selectLastResults < selectFirstResults) {
          const toastId = toast.error(
            'The last selection value must be greater than the first selection value.',
            {
              duration: 2000,
              id: lastErrorToast
            }
          )
          setLastErrorToast(toastId)
          return
        }

        if (bypassRangeEmails.includes(user?.email)) {
          if (selectLastResults > 25000) {
            const toastId = toast.error('The selected range must not exceed 25000 leads', {
              duration: 2000,
              id: lastErrorToast
            })
            setLastErrorToast(toastId)
            return
          }
        } else {
          if (selectLastResults > 10000) {
            const toastId = toast.error('The selected range must not exceed 10000 leads', {
              duration: 2000,
              id: lastErrorToast
            })
            setLastErrorToast(toastId)
            return
          }
        }

        if (rangeValue > (alignment === 'Companies' ? companiesTotal : total)) {
          const toastId = toast.error(
            'The selection range cannot exceed the total available results',
            {
              duration: 2000,
              id: lastErrorToast
            }
          )
          setLastErrorToast(toastId)
          return
        }
        if (rangeValue > leadsCredits && rangeValue > phoneNumberLimit) {
          const toastId = toast.error(
            `You don't have enough lead balance to select ${rangeValue} leads`,
            {
              duration: 2000,
              id: lastErrorToast
            }
          )
          setLastErrorToast(toastId)
          return
        }
        if (rangeValue > dailyLeadLimit) {
          const toastId = toast.error(
            `You don't have enough daily lead balance to select ${rangeValue} leads`,
            {
              duration: 2000,
              id: lastErrorToast
            }
          )
          setLastErrorToast(toastId)
          return
        }

        setAnchorEl(false)
        setSelectMenuDropdown((prev) => ({
          ...prev,
          selectFirst: !prev.selectFirst
        }))
        // Clear manual selections when range selection is activated
        if (alignment === 'Companies') {
          dispatch(
            setSeachData({
              ...serachDataFromRedux,
              selectedCompanyRows: []
            })
          )
        } else {
          dispatch(
            setSeachData({
              ...serachDataFromRedux,
              selectedRows: []
            })
          )
        }
        break
      default:
        break
    }
  }
  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        mb: { xs: 0, sm: 1 },
        gap: 1,
        justifyContent: 'space-between',
        flexWrap: { xs: 'wrap', sm: 'nowrap' }
      }}
    >
      {/* Leads count box and Add to Campaign/Search Employee btn */}
      <Box sx={{ display: 'flex', width: { xs: '100%', md: 'auto' }, gap: 1 }}>
        <Box
          sx={{
            display: 'flex',
            width: { xs: '100%', md: 'fit-content' },
            alignItems: 'center',
            background: '#F2F4F6',
            borderRadius: '6px',
            padding: '10px 10px 10px 0px',
            gap: '2px',
            maxHeight: '39px',
            flexWrap: 'nowrap'
          }}
        >
          <Checkbox
            icon={checkboxOfIcon}
            checkedIcon={CheckboxAllIcon}
            onChange={handleSelectAllClick}
            checked={getActiveSelectedRows().length > 0}
          />
          <Box>
            <Menu
              component='div'
              sx={{
                marginRight: '1rem',
                '& .MuiPaper-root': {
                  borderRadius: '8px',
                  boxShadow: 'rgba(0, 0, 0, 0.35) 0px 5px 15px',
                  background: '#F2F4F6'
                }
              }}
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(false)}
              MenuListProps={{
                'aria-labelledby': 'basic-button'
              }}
            >
              <MenuItem>
                Select leads
                <TextField
                  min={0}
                  type='number'
                  value={selectLastResults.toString()}
                  onChange={handleSelectLastResults}
                  variant='outlined'
                  sx={{
                    width: '100px',
                    marginX: '0.5rem',
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    '& div fieldset': {
                      borderRadius: '8px'
                    },
                    '& div input': {
                      py: 1,
                      fontSize: '13px',
                      fontWeight: 400
                    }
                  }}
                />
                <Button variant='contained' onClick={() => handleSelectMenuOption(3)}>
                  OK
                </Button>
              </MenuItem>
            </Menu>
          </Box>
          <Typography
            sx={{
              fontSize: { xs: '12px', md: '14px' },
              fontWeight: 600,
              letterSpacing: '0px',
              color: alpha(theme.palette.primary.primaryText, 0.8),
              whiteSpace: 'nowrap'
            }}
          >
            {new Intl.NumberFormat('en-US').format(usedTotal || 0)} Results
          </Typography>
          {selectMenuDropdown?.selectFirst && (
            <>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  lineHeight: '17.64px',
                  letterSpacing: '0px',
                  color: theme.palette.primary.primaryText,
                  marginLeft: '5px'
                }}
              >
                |
              </Typography>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  lineHeight: '1.2',
                  letterSpacing: '0px',
                  color: theme.palette.primary.primaryText,
                  marginLeft: '5px',
                  maxWidth: 'fit-content',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: 'inline-block'
                }}
              >
                {selectLastResults ?? 0} selected
              </Typography>

              <Typography
                onClick={handleClearRange}
                sx={{
                  fontSize: '12px',
                  fontWeight: 500,
                  letterSpacing: '0em',
                  cursor: 'pointer',
                  color: theme.palette.primary.main,
                  marginLeft: '5px'
                }}
              >
                Clear
              </Typography>
            </>
          )}
        </Box>
        {
          alignment === 'Companies' && usedLeads?.length > 0
            ? (
              <Tooltip title='Search Employees within Our Database'>
                <Button
                  sx={{
                    p: '10px 10px 10px 14px',
                    gap: '6px',
                    display: { xs: 'none', sm: 'flex' },
                    justifyContent: 'center',
                    alignItems: 'center',
                    textWrap: 'nowrap',
                    border: (() => {
                      if (selectMenuDropdown?.selectFirst) {
                        const currentPageStart = paginationModel.page * paginationModel.pageSize + 1
                        const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                        const isRangeInPage =
                          selectFirstResults >= currentPageStart &&
                          selectLastResults <= currentPageEnd
                        return isRangeInPage ? 'none' : '1px solid #E4E4E5'
                      }
                      return getActiveSelectedRows().length > 0 ? 'none' : '1px solid #E4E4E5'
                    })(),
                    borderRadius: '6px',
                    backgroundColor: (() => {
                      if (selectMenuDropdown?.selectFirst) {
                        const currentPageStart = paginationModel.page * paginationModel.pageSize + 1
                        const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                        const isRangeInPage =
                          selectFirstResults >= currentPageStart &&
                          selectLastResults <= currentPageEnd
                        return isRangeInPage ? `${theme.palette.primary.main}` : '#fff'
                      }
                      return getActiveSelectedRows().length > 0
                        ? `${theme.palette.primary.main}`
                        : '#fff'
                    })(),
                    '&:hover': {
                      backgroundColor: `${theme.palette.primary.dark}`
                    }
                  }}
                  disabled={(() => {
                    if (selectMenuDropdown?.selectFirst) {
                      const currentPageStart = paginationModel.page * paginationModel.pageSize + 1
                      const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                      return !(
                        selectFirstResults >= currentPageStart && selectLastResults <= currentPageEnd
                      )
                    }
                    return (
                      getActiveSelectedRows()?.length === 0 ||
                      isFindLeadsLoading ||
                      isfindCompaniesLoading ||
                      !canEdit
                    )
                  })()}
                  onClick={handleEmployeesSeachBulk}
                >
                  <SearchIcon
                    sx={{
                      height: '16px',
                      width: '16px',
                      color: (() => {
                        if (selectMenuDropdown?.selectFirst) {
                          const currentPageStart =
                            paginationModel.page * paginationModel.pageSize + 1
                          const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                          const isRangeInPage =
                            selectFirstResults >= currentPageStart &&
                            selectLastResults <= currentPageEnd
                          return isRangeInPage ? '#fff' : '#8181B0'
                        }
                        return getActiveSelectedRows().length > 0 ? '#fff' : '#8181B0'
                      })()
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: { xs: '12px', md: '14px' },
                      fontWeight: 600,
                      lineHeight: '17.64px',
                      letterSpacing: '0em',
                      color: (() => {
                        if (selectMenuDropdown?.selectFirst) {
                          const currentPageStart =
                            paginationModel.page * paginationModel.pageSize + 1
                          const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                          const isRangeInPage =
                            selectFirstResults >= currentPageStart &&
                            selectLastResults <= currentPageEnd
                          return isRangeInPage ? '#fff' : `${theme.palette.primary.primaryText}`
                        }
                        return getActiveSelectedRows().length > 0
                          ? '#fff'
                          : `${theme.palette.primary.primaryText}`
                      })(),
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Search Employees
                  </Typography>
                </Button>
              </Tooltip>
              )
            : (
              <Button
                sx={{
                  p: '10px 10px 10px 14px',
                  gap: '6px',
                  display: { xs: 'none', sm: 'flex' },
                  width: { xs: '100%', md: 'fit-content' },
                  justifyContent: 'center',
                  alignItems: 'center',
                  textWrap: 'nowrap',
                  border:
                    getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst
                      ? 'none'
                      : '1px solid #E4E4E5',
                  backgroundColor:
                    getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst
                      ? `${theme.palette.primary.main}`
                      : '#fff',
                  borderRadius: '6px',
                  '&:hover': {
                    backgroundColor: `${theme.palette.primary.dark}`
                  }
                }}
                disabled={
                  selectMenuDropdown?.selectFirst
                    ? null
                    : selectedRows?.length === 0 ||
                    isFindLeadsLoading ||
                    isfindCompaniesLoading ||
                    !canEdit
                  // selectMenuDropdown?.selectFirst
                }
                onClick={handleAddToCampaignClick}
              >
                <Send
                  sx={{
                    height: '16px',
                    width: '16px',
                    stroke:
                      getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? '#fff' : '#8181B0'
                  }}
                />
                <Typography
                  sx={{
                    fontSize: { xs: '12px', md: '14px' },
                    fontWeight: 600,
                    lineHeight: '17.64px',
                    letterSpacing: '0em',
                    color:
                      getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst
                        ? '#fff'
                        : `${theme.palette.primary.primaryText}`
                  }}
                >
                  Add to Campaign
                </Typography>
              </Button>
              )
        }
        <Button
          sx={{
            p: '10px 10px 10px 14px',
            gap: '6px',
            display: { xs: 'block', sm: 'none' },
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
            textWrap: 'nowrap',
            border: '1px solid #E4E4E5',
            borderRadius: '6px'
          }}
          onClick={handleOpenFilter}
        >
          <Typography
            sx={{
              fontSize: { xs: '12px', md: '14px' },
              fontWeight: 600,
              lineHeight: '17.64px',
              letterSpacing: '0em',
              color: `${theme.palette.primary.primaryText}`
            }}
          >
            Filters
          </Typography>
        </Button>

        <IconButton
          aria-label='more'
          id='long-button'
          aria-controls={mobileMenuAnchor ? 'long-menu' : undefined}
          aria-expanded={mobileMenuAnchor ? 'true' : undefined}
          aria-haspopup='true'
          onClick={(e) => setMobileMenuAnchor(e.currentTarget)}
          sx={{
            display: { xs: 'flex', sm: 'none' },
            minWidth: '40px',
            border: '1px solid #D7D9E6',
            borderRadius: '6px'
          }}
        >
          <MoreVertIcon sx={{ color: 'black' }} />
        </IconButton>
        <Menu
          id='long-menu'
          anchorEl={mobileMenuAnchor}
          open={Boolean(mobileMenuAnchor)}
          onClose={() => setMobileMenuAnchor(null)}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
          slotProps={{
            paper: {
              style: {
                width: '200px',
                padding: '8px'
              },
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1,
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
              }
            },
            list: {
              'aria-labelledby': 'long-button',
              sx: {
                p: 0,
                '& .MuiListItemIcon-root': {
                  mr: 0
                },
                '& .MuiAvatar-root': {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1
                }
              }
            }
          }}
        >
          {/* Download Summary */}
          <MenuItem
            onClick={() => {
              setLeadCreditDialogOpen(true)
              setLeadCreditTab('download summary')
              fetchDownloadedData()
              setMobileMenuAnchor(null)
            }}
            sx={{
              fontSize: '13px',
              fontWeight: 500,
              display: { xs: 'flex', md: 'none' },
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <ListItemText>Download Summary</ListItemText>
          </MenuItem>

          {/* Search Employees - shown on xs to sm, hidden on md and up when alignment is Companies */}
          {alignment === 'Companies' && usedLeads?.length > 0 && (
            <MenuItem
              disabled={(() => {
                if (selectMenuDropdown?.selectFirst) {
                  const currentPageStart = paginationModel.page * paginationModel.pageSize + 1
                  const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                  return !(
                    selectFirstResults >= currentPageStart && selectLastResults <= currentPageEnd
                  )
                }
                return (
                  getActiveSelectedRows()?.length === 0 ||
                  isFindLeadsLoading ||
                  isfindCompaniesLoading ||
                  !canEdit
                )
              })()}
              onClick={() => {
                handleEmployeesSeachBulk()
                setMobileMenuAnchor(null)
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                display: { xs: 'flex', md: 'none' },
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>Search Employees</ListItemText>
            </MenuItem>
          )}

          {/* Add to Campaign - shown on xs to sm, hidden on md and up when alignment is not Companies */}
          {alignment !== 'Companies' && (
            <MenuItem
              disabled={
                selectMenuDropdown?.selectFirst
                  ? null
                  : selectedRows?.length === 0 ||
                  isFindLeadsLoading ||
                  isfindCompaniesLoading ||
                  !canEdit
              }
              onClick={() => {
                handleAddToCampaignClick()
                setMobileMenuAnchor(null)
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                display: { xs: 'flex', md: 'none' },
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>Add to Campaign</ListItemText>
            </MenuItem>
          )}

          {/* Export */}
          <MenuItem
            disabled={selectMenuDropdown?.selectFirst
              ? null
              : (
                  selectedRows?.length === 0 ||
                isFindLeadsLoading ||
                isfindCompaniesLoading ||
                !canEdit
                )}
            onClick={() => {
              handleConfirmDownload()
              setMobileMenuAnchor(null)
            }}
            sx={{
              fontSize: '13px',
              fontWeight: 500,
              display: { xs: 'flex', md: 'none' },
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <ListItemText>Export</ListItemText>
          </MenuItem>

          {/* Add to List */}
          <MenuItem
            disabled={
              selectMenuDropdown?.selectFirst
                ? null
                : getActiveSelectedRows()?.length === 0 ||
                isFindLeadsLoading ||
                isfindCompaniesLoading ||
                !canEdit
            }
            onClick={() => {
              handleConfirmListDownload()
              setMobileMenuAnchor(null)
            }}
            sx={{
              fontSize: '13px',
              fontWeight: 500,
              display: { xs: 'flex', md: 'none' },
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <ListItemText>Add to List</ListItemText>
          </MenuItem>

          {/* Filter - only shown on screens smaller than lg */}
          <MenuItem
            onClick={() => {
              handleOpenFilterMenu('name')
              setMobileMenuAnchor(null)
            }}
            sx={{
              fontSize: '13px',
              fontWeight: 500,
              display: { xs: 'flex', lg: 'none' },
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <ListItemText>Filter</ListItemText>
          </MenuItem>

          {/* Manage Column */}
          <MenuItem
            onClick={() => {
              handleOpenColumnMenuForManagement()
              setMobileMenuAnchor(null)
            }}
            sx={{
              fontSize: '13px',
              fontWeight: 500,
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <ListItemText>Manage Column</ListItemText>
          </MenuItem>

          {/* View Leads Usage */}
          <MenuItem
            onClick={() => {
              setLeadCreditDialogOpen(true)
              setLeadCreditTab('usage')
              setMobileMenuAnchor(null)
            }}
            sx={{
              fontSize: '13px',
              fontWeight: 500,
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <ListItemText>View Leads Usage</ListItemText>
          </MenuItem>
        </Menu>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          flexWrap: {
            xs: 'wrap',
            sm: 'nowrap'
          },
          gap: 1
        }}
      >
        {/* Export and Add to List buttons box - hidden on xs, shown on sm and up */}
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1, flex: 1 }}>
          <Button
            sx={{
              p: '10px 16px 10px 14px',
              gap: '6px',
              display: 'flex',
              width: { xs: '100%', md: 'fit-content' },
              justifyContent: 'center',
              alignItems: 'center',
              textWrap: 'nowrap',
              border: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? 'none' : '1px solid #E4E4E5',
              borderRadius: '6px',
              backgroundColor: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? `${theme.palette.primary.main}` : '#fff',
              '&:hover': {
                backgroundColor: `${theme.palette.primary.dark}`
              }
            }}
            disabled={selectMenuDropdown?.selectFirst
              ? null
              : (
                  getActiveSelectedRows()?.length === 0 ||
                isFindLeadsLoading ||
                isfindCompaniesLoading ||
                !canEdit
                )}
            onClick={handleConfirmDownload}
          >
            <ExportIcon sx={{ height: '16px', width: '16px', stroke: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? '#fff' : '#8181B0' }} />
            <Typography
              sx={{
                fontSize: { xs: '12px', md: '14px' },
                fontWeight: 600,
                lineHeight: '17.64px',
                letterSpacing: '0em',
                color: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? '#fff' : `${theme.palette.primary.primaryText}`
              }}
            >
              Export
            </Typography>
          </Button>
          <Button
            sx={{
              p: '10px 16px 10px 14px',
              gap: '6px',
              display: 'flex',
              width: { xs: '100%', md: 'fit-content' },
              justifyContent: 'center',
              alignItems: 'center',
              textWrap: 'nowrap',
              border: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? 'none' : '1px solid #E4E4E5',
              borderRadius: '6px',
              backgroundColor: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? `${theme.palette.primary.main}` : '#fff',
              '&:hover': {
                backgroundColor: `${theme.palette.primary.dark}`
              }
            }}
            disabled={
              selectMenuDropdown?.selectFirst
                ? null
                : getActiveSelectedRows()?.length === 0 ||
                isFindLeadsLoading ||
                isfindCompaniesLoading ||
                !canEdit
            }
            onClick={handleConfirmListDownload}
          >
            <AddToList sx={{ height: '16px', width: '16px', stroke: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? '#fff' : '#8181B0' }} />
            <Typography
              sx={{
                fontSize: { xs: '12px', md: '14px' },
                fontWeight: 600,
                lineHeight: '17.64px',
                letterSpacing: '0em',
                color: getActiveSelectedRows().length > 0 || selectMenuDropdown?.selectFirst ? '#fff' : `${theme.palette.primary.primaryText}`
              }}
            >
              Add to List
            </Typography>
          </Button>
        </Box>
        {/* Filter and More dropdown button box - hidden on xs, shown on sm and up */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            justifyContent: 'flex-end',
            textAlign: 'end',
            gap: 1
          }}
        >
          {/* Filter button - hidden on xs to md, shown on lg and up */}
          <Button
            sx={{
              p: '10px 10px 10px 14px',
              gap: '6px',
              display: { xs: 'none', lg: 'flex' },
              justifyContent: 'center',
              alignItems: 'center',
              textWrap: 'nowrap',
              border: '1px solid #E4E4E5',
              backgroundColor: theme.palette.primary.contrastText,
              '&:hover': {
                backgroundColor: ' #E1E3EC'
              }
            }}
            onClick={() => handleOpenFilterMenu('name')}
          >
            <FilterIcon />
            <Typography
              sx={{
                fontSize: '14px',
                fontWeight: 600,
                lineHeight: '17.64px',
                letterSpacing: '0em',
                color: `${theme.palette.primary.primaryText}`
              }}
            >
              Filter
            </Typography>
          </Button>
          <IconButton
            aria-label='more'
            id='toggle-button'
            aria-controls={toggleButton ? 'toggle-menu' : undefined}
            aria-expanded={toggleButton ? 'true' : undefined}
            aria-haspopup='true'
            onClick={handleClickToggleButton}
            sx={{
              display: { xs: 'none', sm: 'flex' },
              minWidth: '40px',
              height: '39px',
              border: '1px solid #E4E4E5',
              borderRadius: '6px'
            }}
          >
            <MoreVertIcon sx={{ color: 'black' }} />
          </IconButton>
          <Menu
            id='toggle-menu'
            anchorEl={toggleButton}
            open={Boolean(toggleButton)}
            onClose={handleCloseToggleButton}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right'
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right'
            }}
            slotProps={{
              paper: {
                style: {
                  width: '200px',
                  padding: '8px'
                },
                sx: {
                  overflow: 'visible',
                  filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                  mt: 1,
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
                }
              },
              list: {
                'aria-labelledby': 'toggle-button',
                sx: {
                  p: 0,
                  '& .MuiListItemIcon-root': {
                    mr: 0
                  },
                  '& .MuiAvatar-root': {
                    width: 32,
                    height: 32,
                    ml: -0.5,
                    mr: 1
                  }
                }
              }
            }}
          >
            {/* Search Employees - shown on xs to sm, hidden on md and up when alignment is Companies */}
            {alignment === 'Companies' && usedLeads?.length > 0 && (
              <MenuItem
                disabled={(() => {
                  if (selectMenuDropdown?.selectFirst) {
                    const currentPageStart = paginationModel.page * paginationModel.pageSize + 1
                    const currentPageEnd = currentPageStart + paginationModel.pageSize - 1
                    return !(
                      selectFirstResults >= currentPageStart && selectLastResults <= currentPageEnd
                    )
                  }
                  return (
                    getActiveSelectedRows()?.length === 0 ||
                    isFindLeadsLoading ||
                    isfindCompaniesLoading ||
                    !canEdit
                  )
                })()}
                onClick={() => {
                  handleEmployeesSeachBulk()
                  handleCloseToggleButton()
                }}
                sx={{
                  fontSize: '13px',
                  fontWeight: 500,
                  display: { xs: 'flex', md: 'none' },
                  '&:hover': { backgroundColor: 'action.hover' }
                }}
              >
                <ListItemText>Search Employees</ListItemText>
              </MenuItem>
            )}

            {/* Add to Campaign - shown on xs to sm, hidden on md and up when alignment is not Companies */}
            {alignment !== 'Companies' && (
              <MenuItem
                disabled={
                  selectMenuDropdown?.selectFirst
                    ? null
                    : selectedRows?.length === 0 ||
                    isFindLeadsLoading ||
                    isfindCompaniesLoading ||
                    !canEdit
                }
                onClick={() => {
                  handleAddToCampaignClick()
                  handleCloseToggleButton()
                }}
                sx={{
                  fontSize: '13px',
                  fontWeight: 500,
                  display: { xs: 'flex', md: 'none' },
                  '&:hover': { backgroundColor: 'action.hover' }
                }}
              >
                <ListItemText>Add to Campaign</ListItemText>
              </MenuItem>
            )}

            {/* Export */}
            <MenuItem
              disabled={selectMenuDropdown?.selectFirst
                ? null
                : (
                    selectedRows?.length === 0 ||
                  isFindLeadsLoading ||
                  isfindCompaniesLoading ||
                  !canEdit
                  )}
              onClick={() => {
                handleConfirmDownload()
                handleCloseToggleButton()
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                display: { xs: 'flex', md: 'none' },
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>Export</ListItemText>
            </MenuItem>

            {/* Add to List */}
            <MenuItem
              disabled={
                selectMenuDropdown?.selectFirst
                  ? null
                  : getActiveSelectedRows()?.length === 0 ||
                  isFindLeadsLoading ||
                  isfindCompaniesLoading ||
                  !canEdit
              }
              onClick={() => {
                handleConfirmListDownload()
                handleCloseToggleButton()
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                display: { xs: 'flex', md: 'none' },
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>Add to List</ListItemText>
            </MenuItem>

            {/* Filter - only shown on screens smaller than lg */}
            <MenuItem
              onClick={() => {
                handleOpenFilterMenu('name')
                handleCloseToggleButton()
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                display: { xs: 'flex', lg: 'none' },
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>Filter</ListItemText>
            </MenuItem>

            {/* Manage Column */}
            <MenuItem
              onClick={() => {
                handleOpenColumnMenuForManagement()
                handleCloseToggleButton()
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>Manage Column</ListItemText>
            </MenuItem>

            {/* View Leads Usage */}
            <MenuItem
              onClick={() => {
                setLeadCreditDialogOpen(true)
                setLeadCreditTab('usage')
                handleCloseToggleButton()
              }}
              sx={{
                fontSize: '13px',
                fontWeight: 500,
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              <ListItemText>View Leads Usage</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Box>
    </Box>
  )
}
