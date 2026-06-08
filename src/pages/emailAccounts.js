import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  Drawer,
  Grid,
  IconButton,
  InputAdornment,
  Popover,
  TextField,
  Tooltip,
  Typography,
  useTheme,
  alpha,
  useMediaQuery,
  Menu,
  MenuItem,
  FormControl,
  Select,
  OutlinedInput,
  DialogTitle,
  DialogContent,
  DialogActions,
  Modal,
  Tabs,
  Tab,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Divider
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Clear, LinkedIn, InfoOutlined } from '@mui/icons-material'
import EmailBlock from 'src/components/emailAccounts/emailBlock'
import EmailDrawer from 'src/components/emailAccounts/emailDrawer'
import PropTypes from 'prop-types'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  accountDeleted,
  accountsDeleted,
  setAccounts,
  useBulkDeleteMutation,
  useGetAccountsMutation,
  useRemoveAccountMutation,
  useAssignTagsMutation
} from 'src/services/account-service.js'
import { useUpdateWorkSpaceNameMutation } from 'src/services/workSpace-service'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import LinkedAccountBlock from 'src/components/emailAccounts/linkedAccountBlock'
import toast from 'react-hot-toast'
import { setDnsVitals, useGetDnsVitalsMutation } from 'src/services/dns-service.js'
import AddNewEmailBlock from 'src/components/emailAccounts/AddNewEmailBlock.js'
import BulkSettingEmailDrawer from 'src/components/emailAccounts/BulkSettingEmailDrawer.js'
import { useDispatch, useSelector } from 'react-redux'
import RemoveAccountDialog from 'src/components/RemoveAccountDialog.js'
import { FilterIcon } from 'src/assets/general/FilterIcon'
import { Plus } from 'src/assets/general/Plus'
import { SBSearch } from 'src/assets/sidebar/SBSearch'
import { EmailFilterPauseIcon } from 'src/assets/emailAccounts/filterMenu/EmailFilterPausedIcon'
import { EmailFilterHasErrorIcon } from 'src/assets/emailAccounts/filterMenu/EmailFilterHasError'
import { EmailFilterHasNoCustomTrackingDomainIcon } from 'src/assets/emailAccounts/filterMenu/EmailFilterNoCustomTrackingDomain'
import { EmailFilterWarmupActiveIcon } from 'src/assets/emailAccounts/filterMenu/EmailFilterWarmupActive'
import { EmailFilterWarmupPaused } from 'src/assets/emailAccounts/filterMenu/EmailFilterWarmupPaused'
import { EmailFilterWarmupErrorsIcon } from 'src/assets/emailAccounts/filterMenu/EmailFilterWarmupErrors'
import { EAEditIcon } from 'src/assets/emailAccounts/EAEditIcon'
import { EASettingsIcon } from 'src/assets/emailAccounts/EASettingsIcon'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { EATrashIconBlackSmallIcon } from 'src/assets/emailAccounts/EATrashIconBlackSmall'
import { AiOutlineClose } from 'react-icons/ai'
import Pagination from 'src/components/Pagination'
import { useGetMeAndWorkspaceQuery, useGetMeQuery } from 'src/services/user-service'
import useUserVerification from 'src/hooks/useUserVerification';
import { FaTags } from 'react-icons/fa'
import CreateTagsDialog from '../components/CreateTagsDialog'
import AddIcon from '@mui/icons-material/Add'
import {
  useCheckLinkedInAccountAlreadyExistsMutation,
  useGetAllMultichannelAccountsMutation,
  useGetUnipileHostedAuthUrlMutation,
  useDeleteMultichannelAccountMutation,
  useUpdateLinkedinLimitsMutation
} from 'src/services/multichannel-service'
import { useGetAllTagsMutation } from 'src/services/tag-service'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle'
import MetaPixel from './metaPixal'
import RefreshButton from 'src/components/RefreshButton'
import { useAuth } from '../auth/auth'
import PlanUpgradePopup from 'src/components/PlanUpgradePopup'
import { People } from 'src/icons/People'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'
import DeleteDialog from '@components/DeleteDialog'
import axios from 'axios'
import { config } from '@config'


const LINKEDIN_LIMITS = {
  connectionRequests: {
    daily: 100,
    weekly: 200,
    monthly: 800
  },
  messages: {
    daily: 100,
    weekly: 200,
    monthly: 800
  },
  inMail: {
    daily: 50,
    weekly: 100,
    monthly: 400
  }
}
function CustomTabPanel (props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const filterButtons = (theme, panelValue) =>
  panelValue === 0
    ? [
      {
        name: 'On Pause',
        value: 'paused',
        icon: (active) => (
          <EmailFilterPauseIcon
            color={
              active
                ? `${theme.palette.primary.main}`
                : `${theme.palette.primary.primaryText}`
            }
          />
        ),
      },
      {
        name: 'Issues Detected',
        value: 'has_errors',
        icon: (active) => (
          <EmailFilterHasErrorIcon
            color={
              active
                ? `${theme.palette.primary.main}`
                : `${theme.palette.primary.primaryText}`
            }
          />
        ),
      },
      {
        name: 'No Custom Tracking Domain',
        value: 'no_custom_tracking_domain',
        icon: (active) => (
          <EmailFilterHasNoCustomTrackingDomainIcon
            color={
              active
                ? `${theme.palette.primary.main}`
                : `${theme.palette.primary.primaryText}`
            }
          />
        ),
      },
      {
        name: 'Warmup In Progress',
        value: 'warmup_active',
        icon: (active) => (
          <EmailFilterWarmupActiveIcon
            color={
              active
                ? `${theme.palette.primary.main}`
                : `${theme.palette.primary.primaryText}`
            }
          />
        ),
      },
      {
        name: 'Warmup Paused',
        value: 'warmup_paused',
        icon: (active) => (
          <EmailFilterWarmupPaused
            color={
              active
                ? `${theme.palette.primary.main}`
                : `${theme.palette.primary.primaryText}`
            }
          />
        ),
      },
      {
        name: 'Warmup Issues',
        value: 'warmup_has_errors',
        icon: (active) => (
          <EmailFilterWarmupErrorsIcon
            color={
              active
                ? `${theme.palette.primary.main}`
                : `${theme.palette.primary.primaryText}`
            }
          />
        ),
      },
    ]
    : [];


const BulkSettings = ({
  checkedAll,
  handleChangeCheckedAll,
  checkedAccounts,
  setOpenBulkSettingDrawer,
  handleBulkDelete,
  isMobile,
  canEdit,
  emailSearch,
  theme,
}) => {
  const [openCreateTagModal, setOpenCreateTagModal] = useState(false)
  const [, setAnchorEl] = useState(null)
  const [getAllTags] = useGetAllTagsMutation()
  const [assignTags] = useAssignTagsMutation()
  const [tagStatus, setTagStatus] = useState([])
  const [getData, setGetData] = useState(false)
  const [search, setSearch] = useState('')
  const [workspaceId, setWorkspaceId] = useState()
  const workspace = useSelector((state) => state.workspace)
  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])

  const dispatch = useDispatch()
  const accounts = useSelector((state) => state.accounts)

  const handleAssignTags = async (tag) => {
    try {
      setGetData(true)
      const { accounts } = await assignTags({ ids: checkedAccounts, tag, workspaceId, search: emailSearch }).unwrap()
      dispatch(setAccounts(accounts))
      setGetData(false)
    } catch (error) {
    }
  }

  const handleManageChecks = (tags) => {
    try {
      const matchingTags = getMatchingTags(checkedAccounts, accounts)

      const flattenedTags = matchingTags.flat()

      const tagCounts = flattenedTags.reduce((acc, tag) => {
        acc[tag.label] = (acc[tag.label] || 0) + 1
        return acc
      }, {})

      const totalCheckedAccounts = checkedAccounts.length
      const tagStatuses = tags.map(tag => ({
        label: tag?.label,
        inAllAccounts: tagCounts[tag?.label] === totalCheckedAccounts,
        used: tagCounts[tag?.label] > 0
      }))
      setTagStatus(tagStatuses)
    } catch (error) {
    }
  }
  function getMatchingTags(checked, acc) {
    return acc.filter(account => checked.includes(account?._id)).map(account => account?.tags)
  };

  const handleGetAllTags = async () => {
    try {
      if (workspaceId) {
        const tags = await getAllTags({ search, workspaceId }).unwrap()
        setTagStatus(tags)
        handleManageChecks(tags)
      }
    } catch (error) {
    }
  }

  useEffect(() => {
    handleGetAllTags()
  }, [search, getData])

  const handleApplyTagsClick = () => {
    setOpenCreateTagModal(true)
    handleCloseTagsModal()
  }
  const handleCloseModal = () => {
    setOpenCreateTagModal(false)
    handleClose()
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const ITEM_HEIGHT = 48

  const [anchorElTagsModal, setAnchorElTagsModal] = useState(null)
  const open2 = Boolean(anchorElTagsModal)
  const handleClickChecks = (event) => {
    handleClose()
    setAnchorElTagsModal(event.currentTarget)
  }
  const handleCloseTagsModal = () => {
    setAnchorElTagsModal(null)
    setSearch('')
  }

  return (
    <>
      {checkedAccounts.length !== 0 && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            width: '100%',
            backgroundColor: 'white',
            borderRadius: '12px',
            px: 2,
            py: 1.5,
            boxShadow: '0px 12px 15px 0px #4B71970D',
            mt: { xs: 0, md: 3 },
            gap: 2
          }}
        >
          <Tooltip title={checkedAll ? 'Deselect all' : 'Select all'} arrow>
            <Checkbox
              checked={checkedAll}
              onChange={handleChangeCheckedAll}
              inputProps={{ 'aria-label': 'controlled' }}
              icon={<OffCheckboxCustomIcon />}
              checkedIcon={<OnCheckboxCustomIcon />}
              size='small'
            />
          </Tooltip>
          <>
            <Button
              variant='outlined'
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '13px',
                fontWeight: 700,
                lineHeight: '16.38px',
                color: `${theme.palette.primary.primaryText}`,
                backgroundColor: 'white',

                '&:hover': {
                  backgroundColor: 'white'
                },
                border: '1px solid #E4E4E5',
                height: '36px',
                px: 2
              }}
              onClick={() => setOpenBulkSettingDrawer(true)}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  mr: 1
                }}
              >
                <EAEditIcon />
              </Box>
              {isMobile ? 'Bulk Config' : 'Bulk Configurations'}
            </Button>
            <Button
              variant='outlined'
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '13px',
                fontWeight: 700,
                lineHeight: '16.38px',
                color: `${theme.palette.primary.primaryText}`,
                backgroundColor: 'white',

                '&:hover': {
                  backgroundColor: 'white'
                },
                border: '1px solid #E4E4E5',
                height: '36px',
                px: 2
              }}
              onClick={(event) => {
                handleClickChecks(event)
                handleGetAllTags()
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  mr: 1
                }}
              />
              <FaTags style={{ marginRight: '12px' }} fontSize='medium' />
              Tags
            </Button>
            <CreateTagsDialog
              open={openCreateTagModal}
              onClose={handleCloseModal}
              checkedAccounts={checkedAccounts}
              accounts={accounts}
            />
            <Button
              variant='outlined'
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '13px',
                fontWeight: 700,
                lineHeight: '16.38px',
                color: `${theme.palette.primary.primaryText}`,
                backgroundColor: 'white',

                '&:hover': {
                  backgroundColor: 'white'
                },
                border: '1px solid #E4E4E5',
                height: '36px',
                px: 2
              }}
              onClick={handleBulkDelete}
              disabled={!canEdit}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  mr: 1
                }}
              >
                <EATrashIconBlackSmallIcon />
              </Box>
              Delete
            </Button>
            <Menu
              id='long-menu'
              MenuListProps={{
                'aria-labelledby': 'long-button'
              }}
              anchorEl={anchorElTagsModal}
              open={open2}
              onClose={handleCloseTagsModal}
              PaperProps={{
                style: {
                  maxHeight: ITEM_HEIGHT * 6,
                  width: '20ch',
                  display: 'flex',
                  flexDirection: 'column'
                }
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
            >
              <Box sx={{ position: 'sticky', top: 0, zIndex: 1, background: 'white', paddingLeft: '12px' }}>
                <TextField
                  placeholder='Search...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  fullWidth
                  variant='standard'
                  margin='dense'
                />
              </Box>
              <Box style={{ overflowY: 'auto', maxHeight: ITEM_HEIGHT * 4 }}>
                {tagStatus.length === 0
                  ? (
                    <Typography sx={{ padding: '8px', textAlign: 'center', color: 'gray' }}>
                      No results found
                    </Typography>
                  )
                  : (
                    tagStatus?.map((tag, index) => (
                      <MenuItem
                        key={index}
                        selected={false}
                        onClick={() => {
                          handleAssignTags(tag?.label)
                        }}
                        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        {tag?.label}
                        {tag?.used
                          ? (
                            tag?.inAllAccounts
                              ? (
                                <CheckCircleIcon sx={{ color: '#61d345', height: 20, width: 20 }} />
                              )
                              : (
                                <RemoveCircleIcon sx={{ color: '#61d345', height: 20, width: 20 }} />
                              )
                          )
                          : null}
                      </MenuItem>
                    ))
                  )}
              </Box>
              {canEdit && (
                <Box sx={{ position: 'sticky', bottom: 0, zIndex: 1, background: 'white' }}>
                  <MenuItem
                    onClick={handleApplyTagsClick}
                    onClose={handleCloseTagsModal}
                  >
                    <IconButton
                      color='primary'
                      style={{ display: 'flex', alignItems: 'left' }}
                    >
                      <AddIcon />
                      <Box sx={{ fontSize: '1rem', marginLeft: '5px' }}>Create Tag</Box>
                    </IconButton>
                  </MenuItem>
                </Box>
              )}
            </Menu>
          </>

        </Box>
      )}
    </>
  )
}

const Page = () => {
  const { data: user } = useGetMeQuery()
  const [getAllMultichannelAccounts] = useGetAllMultichannelAccountsMutation()
  const [checkLinkedInAccountAlreadyExists] = useCheckLinkedInAccountAlreadyExistsMutation()
  const [deleteLinkedAccount] = useDeleteMultichannelAccountMutation()
  const [allLinkedAccounts, setAllLinkedAccounts] = useState(null)
  const [getUnipileHostedAuthUrl] = useGetUnipileHostedAuthUrlMutation()
  const [accountDeleteLoading, setAccountDeleteLoading] = useState(null)
  const [isFetchingAllAccounts] = useState(false)
  const [panelValue, setPanelValue] = React.useState(0);

  const handleChangePanelValue = (event, newValue) => {
    setPanelValue(newValue);
    resetPaginationParameters()
  };

  const resetPaginationParameters = () => {
    setEmailPage(1)
    setEmailLimit(10)
    setLinkedinPage(1)
    setLinkedinLimit(10)
    setSearch('')
    setFilter(null)
    setTagFilter(null)
  }
  const [accountReconnectLoading, setAccountReconnectLoading] = useState(null)
  const [linkedInFilterSelected, setLinkedInFilterSelected] = useState(false)
  const [whatsAppFilterSelected, setWhatsAppFilterSelected] = useState(false)
  const [reconnectLinkedinAccountEmail, setReconnectLinkedinAccountEmail] = useState(null)
  const [openReconnectLinkedInAccountModal, setOpenReconnectLinkedInAccountModal] = useState(false)
  const [accountIdToReconnect, setAccountIdToReconnect] = useState(null)
  const [openOverlay, setOpenOverlay] = useState(false)
  const {
    isFreeUser,
    shouldDisableButton,
    isWhiteLabelUser,
    totalEmailAccountCount,
    accountUsage
  } = useUserVerification({ fetchAccountData: true })
  const [maxFreeUserAllowed, setMaxFreeUserAllowed] = useState(2)
  const [isDisabledButton, setIsDisabledButton] = useState(shouldDisableButton)

  const reconnectLinkedinModalToggle = (id, email) => {
    setAccountIdToReconnect(id)
    setReconnectLinkedinAccountEmail(email)
    setOpenReconnectLinkedInAccountModal(!openReconnectLinkedInAccountModal)
  }
  const handleOpenOverlay = () => {
    setOpenOverlay(true)
  }
  const handleCloseOverlay = () => {
    setOpenOverlay(false)
  }
  // script for twitter
  useEffect(() => {
    fetchAllLinkedAccounts()
    // Function to insert the Twitter conversion tracking script and configure it
    const insertTwitterConversionScript = () => {
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://static.ads-twitter.com/uwt.js'
      script.onload = () => {
        // Once the script is loaded, configure Twitter conversion tracking
        if (window.twq) {
          window.twq('config', 'olxmp')
        } else {
        }
      }
      script.onerror = () => {
      }
      document.head.appendChild(script)
    }

    // Check if the twq function is already defined
    if (typeof window.twq === 'undefined') {
      // If not, insert the script
      insertTwitterConversionScript()
    } else {
      // If the twq function is already defined, directly configure it
      window.twq('config', 'olxmp')
    }

    // Clean up function to remove the script when the component unmounts
    return () => {
      const existingScript = document.querySelector('script[src="https://static.ads-twitter.com/uwt.js"]')
      if (existingScript) {
        document.head.removeChild(existingScript)
      }
    }
  }, []) // Dependency array is empty, so the effect runs only once when the component mounts

  const accounts = useSelector((state) => state.accounts)

  useEffect(() => {
    setMaxFreeUserAllowed(accountUsage)
    const isDisable = buttonDisabledForFreeUser(isFreeUser)
    setIsDisabledButton(isDisable)
  }, [isWhiteLabelUser, totalEmailAccountCount, accountUsage, isFreeUser, accounts.length, maxFreeUserAllowed])

  const navigate = useNavigate()
  const dispatch = useDispatch()
  const location = useLocation() // Get the current location
  const { canEdit } = useAuth()
  const params = new URLSearchParams(location.search)
  const theme = useTheme()
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))
  const isTab = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const [state, setState] = useState({
    top: false,
    left: false,
    bottom: false,
    right: false
  })
  const anchor = 'right'
  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return
    }

    setState({ ...state, [anchor]: open })
  }

  const [blockClickedID, setBlockClickedID] = useState()

  const [openBulkSettingDrawer, setOpenBulkSettingDrawer] = useState(false)

  const [getAccounts, { isLoading: isAccountsLoading, isUninitialized }] = useGetAccountsMutation()

  // Search, filter and pagination
  const [isLoadingMoreAccounts] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(null)
  const [tagFilter, setTagFilter] = useState(null)
  const [emailTotal, setEmailTotal] = useState(0)
  const [linkedinTotal, setLinkedinTotal] = useState(0)
  const [emailPage, setEmailPage] = useState(1)
  const [emailLimit, setEmailLimit] = useState(10)
  const [linkedinPage, setLinkedinPage] = useState(1)
  const [linkedinLimit, setLinkedinLimit] = useState(10)
  const [cardName, setCardName] = useState('Card View')
  const [refresh, setRefresh] = useState(false)
  const [workspaceId, setWorkspaceId] = useState()
  const [allTags, setAllTags] = useState([])
  const [getAllTags] = useGetAllTagsMutation()
  const workspace = useSelector((state) => state.workspace)
  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])

  const fetchAllTags = async () => {
    try {
      if (workspaceId) {
        const tags = await getAllTags({ workspaceId }).unwrap()
        setAllTags(tags)
      }
    } catch (error) {
    }
  }

  useEffect(() => {
    fetchAllTags()
  }, [workspaceId])

  const offset = accounts.length
  const linkedinOffset = allLinkedAccounts?.length
  useEffect(() => {
    setTimeout(async () => {
      if (workspaceId) {
        const { docs, total } = await getAccounts({
          search,
          filter: filter?.value,
          tagFilter: tagFilter?.label,
          offset: offset * (emailPage - 1),
          limit: emailLimit,
          workspaceId
        }).unwrap()
        dispatch(setAccounts(docs))
        setEmailTotal(total)
        const warmedUpEmail = docs.filter((data) => data?.warmup?.status === 'enabled')
        window.Intercom('update', {
          connected_email_accounts: total,
          warmedup_email_accounts: warmedUpEmail?.length
        })
      }
    }, 500)
  }, [search, filter, tagFilter, emailLimit, emailPage, refresh, workspaceId])

  const [removeAccount] = useRemoveAccountMutation()

  const handleDelete = async (id) => {
    await toast.promise(removeAccount(id).unwrap(), {
      loading: 'Deleting...',
      success: 'Account Deleted!',
      error: 'Could not delete'
    })
    dispatch(accountDeleted(id))
  }

  const [tabValue, setTabValue] = useState(0)

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setEmailPage(1)
    setLinkedinPage(1)
  }

  const handleSelectFilter = (filter) => {
    setFilter(filter)
    setEmailPage(1)
    setLinkedinPage(1)
  }

  const handleSelectTagFilter = (tag) => {
    setTagFilter(tag)
    setEmailPage(1)
    setLinkedinPage(1)
  }

  // DNS Vitals
  const dnsVitals = useSelector((state) => state.dns.vitals)
  const [getDnsVitals, { isLoading: loadingDNS }] = useGetDnsVitalsMutation()

  const handleTestDomainSetup = async () => {
    const toastId = toast.loading('Verifying MX, SPF, DKIM, and DMARC records for all domains', {
      duration: Infinity
    })

    const dnsVitals = await getDnsVitals({ accounts: accounts.map((a) => a) }).unwrap()
    dispatch(setDnsVitals(dnsVitals))

    const failureCount = dnsVitals.failureCount
    const toastOptions = { id: toastId, duration: 2000 }

    if (failureCount > 0) {
      toast.error(`${failureCount} domains failed DNS check`, toastOptions)
    } else {
      toast.success('All domains passed DNS check', toastOptions)
    }
  }

  const getDnsRecordForEmail = (email) =>
    dnsVitals.records && dnsVitals.records[email.split('@')[1]]

  const [anchorEl, setAnchorEl] = useState(null)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const open = Boolean(anchorEl)
  const id = open ? 'simple-popover' : undefined

  const [bulkSettings, setBulkSettings] = useState(false)

  const [checkedAll, setCheckedAll] = useState(false)
  const [checkedAccounts, setCheckedAccounts] = useState([])

  const handleChangeCheckedAll = async (event) => {
    if (event.target.checked) {
      const { docs } = await getAccounts({
        search,
        filter: filter?.value,
        tagFilter: tagFilter?.label,
        limit: emailTotal,
        workspaceId
      }).unwrap()
      setCheckedAccounts(docs.map((account) => account._id))
      setCheckedAll(true)
    } else {
      setCheckedAccounts([])
      setCheckedAll(false)
    }
  }

  const buttonDisabledForFreeUser = (isFreeUser) => {
    // Disable button for free users who have reached their account limit
    const shouldDisable = isFreeUser && accounts.length >= maxFreeUserAllowed
    return shouldDisable
  }

  const handleAccountCheckChange = (checked, id) => {
    if (checked) {
      setCheckedAccounts([...checkedAccounts, id])
    } else {
      if (checkedAll) {
        setCheckedAll(false)
      }
      setCheckedAccounts(checkedAccounts.filter((account) => account !== id))
    }
  }

  useEffect(() => {
    accounts?.length === 0 && setBulkSettings(false)
  }, [checkedAccounts, accounts])

  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [bulkDelete] = useBulkDeleteMutation()

  const handleBulkDelete = async () => {
    setConfirmDialogOpen(true)
  }

  const handleConfirmDialogSubmit = async () => {
    setConfirmDialogOpen(false)
    const toastId = toast.loading('Deleting Accounts', { duration: Infinity })
    const { message } = await bulkDelete({ ids: checkedAccounts, workspaceId }).unwrap()
    dispatch(accountsDeleted({ ids: checkedAccounts }))
    toast.success(message, { id: toastId, duration: 2000 })
  }

  const handleEmailLimitChange = (event) => {
    setEmailLimit(event.target.value)
    setEmailPage(1)
  }

  const handleLinkedinLimitChange = (event) => {
    setLinkedinLimit(event.target.value)
    setLinkedinPage(1)
  }

  const navigateToEmailAccountAddition = () => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.removeItem('reconnect')
    }
    navigate('/accounts/connect')
  }



  const handleWorkspaceChange = (newWorkspace) => {
  }

  const ITEM_HEIGHT = 48
  const ITEM_PADDING_TOP = 8
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250
      }
    }
  }

  const names = [
    'Card View',
    'Table View'
  ]

  const handleChange = (event) => {
    const {
      target: { value }
    } = event
    setCardName(value)
  }

  const handleRefresh = () => {
    setRefresh(!refresh)
  }
  const { data, refetch } = useGetMeAndWorkspaceQuery()

  useEffect(() => {
    refetch()
  }, [workspace])

  const [updateWorkSpaceName] = useUpdateWorkSpaceNameMutation()

  const handleCheckLinkedinAccountExists = async (linkedInEmail) => {
    const response = await checkLinkedInAccountAlreadyExists(linkedInEmail)
    return response.data.exists;
  }
  const handleReconnectLinkedAccount = async (id) => {
    setAccountReconnectLoading(true)
    try {
      const accountExists = await handleCheckLinkedinAccountExists(reconnectLinkedinAccountEmail)
      if (!accountExists) {
        toast.error('Account do not exists')
        setOpenReconnectLinkedInAccountModal(false);
        return
      }
      const response = await getUnipileHostedAuthUrl({ provider: 'linkedin', type: 'reconnect', accountId: id })
      const { object, url, detail } = response.data;
      if (object !== 'HostedAuthUrl') {
        toast.error(detail);
        return;
      }
      window.open(url, '_blank')
    } catch (e) {
      toast.error('Error connecting LinkedIn account')
    } finally {
      setAccountReconnectLoading(false)
      setOpenReconnectLinkedInAccountModal(false);
    }
  }

  const handleDeleteLinkedAccount = async (id) => {
    setAccountDeleteLoading(id)
    try {
      const response = await deleteLinkedAccount(id).unwrap()
      if (response?.success) {
        toast.success('Account Deleted!')
        setAccountDeleteLoading(null)
        setAllLinkedAccounts(allLinkedAccounts.filter((account) => account.id !== id))
        setTimeout(() => {
          fetchAllLinkedAccounts()
        }, 2000)
      } else {
        toast.error(response?.error)
      }
    } catch (e) {
      setAccountDeleteLoading(null)
      toast.error('Error deleting account')
    } finally {
      setAccountDeleteLoading(null)
    }
  }



  const fetchAllLinkedAccounts = async () => {
    const email = user?.email
    const workspaceId = workspace?._id
    const filter = linkedInFilterSelected ? 'LINKEDIN' : whatsAppFilterSelected ? 'WHATSAPP' : null
    const obj = {
      email,
      workspace_id: workspaceId,
      filter,
      offset: linkedinOffset * (linkedinPage - 1),
      limit: linkedinLimit,
      search
    }
    const response = await getAllMultichannelAccounts(obj).unwrap()
    if (response.success) {
      setAllLinkedAccounts(response.accounts)
      setLinkedinTotal(response.total)
    } else {
      toast.error(response.error)
    }
  }

  useEffect(() => {
    fetchAllLinkedAccounts()
  }, [linkedInFilterSelected, whatsAppFilterSelected, user, refresh, workspaceId, linkedinPage, linkedinLimit])




  const [openManageLinkedinLimitsModal, setOpenManageLinkedinLimitsModal] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [linkedinLimits, setLinkedinLimits] = useState({
    connectionRequests: {
      daily: 0,
      weekly: 0,
      monthly: 0
    },
    messages: {
      daily: 0,
      weekly: 0,
      monthly: 0
    },
    inMail: {
      daily: 0,
      weekly: 0,
      monthly: 0
    }
  })

  const [updateLinkedinLimits, { isLoading: updatinglinkedinLimits }] = useUpdateLinkedinLimitsMutation()
  const [showLinkedinLimitsInfo, setShowLinkedinLimitsInfo] = useState(false)
  const fetchAccountLimits = async (account) => {
    const data = await axios.get(`${config.API_BASE_URL}/multichannel/getLinkedinLimits?workspace={_id : ${workspaceId}}&account_id=${account.account_id}`, {
      headers: {
        Authorization: `Bearer ${user?.token}`
      }
    }).then((res) => res)
      .catch(() => {
        toast.error('Error fetching limits')
        return { data: { success: false } }
      })
    let fetchedLinkedinLimits = null
    if (data?.data?.success) {
      fetchedLinkedinLimits = data.data.limits
      setLinkedinLimits({
        connectionRequests: {
          daily: fetchedLinkedinLimits?.connectionRequests?.daily || 0,
          weekly: fetchedLinkedinLimits?.connectionRequests?.weekly || 0,
          monthly: fetchedLinkedinLimits?.connectionRequests?.monthly || 0
        },
        messages: {
          daily: fetchedLinkedinLimits?.messages?.daily || 0,
          weekly: fetchedLinkedinLimits?.messages?.weekly || 0,
          monthly: fetchedLinkedinLimits?.messages?.monthly || 0
        },
        inMail: {
          daily: fetchedLinkedinLimits?.inMail?.daily || 0,
          weekly: fetchedLinkedinLimits?.inMail?.weekly || 0,
          monthly: fetchedLinkedinLimits?.inMail?.monthly || 0
        }
      })
    } else {
      setLinkedinLimits({
        connectionRequests: {
          daily: 0,
          weekly: 0,
          monthly: 0
        },
        messages: {
          daily: 0,
          weekly: 0,
          monthly: 0
        },
        inMail: {
          daily: 0,
          weekly: 0,
          monthly: 0
        }
      })
    }
  }
  const isLimitChanged = () => {
    const fetchedLimits = selectedAccount?.limits ?? {
      connectionRequests: {
        daily: 0,
        weekly: 0,
        monthly: 0
      },
      messages: {
        daily: 0,
        weekly: 0,
        monthly: 0
      },
      inMail: {
        daily: 0,
        weekly: 0,
        monthly: 0
      }
    }
    if (fetchedLimits) {
      if (JSON.stringify(fetchedLimits) !== JSON.stringify(linkedinLimits)) {
        return true
      } else return false
    }
    return true
  }

  const validateLinkedinLimits = () => {
    let isValid = true
    const errorMessages = []

    const categories = ['connectionRequests', 'messages', 'inMail']
    const timeframes = ['daily', 'weekly', 'monthly']

    categories.forEach((category) => {
      timeframes.forEach((timeframe) => {
        const currentLimit = linkedinLimits[category][timeframe]
        const maxLimit = LINKEDIN_LIMITS[category][timeframe]

        if (currentLimit > maxLimit) {
          errorMessages.push(
            `Maximum limit for ${category} ${timeframe} is ${maxLimit}`
          )
          isValid = false
        }
      })
    })

    if (!isValid) {
      errorMessages.forEach((message) => toast.error(message))
    }

    return isValid
  }
  const handleUpdateLinkedinLimits = async () => {
    if (!validateLinkedinLimits()) {
      return
    }

    const response = await updateLinkedinLimits({
      linkedinLimits: {
        connectionRequests: linkedinLimits?.connectionRequests,
        messages: linkedinLimits?.messages,
        inMail: linkedinLimits?.inMail
      },
      account_id: selectedAccount.account_id,
      workspace_id: workspaceId
    })
    if (response.data.success) {
      toast.success('Limits Updated!')
      setOpenManageLinkedinLimitsModal(false)
      setSelectedAccount(null)
    } else {
      toast.error(response.data.error)
    }
    setOpenManageLinkedinLimitsModal(false)
  }

  const resetLinkedinLimits = () => {
    setLinkedinLimits(
      {
        connectionRequests: {
          daily: 0,
          weekly: 0,
          monthly: 0
        },
        messages: {
          daily: 0,
          weekly: 0,
          monthly: 0
        },
        inMail: {
          daily: 0,
          weekly: 0,
          monthly: 0
        }
      }
    )
  }

  const checkIfAnyValueIsZeroOrNull = () => {
    return Object.values(linkedinLimits).some(category =>
      Object.values(category).some(value => value === 0 || !value)
    )
  }

  function checkAllZeroes (numString) {
    if (/^0+$/.test(numString)) {
      return '0'
    }
    return numString
  }

  const handleChangeLinkedinLimits = (event) => {
    event.preventDefault()
    let changedLimit = event.target.value
    if (changedLimit < 0) {
      return
    }

    changedLimit = checkAllZeroes(changedLimit)
    changedLimit = changedLimit.replace(/^0+/, '')
    const [key1, key2] = event.target.name.split('.')
    setLinkedinLimits((prevLimits) => ({
      ...prevLimits,
      [key1]: {
        ...prevLimits[key1],
        [key2]: changedLimit === '' ? 0 : parseInt(changedLimit, 10)
      }
    }))
  }

  useEffect(() => {
    if (selectedAccount) {
      fetchAccountLimits(selectedAccount)
    }
  }, [selectedAccount])
  useEffect(() => {
    if (workspace?._id && !workspace?.istimezone) {
      const timeZoneName = Intl.DateTimeFormat().resolvedOptions().timeZone

      const offset = -new Date().getTimezoneOffset()
      const hours = Math.floor(offset / 60)
      const minutes = Math.abs(offset % 60)

      const gmtOffset = `GMT${hours >= 0 ? '+' : '-'}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`

      const userTimezone = `${timeZoneName} (${gmtOffset})`

      const updateWorkspace = async () => {
        try {
          const { workSpace } = await updateWorkSpaceName({
            id: workspace?._id,
            data: {
              timezone: userTimezone,
              timezoneOnly: true
            }
          }).unwrap()
          // will remove the console after testing it on staging
        } catch (error) {
        }
      }

      updateWorkspace()
    }
  }, [workspace])

  const title = (data?.workspace?.enterprise && data?.workspace?.warmup?.uiForWarmup)
    ? 'Accounts'
    : 'Accounts'
  return (
    <>
      {
        (params.get('user') === 'lifetimepaidUser' || params.get('user') === 'freeUser') &&
        <MetaPixel isFreeUser={params.get('user') !== 'lifetimepaidUser'} />
      }

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          width: '100%',
          height: '100%',
          position: 'relative'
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
              title={title}
              onWorkspaceChange={handleWorkspaceChange}
              selectedTimeline={data?.workspace}
            />
            {canEdit && isUninitialized && isDisabledButton
              ? (
                <CircularProgress size={20} color='inherit' />
                )
              : (
                <Button
                  disabled={isDisabledButton}
                  id='Connect New Account'
                  sx={{
                    display: {
                      xs: workspace.enterprise ? 'flex' : 'none',
                      md: 'flex'
                    },
                    justifyContent: 'center',
                    alignItems: 'center',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.dark,
                      boxShadow: 10
                    },
                    textAlign: 'left',
                    fontSize: { xs: '10px', sm: '12px', md: '13px', lg: '14', xl: '14px' },
                    fontWeight: 700,
                    lineHeight: '18px',
                    letterSpacing: '0em',
                    color: 'white',
                    minWidth: 'fit-content',
                    height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' },
                    backgroundColor: isDisabledButton ? '#e3e3e3' : `${theme.palette.primary.main}`,
                    borderRadius: '8px'
                  }}
                  variant='outlined'
                  size='small'
                  onClick={() => {
                    if (isFreeUser) {
                      accounts.length < maxFreeUserAllowed
                        ? navigateToEmailAccountAddition()
                        : handleOpenOverlay()
                    } else {
                      navigateToEmailAccountAddition()
                    }
                  }}
                  title='Click to add a new email account'
                >
                  <Plus />
                  {isMobile ? 'Connect' : 'Connect New Account'}
                </Button>
                )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-end', width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={panelValue} onChange={handleChangePanelValue} aria-label="basic tabs example">
                <Tab label="Email Accounts" {...a11yProps(0)} />
                <Tab label="Linkedin Accounts" {...a11yProps(1)} />
              </Tabs>
            </Box>
          </Box>
          <Modal
            open={openOverlay}
            onClose={handleCloseOverlay}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <PlanUpgradePopup onClose={handleCloseOverlay} icon={<People sx={{ height: '51px', width: '62px' }} />} cardContent={"Your|plan|only supports|# connected email accounts"} />
          </Modal>
          {workspace?.enterprise && !workspace?.warmup?.uiForWarmup && (
            <Typography
              sx={{
                fontSize: '15px',
                fontWeight: 700,
                lineHeight: '16.38px',
                color: `${theme.palette.primary.main}`,
                mt: 3
              }}
            >
              Purchase the Warmup UI Plan to manage your warmup process effectively.
            </Typography>
          )}
          {workspace?._id &&
            ((workspace?.warmup?.uiForWarmup && workspace?.enterprise) ||
              !workspace?.enterprise) && (
                <Box sx={{ width: '100%', padding: 0 }}>
                  <CustomTabPanel value={panelValue} index={0}>
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexDirection: { xs: 'column', md: 'row' },
                          alignItems: { xs: 'stretch', md: 'center' },
                          width: '100%',
                          mt: 2,
                          gap: { xs: 2, md: 1 }
                        }}
                      >
                        {/* Left side - Search Bar */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            minWidth: { xs: '100%', md: 'auto' },
                            mb: { xs: 0, md: 0 }
                          }}
                        >
                          <TextField
                            placeholder='Search by email'
                            autoComplete='off'
                            inputMode='text'
                            name='unique-email-search-field'
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position='start'>
                                  <IconButton sx={{ width: 32, height: 32 }}>
                                    {search
                                      ? (
                                        <Clear onClick={() => setSearch('')} />
                                        )
                                      : (
                                        <SBSearch color='rgba(40, 40, 123, 0.5)' />
                                        )}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                            variant='outlined'
                            sx={{
                              width: { xs: '100%', md: 300 },
                              height: 40,
                              backgroundColor: 'white',
                              borderRadius: '8px',
                              '& div': { pl: 0.3 },
                              '& div fieldset': {
                                borderRadius: '8px',
                                border: '1px solid #E4E4E5'
                              },
                              '& div input': {
                                py: 1.3,
                                fontSize: '13px',
                                fontWeight: 400,
                                lineHeight: '16px',
                                letterSpacing: '0em',
                                '&::placeholder': {
                                  color: 'rgba(40, 40, 123, 0.5)'
                                }
                              }
                            }}
                            value={search}
                            onChange={handleSearchChange}
                          />
                        </Box>

                        {/* Right side - All Buttons */}
                        <Box
                          sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: { xs: 1, sm: 1 },
                            width: { xs: '100%', md: 'auto' },
                            justifyContent: { xs: 'stretch', md: 'flex-end' }
                          }}
                        >
                          {/* Filter Tag Button */}
                          {filter && (
                            <Button
                              sx={{
                                fontSize: { xs: '12px', md: '14px' },
                                fontWeight: 600,
                                lineHeight: '16.38px',
                                color: theme.palette.primary.main,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                '&:hover': {
                                  backgroundColor: alpha(theme.palette.primary.main, 0.2)
                                },
                                height: '34px',
                                px: 2,
                                width: { xs: '100%', sm: 'auto' },
                                minWidth: { sm: 'auto' }
                              }}
                              onClick={() => handleSelectFilter(null)}
                            >
                              {filter.name}
                              <Box sx={{ display: 'flex', ml: 1 }}>
                                <AiOutlineClose />
                              </Box>
                            </Button>
                          )}

                          {/* Tag Filter Button */}
                          {tagFilter && (
                            <Button
                              sx={{
                                fontSize: { xs: '12px', md: '14px' },
                                fontWeight: 600,
                                lineHeight: '16.38px',
                                color: theme.palette.primary.main,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                '&:hover': {
                                  backgroundColor: alpha(theme.palette.primary.main, 0.2)
                                },
                                height: '34px',
                                px: 2,
                                width: { xs: '100%', sm: 'auto' },
                                minWidth: { sm: 'auto' }
                              }}
                              onClick={() => handleSelectTagFilter(null)}
                            >
                              <FaTags style={{ marginRight: '8px' }} fontSize='small' />
                              {tagFilter.label}
                              <Box sx={{ display: 'flex', ml: 1 }}>
                                <AiOutlineClose />
                              </Box>
                            </Button>
                          )}

                          {/* Test Domain Setup Button */}
                          {canEdit && (
                            <Button
                              sx={{
                                fontSize: { xs: '12px', md: '14px' },
                                fontWeight: 600,
                                lineHeight: '16.38px',
                                color: theme.palette.primary.primaryText,
                                backgroundColor: 'white',
                                border: loadingDNS ? `1px solid ${theme.palette.primary.main}` : '1px solid #E4E4E5',
                                '&:hover': {
                                  backgroundColor: 'white'
                                },
                                height: '34px',
                                px: 2,
                                minWidth: { sm: 'auto' }
                              }}
                              color='inherit'
                              onClick={() => !loadingDNS && handleTestDomainSetup()}
                              disabled={!!(isAccountsLoading || accounts?.length === 0)}
                            >
                              {loadingDNS
                                ? (
                                  <CircularProgress size={16} sx={{ mr: 1, color: theme.palette.primary.main }} thickness={5} />
                                  )
                                : (
                                  <Box sx={{ mr: 1 }}>
                                    <EASettingsIcon />
                                  </Box>
                                  )}
                              Test domain setup
                            </Button>
                          )}

                          {/* Refresh Button */}
                          <RefreshButton
                            onClick={handleRefresh}
                            sx={{
                              minWidth: { sm: 'auto' }
                            }}
                          />

                          {/* Select Dropdown - Hidden on mobile and tablet */}
                          {!isMobile && !isTab && (
                            <FormControl sx={{ width: { xs: '100%', md: 150 }, minWidth: { md: 150 } }}>
                              <Select
                                displayEmpty
                                value={cardName}
                                onChange={handleChange}
                                input={<OutlinedInput />}
                                MenuProps={MenuProps}
                                inputProps={{ 'aria-label': 'Without label' }}
                                sx={{
                                  fontSize: { xs: '12px', md: '14px' },
                                  fontWeight: 600,
                                  lineHeight: '16.38px',
                                  color: theme.palette.primary.primaryText,
                                  backgroundColor: 'white',
                                  '&:hover': {
                                    backgroundColor: 'white'
                                  },
                                  height: '34px',
                                  px: 2
                                }}
                              >
                                {names.map((name) => (
                                  <MenuItem key={name} value={name}>
                                    {name}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          )}

                          {/* Filter Button */}
                          <Button
                            sx={{
                              fontSize: { xs: '12px', md: '14px' },
                              fontWeight: 600,
                              lineHeight: '16.38px',
                              color: theme.palette.primary.primaryText,
                              backgroundColor: 'white',
                              border: filter ? `1px solid ${theme.palette.primary.main}` : '1px solid #E4E4E5',
                              '&:hover': {
                                backgroundColor: 'white'
                              },
                              height: '34px',
                              px: 2,
                              minWidth: { sm: 'auto' }
                            }}
                            onClick={handleClick}
                          >
                            <Box sx={{ mr: 1 }}>
                              <FilterIcon />
                            </Box>
                            Filter
                          </Button>
                        </Box>
                      </Box>
                      {!bulkSettings && canEdit && (
                        <Box sx={{ display: { xs: 'none', md: 'block', width: '100%' } }}>
                          <BulkSettings
                            checkedAll={checkedAll}
                            handleChangeCheckedAll={handleChangeCheckedAll}
                            checkedAccounts={checkedAccounts}
                            setOpenBulkSettingDrawer={setOpenBulkSettingDrawer}
                            handleBulkDelete={handleBulkDelete}
                            setBulkSettings={setBulkSettings}
                            isMobile={isMobile}
                            canEdit={canEdit}
                            emailSearch={search}
                            theme={theme}
                          />
                        </Box>
                      )}
                      {isFetchingAllAccounts || (isAccountsLoading && !isLoadingMoreAccounts)
                        ? (
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              mt: 10
                            }}
                          >
                            <CircularProgress sx={{}} size={25} thickness={5} />
                            <Typography
                              sx={{
                                fontSize: '16px',
                                fontWeight: 600,
                                color: `${theme.palette.primary.main}`,
                                ml: 2
                              }}
                            >
                              Loading...
                            </Typography>
                          </Box>
                          )
                        : (
                          <Grid container sx={{ mt: 2, mb: 5 }} spacing={2} columnSpacing={3}>
                            {cardName === 'Table View' && !isMobile && !isTab && accounts.length > 0
                              ? (
                                <Grid item xs={12} sm={12}>
                                  <Box
                                    sx={{
                                      width: '100%',
                                      height: '100%',
                                      pt: 1.5,
                                      borderRadius: '12px',
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      flexDirection: 'column'
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        width: '100%',
                                        flexDirection: { xs: 'column-reverse', md: 'row' }
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          justifyContent: 'flex-start',
                                          alignItems: 'center',
                                          width: '150vw',
                                          maxWidth: { xs: '100%', md: 'calc(100% - 190px)' },
                                          ml: 7
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center'
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              display: 'flex',
                                              flexDirection: 'column',
                                              justifyContent: 'space-between',
                                              alignItems: 'flex-start',
                                              gap: '2px',
                                              width: { md: '39vw', lg: '30vw', xl: '36vw' }
                                            }}
                                          >
                                            <Typography
                                              sx={{
                                                display: 'flex',
                                                ml: 1,
                                                fontSize: '11px',
                                                fontWeight: 800,
                                                lineHeight: '18px',
                                                color: '#6d727e',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                width: '100%'
                                              }}
                                            >
                                              EMAIL
                                            </Typography>
                                          </Box>
                                        </Box>
                                      </Box>
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          justifyContent: 'flex-start',
                                          alignItems: 'center',
                                          width: '50vw',
                                          maxWidth: { xs: '100%', md: 'calc(100% - 190px)' }
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center'
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              display: 'flex',
                                              flexDirection: 'column',
                                              justifyContent: 'flex-start',
                                              alignItems: 'center',
                                              gap: '2px',
                                              width: '10vw'
                                            }}
                                          >
                                            <Typography
                                              sx={{
                                                ml: 1,
                                                fontSize: '11px',
                                                fontWeight: 800,
                                                lineHeight: '18px',
                                                color: '#6d727e',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                width: '100%'
                                              }}
                                            >
                                              EMAILS SENT
                                            </Typography>
                                          </Box>
                                        </Box>
                                      </Box>
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          justifyContent: 'flex-start',
                                          alignItems: 'center',
                                          width: '50vw',
                                          maxWidth: { xs: '100%', md: 'calc(100% - 190px)' }
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center'
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              display: 'flex',
                                              flexDirection: 'column',
                                              justifyContent: 'flex-start',
                                              alignItems: 'center',
                                              gap: '2px',
                                              width: '10vw'
                                            }}
                                          >
                                            <Typography
                                              sx={{
                                                ml: 1,
                                                fontSize: '11px',
                                                fontWeight: 800,
                                                lineHeight: '18px',
                                                color: '#6d727e',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                width: '100%'
                                              }}
                                            >
                                              WARMUP EMAILS
                                            </Typography>
                                          </Box>
                                        </Box>
                                      </Box>
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          justifyContent: 'flex-start',
                                          alignItems: 'center',
                                          width: '100%',
                                          maxWidth: { xs: '100%', md: 'calc(100% - 190px)' }
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center'
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              display: 'flex',
                                              flexDirection: 'column',
                                              justifyContent: 'center',
                                              alignItems: 'center',
                                              gap: '2px',
                                              width: '100%'
                                            }}
                                          >
                                            <Typography
                                              sx={{
                                                ml: 1,
                                                fontSize: '11px',
                                                fontWeight: 800,
                                                lineHeight: '18px',
                                                color: '#6d727e',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                width: '100%'
                                              }}
                                            >
                                              HEALTH SCORE
                                            </Typography>
                                          </Box>
                                        </Box>
                                      </Box>
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          justifyContent: 'flex-end',
                                          alignItems: 'center',
                                          width: '100%'
                                        }}
                                      />
                                    </Box>
                                  </Box>
                                </Grid>
                                )
                              : (
                                <></>
                                )}
                            {/* this is a tab */}
                            {accounts?.map((account) => {
                              return (
                                <Grid
                                  item
                                  key={account._id}
                                  xs={12}
                                  sm={cardName === 'Card View' ? 6 : 12}
                                  md={cardName === 'Card View' ? 6 : 12}
                                  lg={cardName === 'Card View' ? 4 : 12}
                                  xl={cardName === 'Card View' ? 4 : 12}
                                  onClick={(e) => {
                                    setBlockClickedID(account._id)
                                  }}
                                >
                                  <EmailBlock
                                    user={user}
                                    isAccountChecked={checkedAccounts.some((a) => a === account._id)}
                                    onAccountCheckChange={handleAccountCheckChange}
                                    bulkSettingsOn={bulkSettings}
                                    dnsRecord={getDnsRecordForEmail(account.email)}
                                    account={account}
                                    onClick={(e) => {
                                      setTabValue(0)
                                      toggleDrawer(true)(e)
                                    }}
                                    onDelete={handleDelete}
                                    onClickSettings={(e) => {
                                      setTabValue(1)
                                      toggleDrawer(true)(e)
                                    }}
                                    cardName={cardName}
                                    canEdit={canEdit}
                                  />
                                </Grid>
                              )
                            })}
                            {canEdit && !accounts?.length && (
                              <Grid item key={0} xs={cardName === 'Card View' ? 6 : 12}>
                                <AddNewEmailBlock onClick={() => navigate('/accounts/connect')} />
                              </Grid>
                            )}
                          </Grid>
                          )}
                      {/* isLoadingMoreAccounts && <CircularProgress sx={{ mt: 5 }} /> */}
                    </Box>
                  </CustomTabPanel>
                  <CustomTabPanel value={panelValue} index={1}>
                    <>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexDirection: { xs: 'column', md: 'row' },
                          alignItems: { xs: 'stretch', md: 'center' },
                          width: '100%',
                          mt: 2,
                          gap: 1
                        }}
                      >
                        {/* Left side - Search and Connect Button */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            width: { xs: '100%', md: 'fit-content' }
                          }}
                        >
                          {/* Search Field */}
                          <TextField
                            placeholder='Search by email'
                            autoComplete='off'
                            inputMode='text'
                            name='unique-email-search-field'
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position='start'>
                                  <IconButton sx={{ width: 32, height: 32 }}>
                                    {search
                                      ? (
                                        <Clear onClick={() => setSearch('')} />
                                        )
                                      : (
                                        <SBSearch color='rgba(40, 40, 123, 0.5)' />
                                        )}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                            variant='outlined'
                            sx={{
                              flex: 1,
                              minWidth: { xs: 0, md: 300 },
                              height: 40,
                              backgroundColor: 'white',
                              borderRadius: '8px',
                              '& div': { pl: 0.3 },
                              '& div fieldset': {
                                borderRadius: '8px',
                                border: '1px solid #E4E4E5'
                              },
                              '& div input': {
                                py: 1.3,
                                fontSize: '13px',
                                fontWeight: 400,
                                lineHeight: '16px',
                                letterSpacing: '0em',
                                '&::placeholder': {
                                  color: 'rgba(40, 40, 123, 0.5)'
                                }
                              }
                            }}
                            value={search}
                            onChange={handleSearchChange}
                          />

                          {/* Connect Button - Show on mobile when not enterprise */}
                          {canEdit && (
                            <Button
                              disabled={isDisabledButton}
                              id='Connect New Account'
                              sx={{
                                display: {
                                  xs: !workspace.enterprise ? 'flex' : 'none',
                                  md: 'none'
                                },
                                justifyContent: 'center',
                                alignItems: 'center',
                                '&:hover': {
                                  backgroundColor: theme.palette.primary.dark,
                                  boxShadow: 10
                                },
                                textAlign: 'left',
                                fontSize: '14px',
                                fontWeight: 700,
                                lineHeight: '16px',
                                letterSpacing: '0em',
                                color: 'white',
                                backgroundColor: isDisabledButton
                                  ? '#e3e3e3'
                                  : `${theme.palette.primary.main}`,
                                borderRadius: '8px',
                                px: 1,
                                py: 0.9,
                                pr: '18px',
                                minWidth: 'fit-content',
                                whiteSpace: 'nowrap'
                              }}
                              variant='outlined'
                              size='large'
                              onClick={navigateToEmailAccountAddition}
                              title='Click to add a new email account'
                            >
                              <Box
                                sx={{
                                  mr: 1,
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center'
                                }}
                              >
                                <Plus />
                              </Box>
                              {isMobile ? 'Connect' : 'Connect New Account'}
                            </Button>
                          )}
                        </Box>

                        {/* Mobile Bulk Settings */}
                        {!bulkSettings && canEdit && (
                          <Box sx={{ display: { xs: 'block', md: 'none' }, width: '100%' }}>
                            <BulkSettings
                              checkedAll={checkedAll}
                              handleChangeCheckedAll={handleChangeCheckedAll}
                              checkedAccounts={checkedAccounts}
                              setOpenBulkSettingDrawer={setOpenBulkSettingDrawer}
                              handleBulkDelete={handleBulkDelete}
                              setBulkSettings={setBulkSettings}
                              isMobile={isMobile}
                              accounts={accounts}
                              canEdit={canEdit}
                              emailSearch={search}
                              theme={theme}
                            />
                          </Box>
                        )}

                        {/* Right side - Filter Tags and Action Buttons */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: { xs: 'stretch', sm: 'center' },
                            gap: { xs: 1, sm: 1 },
                            justifyContent: { xs: 'stretch', md: 'flex-end' },
                            width: '100%'
                          }}
                        >
                          {/* Filter Tags Container */}
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              flexWrap: 'wrap',
                              width: { xs: '100%', sm: 'auto' }
                            }}
                          >
                            {/* LinkedIn Filter Tag */}
                            {linkedInFilterSelected && (
                              <Button
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  lineHeight: '16.38px',
                                  color: theme.palette.primary.main,
                                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                  '&:hover': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.2)
                                  },
                                  height: '40px',
                                  px: 2,
                                  minWidth: { sm: 'fit-content' }
                                }}
                                onClick={() => setLinkedInFilterSelected(false)}
                              >
                                LinkedIn
                                <Box
                                  sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    ml: 1
                                  }}
                                >
                                  <AiOutlineClose />
                                </Box>
                              </Button>
                            )}

                            {/* WhatsApp Filter Tag */}
                            {whatsAppFilterSelected && (
                              <Button
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  lineHeight: '16.38px',
                                  color: theme.palette.primary.main,
                                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                  '&:hover': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.2)
                                  },
                                  height: '40px',
                                  px: 2,
                                  width: { xs: '100%', sm: 'auto' },
                                  minWidth: { sm: 'fit-content' }
                                }}
                                onClick={() => setWhatsAppFilterSelected(false)}
                              >
                                WhatsApp
                                <Box
                                  sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    ml: 1
                                  }}
                                >
                                  <AiOutlineClose />
                                </Box>
                              </Button>
                            )}
                          </Box>

                          {/* Action Buttons Container */}
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1
                            }}
                          >
                            {/* Refresh Button */}
                            <RefreshButton
                              onClick={handleRefresh}
                            />

                            {/* Filter Button */}
                            {/* <Button
                              sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: { xs: '12px', md: '14px' },
                                fontWeight: 600,
                                lineHeight: '16.38px',
                                color: `${theme.palette.primary.primaryText}`,
                                backgroundColor: 'white',
                                '&:hover': {
                                  backgroundColor: 'white'
                                },
                                border: filter
                                  ? `1px solid ${theme.palette.primary.main}`
                                  : '1px solid #E4E4E5',
                                height: '34px',
                                px: 2,
                                minWidth: { sm: 'fit-content' }
                              }}
                              onClick={handleClick}
                            >
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  mr: 1
                                }}
                              >
                                <FilterIcon />
                              </Box>
                              Filter
                            </Button> */}
                          </Box>
                        </Box>
                      </Box>
                      {!bulkSettings && canEdit && (
                        <Box sx={{ display: { xs: 'none', md: 'block', width: '100%' } }}>
                          <BulkSettings
                            checkedAll={checkedAll}
                            handleChangeCheckedAll={handleChangeCheckedAll}
                            checkedAccounts={checkedAccounts}
                            setOpenBulkSettingDrawer={setOpenBulkSettingDrawer}
                            handleBulkDelete={handleBulkDelete}
                            setBulkSettings={setBulkSettings}
                            isMobile={isMobile}
                            canEdit={canEdit}
                            emailSearch={search}
                            theme={theme}
                          />
                        </Box>
                      )}

                  {isFetchingAllAccounts || (isAccountsLoading && !isLoadingMoreAccounts)
                    ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 10 }}>
                        <CircularProgress sx={{}} size={25} thickness={5} />
                        <Typography sx={{ fontSize: '16px', fontWeight: 600, color: `${theme.palette.primary.main}`, ml: 2 }}>
                          Loading...
                        </Typography>
                      </Box>
                    )
                    : (
                      <Grid container sx={{ mt: 2 }} spacing={2} columnSpacing={3}>
                        {/* {allLinkedAccounts?.length > 0 &&
                          allLinkedAccounts
                            ?.filter((account) => account.account_obj?.email?.toLowerCase().includes(search.toLowerCase()) || search === '')
                            ?.map((account, index) =>
                              <Grid
                                item
                                key={`${account._id}-${index}`}
                                xs={12}
                                sm={6}
                              >
                                <LinkedAccountBlock
                                  account={account}
                                  cardName={cardName}
                                  onDelete={handleDeleteLinkedAccount}
                                  deleteLoading={accountDeleteLoading}
                                  onReconnect={reconnectLinkedinModalToggle}
                                  reconnectLoading={accountReconnectLoading}
                                />
                              </Grid>
                            )}

                        {canEdit && (
                          <Grid item key={0} xs={6}>
                            <AddNewEmailBlock content="Add New Linkedin Account" onClick={() => navigate('/accounts/connect')} />
                          </Grid>
                        )} */}
                            {allLinkedAccounts?.length > 0
                              ? allLinkedAccounts
                                ?.filter(
                                  (account) =>
                                    account.account_obj?.email
                                      ?.toLowerCase()
                                      .includes(search.toLowerCase()) || search === ''
                                )
                                ?.map((account, index) => (
                                  <Grid
                                    item
                                    key={`${account._id}-${index}`}
                                    xs={12}
                                    sm={6}
                                    md={6}
                                    lg={4}
                                    sx={{ mb: 5 }}
                                  >
                                    <LinkedAccountBlock
                                      account={account}
                                      cardName={cardName}
                                      onDelete={handleDeleteLinkedAccount}
                                      deleteLoading={accountDeleteLoading}
                                      onReconnect={reconnectLinkedinModalToggle}
                                      reconnectLoading={accountReconnectLoading}
                                      setSelectedAccount={setSelectedAccount}
                                      setOpenManageLinkedinLimitsModal={setOpenManageLinkedinLimitsModal}
                                    />
                                  </Grid>
                                ))
                              : canEdit && !allLinkedAccounts?.length && (
                                <Grid item key={0} xs={6} sx={{ mb: 5 }}>
                                  <AddNewEmailBlock
                                    content='Add Your First Linkedin Account'
                                    onClick={() => navigate('/accounts/connect')}
                                  />
                                </Grid>
                              )}
                          </Grid>
                          )}
                      {/* isLoadingMoreAccounts && <CircularProgress sx={{ mt: 5 }} /> */}
                    </>
                    <Dialog
                      open={openManageLinkedinLimitsModal}
                      keepMounted
                      onClose={() => {
                        setOpenManageLinkedinLimitsModal(false)
                        resetLinkedinLimits()
                      }}
                      aria-describedby='alert-dialog-slide-description'
                      sx={{ zIndex: '9' }}
                    >
                      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography>
                          Manage Limits
                        </Typography>
                        <IconButton onClick={() => setShowLinkedinLimitsInfo(true)}>
                          <InfoOutlined />
                        </IconButton>
                      </DialogTitle>
                      <DialogContent>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell />
                              <TableCell>Daily</TableCell>
                              <TableCell>Weekly</TableCell>
                              <TableCell>Monthly</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            <TableRow>
                              <TableCell>Connection<br />Requests</TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='connectionRequests.daily'
                                  value={linkedinLimits?.connectionRequests?.daily ?? 20}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.connectionRequests.daily }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInRequestSentToday || 0) >= linkedinLimits?.connectionRequests?.daily
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInRequestSentToday || 0}/{linkedinLimits?.connectionRequests?.daily || 0}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='connectionRequests.weekly'
                                  value={linkedinLimits?.connectionRequests?.weekly ?? 100}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.connectionRequests.weekly }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInRequestSentPastWeek || 0) >= linkedinLimits?.connectionRequests?.weekly
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInRequestSentPastWeek || 0}/{linkedinLimits?.connectionRequests?.weekly || 0}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='connectionRequests.monthly'
                                  value={linkedinLimits?.connectionRequests?.monthly ?? 300}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.connectionRequests.monthly }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInRequestSentPastMonth || 0) >= linkedinLimits?.connectionRequests?.monthly
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInRequestSentPastMonth || 0}/{linkedinLimits?.connectionRequests?.monthly || 0}
                                </Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Messages</TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='messages.daily'
                                  value={linkedinLimits?.messages?.daily}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.messages.daily ?? 50 }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInMessageSentToday || 0) >= linkedinLimits?.messages?.daily
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInMessageSentToday || 0}/{linkedinLimits?.messages?.daily || 0}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='messages.weekly'
                                  value={linkedinLimits?.messages?.weekly ?? 200}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.messages.weekly }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInMessageSentPastWeek || 0) >= linkedinLimits?.messages?.weekly
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInMessageSentPastWeek || 0}/{linkedinLimits?.messages?.weekly || 0}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='messages.monthly'
                                  value={linkedinLimits?.messages?.monthly ?? 800}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.messages.monthly }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInMessageSentPastMonth || 0) >= linkedinLimits?.messages?.monthly
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInMessageSentPastMonth || 0}/{linkedinLimits?.messages?.monthly || 0}
                                </Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>InMail</TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='inMail.daily'
                                  value={linkedinLimits?.inMail?.daily ?? 10}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.inMail.daily }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInInMailSentToday || 0) >= linkedinLimits?.inMail?.daily
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInInMailSentToday || 0}/{linkedinLimits?.inMail?.daily || 0}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='inMail.weekly'
                                  value={linkedinLimits?.inMail?.weekly ?? 40}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.inMail.weekly }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInInMailSentPastWeek || 0) >= linkedinLimits?.inMail?.weekly
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInInMailSentPastWeek || 0}/{linkedinLimits?.inMail?.weekly || 0}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  type='number'
                                  name='inMail.monthly'
                                  value={linkedinLimits?.inMail?.monthly ?? 160}
                                  onChange={handleChangeLinkedinLimits}
                                  inputProps={{ max: LINKEDIN_LIMITS.inMail.monthly }}
                                  sx={{ width: '30px', textAlign: 'center', '& input': { textAlign: 'center' } }}
                                  variant='standard'
                                />
                                <Typography
                                  variant='caption'
                                  sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: (selectedAccount?.linkedInInMailSentPastMonth || 0) >= linkedinLimits?.inMail?.monthly
                                      ? 'error.main'
                                      : 'text.secondary'
                                  }}
                                >
                                  Used: {selectedAccount?.linkedInInMailSentPastMonth || 0}/{linkedinLimits?.inMail?.monthly || 0}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </DialogContent>
                      <DialogActions>
                        <Button
                          onClick={() => {
                            setSelectedAccount(null)
                            setOpenManageLinkedinLimitsModal(false)
                          }}
                        >
                          Cancel
                        </Button>
                        {updatinglinkedinLimits
                          ? (
                            <CircularProgress disableShrink size={30} />
                            )
                          : (
                            <Button
                              disabled={checkIfAnyValueIsZeroOrNull() || !isLimitChanged()}
                              onClick={() => {
                                handleUpdateLinkedinLimits()
                              }}
                            >Update
                            </Button>
                            )}
                      </DialogActions>
                    </Dialog>
                    <Dialog
                      open={openReconnectLinkedInAccountModal}
                      keepMounted
                      onClose={() => {
                        setOpenReconnectLinkedInAccountModal(false)
                        setReconnectLinkedinAccountEmail(null)
                      }}
                      aria-describedby='alert-dialog-slide-description'
                      sx={{ zIndex: '10' }}
                    >
                      <DialogTitle>Reconnect Your LinkedIn Account</DialogTitle>
                      <DialogContent>
                        {/* <DialogContentText id='alert-dialog-slide-description'>
                      Reconnect your Linkedin Account
                    </DialogContentText> */}
                    <TextField
                      // autoFocus
                      // required
                      margin='dense'
                      fullWidth
                      variant='standard'
                      value={reconnectLinkedinAccountEmail}
                      disabled
                    />
                    {/* <TextField
                      autoFocus
                      required
                      margin='dense'
                      label='LinkedIn Password'
                      type='password'
                      fullWidth
                      variant='standard'
                      value={reconnectLinkedinAccountPassword}
                      onChange={(e) => setReconnectLinkedinAccountPassword(e.target.value)}
                    /> */}
                        <div id='captcha-frame' />
                      </DialogContent>
                      <DialogActions>
                        <Button
                          onClick={() => {
                            setOpenReconnectLinkedInAccountModal(false)
                            setReconnectLinkedinAccountEmail(null)
                          }}
                        >
                          Cancel
                        </Button>
                        {accountReconnectLoading
                          ? (
                            <CircularProgress disableShrink size={30} />
                            )
                          : (
                            <Button onClick={() => handleReconnectLinkedAccount(accountIdToReconnect)}>
                              Reconnect
                            </Button>
                            )}
                      </DialogActions>
                    </Dialog>
                    <Dialog
                      open={showLinkedinLimitsInfo}
                      keepMounted
                      onClose={() => setShowLinkedinLimitsInfo(false)}
                      aria-labelledby='linkedin-limits-dialog-title'
                      aria-describedby='linkedin-limits-dialog-description'
                      maxWidth='sm'
                      fullWidth
                      sx={{
                        zIndex: 10,
                        '& .MuiDialog-paper': {
                          m: { xs: 2, sm: 3 },
                          maxHeight: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' }
                        }
                      }}
                    >
                      <DialogTitle
                        id='linkedin-limits-dialog-title'
                        sx={{
                          pb: { xs: 1, sm: 1.5 },
                          pt: { xs: 2, sm: 3 },
                          px: { xs: 2, sm: 3 },
                          fontSize: { xs: '1.1rem', sm: '1.25rem' }
                        }}
                      >
                        LinkedIn Connection Limits
                      </DialogTitle>
                      <DialogContent sx={{
                        pt: { xs: 1, sm: 1 },
                        px: { xs: 2, sm: 3 },
                        pb: { xs: 2, sm: 2 }
                      }}
                      >
                        <Box id='linkedin-limits-dialog-description'>
                          {/* Paid Account Section */}
                          <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                            <Chip
                              label='Paid Account'
                              size='small'
                              color='primary'
                              sx={{
                                mb: 1,
                                fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                                height: { xs: 24, sm: 28 }
                              }}
                            />
                            <Typography
                              variant='body2'
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 0.5,
                                fontSize: { xs: '0.813rem', sm: '0.875rem' },
                                gap: 1,
                                flexWrap: { xs: 'wrap', sm: 'nowrap' }
                              }}
                            >
                              <span>Daily:</span>
                              <strong style={{ textAlign: 'right' }}>80-100 invitations</strong>
                            </Typography>
                            <Typography
                              variant='body2'
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: { xs: '0.813rem', sm: '0.875rem' },
                                gap: 1,
                                flexWrap: { xs: 'wrap', sm: 'nowrap' }
                              }}
                            >
                              <span>Weekly:</span>
                              <strong style={{ textAlign: 'right' }}>~200 invitations (300 char)</strong>
                            </Typography>
                          </Box>

                          <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />

                          {/* Free Account Section */}
                          <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                            <Chip
                              label='Free Account'
                              size='small'
                              color='default'
                              sx={{
                                mb: 1,
                                fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                                height: { xs: 24, sm: 28 }
                              }}
                            />
                            <Typography
                              variant='body2'
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 0.5,
                                fontSize: { xs: '0.813rem', sm: '0.875rem' },
                                gap: 1,
                                flexWrap: { xs: 'wrap', sm: 'nowrap' }
                              }}
                            >
                              <span>With note:</span>
                              <strong style={{ textAlign: 'right' }}>~15/week (200 chars)</strong>
                            </Typography>
                            <Typography
                              variant='body2'
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: { xs: '0.813rem', sm: '0.875rem' },
                                gap: 1,
                                flexWrap: { xs: 'wrap', sm: 'nowrap' }
                              }}
                            >
                              <span>Without note:</span>
                              <strong style={{ textAlign: 'right' }}>~150/week</strong>
                            </Typography>
                          </Box>

                          <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />

                          {/* New/Inactive Account Section */}
                          <Box>
                            <Chip
                              label='New/Inactive Account'
                              size='small'
                              color='warning'
                              sx={{
                                mb: 1,
                                fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                                height: { xs: 24, sm: 28 }
                              }}
                            />
                            <Typography
                              variant='body2'
                              color='text.secondary'
                              sx={{
                                fontSize: { xs: '0.813rem', sm: '0.875rem' },
                                lineHeight: { xs: 1.5, sm: 1.57 }
                              }}
                            >
                              Start with low quantities and gradually increase. Accounts with &lt;150 connections may have severe limitations.
                            </Typography>
                          </Box>
                        </Box>
                      </DialogContent>
                      <DialogActions sx={{
                        px: { xs: 2, sm: 3 },
                        py: { xs: 1.5, sm: 2 }
                      }}
                      >
                        <Button
                          onClick={() => setShowLinkedinLimitsInfo(false)}
                          sx={{
                            fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                            px: { xs: 2, sm: 3 }
                          }}
                        >
                          Close
                        </Button>
                      </DialogActions>
                    </Dialog>
                  </CustomTabPanel>
                </Box>
          )}
          {/* Pagination */}
          {panelValue === 0 && Math.ceil(emailTotal / emailLimit) > 0 && (
            <Box sx={{
              height: '100%',
              width: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              position: 'sticky',
              bottom: 0
            }}
            >
              <Box
                item
                xs={12}
                sx={{
                  width: '100%',
                  display: 'absolute',
                  bottom: '0px',
                  mt: '1rem',
                  p: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: '12px',
                  backgroundColor: (theme) => theme.palette.background.paper,
                  boxShadow: '0px -2px 8px rgba(0, 0, 0, 0.05)'
                }}
              >
                <Pagination
                  page={emailPage}
                  setPage={setEmailPage}
                  total={emailTotal}
                  length={accounts?.length}
                  limit={emailLimit}
                  handleLimitChange={handleEmailLimitChange}
                />
              </Box>
            </Box>
          )}
          {panelValue === 1 && Math.ceil(linkedinTotal / linkedinLimit) > 0 && (
            <Box sx={{
              height: '100%',
              width: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              position: 'sticky',
              bottom: 0
            }}
            >
              <Box
                item
                xs={12}
                sx={{
                  width: '100%',
                  display: 'absolute',
                  bottom: '0px',
                  mt: '1rem',
                  p: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: '12px',
                  backgroundColor: (theme) => theme.palette.background.paper,
                  boxShadow: '0px -2px 8px rgba(0, 0, 0, 0.05)'
                }}
              >
                <Pagination
                  page={linkedinPage}
                  setPage={setLinkedinPage}
                  total={linkedinTotal}
                  length={allLinkedAccounts?.length}
                  limit={linkedinLimit}
                  handleLimitChange={handleLinkedinLimitChange}
                />
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      <div>
        {accounts &&
          accounts.map(
            (account) =>
              account._id === blockClickedID && (
                <Dialog
                  fullWidth
                  disableEnforceFocus
                  fullScreen={isMobile}
                  maxWidth='md'
                  key={account._id}
                  anchor={anchor}
                  open={state[anchor]}
                  onClose={toggleDrawer(false)}
                  sx={{
                    backgroundColor: 'rgba(4, 4, 30, 0.5)',
                    '& .MuiDialog-paper': {
                      height: '100%',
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
                    }
                  }}
                >
                  <EmailDrawer
                    account={account}
                    onClose={toggleDrawer(false)}
                    tabValue={tabValue}
                  />
                </Dialog>
              )
          )}
      </div>
      <Drawer
        anchor='right'
        open={openBulkSettingDrawer}
        onClose={() => setOpenBulkSettingDrawer(false)}
      >
        <BulkSettingEmailDrawer
          accountIds={checkedAccounts}
          onClose={() => setOpenBulkSettingDrawer(false)}
          offset={offset * (emailPage - 1)}
          limit={emailLimit}
          search={search}
        />
      </Drawer>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        sx={{ mt: 0.5 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            p: 1,
            width: '260px'
          }}
        >
          {filterButtons(theme, panelValue).map((item, i) => {
            return (
              <Button
                key={i}
                fullWidth
                sx={{
                  py: 1,
                  px: 1,
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  color: '#101828',
                  fontSize: '13px',
                  backgroundColor: filter?.name === item.name && '#F2F4F6'
                }}
                onClick={() => {
                  setLinkedInFilterSelected(false)
                  setWhatsAppFilterSelected(false)
                  setFilter(item)
                  setTagFilter(null)
                  setEmailPage(1)
                  setLinkedinPage(1)
                  handleClose()
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                  {item.icon(filter?.name === item.name)}
                  <Typography
                    sx={{
                      color: filter?.name === item.name ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`,
                      fontSize: '13px',
                      fontWeight: 700,
                      linHeight: '16px',
                      letterSpacing: '0px',
                      ml: 2
                    }}
                  >
                    {item.name}
                  </Typography>
                </Box>
              </Button>
            )
          })}

          {/* Tag Filter Options */}
          {panelValue === 0 && allTags.length > 0 && (
            <>
              <Box
                sx={{
                  width: '100%',
                  height: '1px',
                  backgroundColor: '#E4E4E5',
                  my: 1
                }}
              />
              <Typography
                sx={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#6B7280',
                  px: 1,
                  py: 0.5,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Filter by Tags
              </Typography>
              {allTags.map((tag, i) => (
                <Button
                  key={`tag-${i}`}
                  fullWidth
                  sx={{
                    py: 1,
                    px: 1,
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    color: '#101828',
                    fontSize: '13px',
                    backgroundColor: tagFilter?.label === tag.label && '#F2F4F6'
                  }}
                  onClick={() => {
                    setLinkedInFilterSelected(false)
                    setWhatsAppFilterSelected(false)
                    setFilter(null)
                    setTagFilter(tag)
                    setEmailPage(1)
                    setLinkedinPage(1)
                    handleClose()
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                    <FaTags
                      style={{
                        color: tagFilter?.label === tag.label
                          ? theme.palette.primary.main
                          : theme.palette.primary.primaryText,
                        marginRight: '8px'
                      }}
                      fontSize='small'
                    />
                    <Typography
                      sx={{
                        color:
                          tagFilter?.label === tag.label
                            ? `${theme.palette.primary.main}`
                            : `${theme.palette.primary.primaryText}`,
                        fontSize: '13px',
                        fontWeight: 700,
                        linHeight: '16px',
                        letterSpacing: '0px',
                        ml: 1
                      }}
                    >
                      {tag.label}
                    </Typography>
                  </Box>
                </Button>
              ))}
            </>
          )}
          {panelValue !== 0 && (
            <>
              <Button
                fullWidth
                sx={{
                  py: 1,
                  px: 1,

                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  color: '#101828',
                  fontSize: '13px'
                }}
                onClick={() => {
                  setLinkedInFilterSelected(true)
                  setWhatsAppFilterSelected(false)
                  handleClose()
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                  <LinkedIn sx={{ color: `${theme.palette.primary.primaryText}` }} />
                  <Typography
                    sx={{
                      color: `${theme.palette.primary.primaryText}`,
                      fontSize: '13px',
                      fontWeight: 700,
                      linHeight: '16px',
                      letterSpacing: '0px',
                      ml: 2
                    }}
                  >
                    LinkedIn
                  </Typography>
                </Box>
              </Button>
              <Button
                fullWidth
                sx={{
                  py: 1,
                  px: 1,

                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  color: '#101828',
                  fontSize: '13px'
                }}
                onClick={() => {
                  setWhatsAppFilterSelected(true)
                  setLinkedInFilterSelected(false)
                  handleClose()
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                  <WhatsAppIcon sx={{ color: `${theme.palette.primary.primaryText}` }} />
                  <Typography
                    sx={{
                      color: `${theme.palette.primary.primaryText}`,
                      fontSize: '13px',
                      fontWeight: 700,
                      linHeight: '16px',
                      letterSpacing: '0px',
                      ml: 2
                    }}
                  >
                    WhatsApp
                  </Typography>
                </Box>
              </Button>
            </>
          )}
        </Box>
      </Popover>
      <RemoveAccountDialog
        open={confirmDialogOpen}
        onClick={handleConfirmDialogSubmit}
        onClose={() => setConfirmDialogOpen(false)}
      />
    </>
  )
}
export default Page
