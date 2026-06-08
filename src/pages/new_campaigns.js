import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Typography,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  CircularProgress,
  useTheme,
  Popover
} from '@mui/material'
import { Refresh, KeyboardArrowDown } from '@mui/icons-material'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
} from 'chart.js'
import { FilterIcon } from 'src/assets/general/FilterIcon'
import { useGetMeAndWorkspaceQuery } from 'src/services/user-service'
import { EACloseIcon } from 'src/assets/emailAccounts/EACloseIcon'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { EDSCancelIconBlue } from 'src/assets/emailAccounts/emailDrawer/EDSettingsTab/EDSCancelIcon'
import { ArrowRightLong } from 'src/assets/general/ArrowRightLong'
import CampaignBlockNew from 'src/components/campaigns/campaignBlockNew'
import { useGetCampaignsPaginationMutation, useCreateCampaignMutation } from 'src/services/campaign-service'
import { useSelector } from 'react-redux'
import { useAuth } from 'src/auth/auth'
import toast from 'react-hot-toast'
import { useGetCustomAttributesQuery } from 'src/services/intercom-service'
import AddNewCampaignBlock from 'src/components/campaigns/addNewCampaignBlock'
import Pagination from 'src/components/Pagination'
import NewNotificationSearchAdd from 'src/components/newNotificationSearchAdd'
import { timezoneArray } from 'src/assets/data.js'
import { PlayIcon } from 'src/assets/general/PlayIcon'
import { DraftIcon } from 'src/assets/general/DraftIcon'
import { PauseIcon } from 'src/assets/general/PauseIcon'
import { CompletedIcon } from 'src/assets/general/CompletedIcon'
import { ErrorIcon } from 'src/assets/general/ErrorIcon'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
)
const filterButtons = (theme) => [
  {
    name: 'Active Status',
    value: 'active',
    icon: (active) => <PlayIcon color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} />
  },
  {
    name: 'In Draft',
    value: 'draft',
    icon: (active) => <DraftIcon color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} />
  },
  {
    name: 'On Pause',
    value: 'paused',
    icon: (active) => <PauseIcon color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} />
  },
  {
    name: 'Error Detected',
    value: 'error',
    icon: (active) => <ErrorIcon color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} />
  },
  {
    name: 'Completed',
    value: 'completed',
    icon: (active) => <CompletedIcon color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} />
  },
  {
    name: 'Limits Exhausted',
    value: 'exhausted',
    icon: (active) => <WarningAmberIcon sx={{ color: active ? theme.palette.primary.main : theme.palette.primary.primaryText }} />
  }
]

const sortButtons = [
  {
    name: 'Sort by Name',
    value: 'name'
  },
  {
    name: 'Sort by Date Created',
    value: '-createdAt'
  }
]

export default function CampaignDashboard () {
  const [anchorEl, setAnchorEl] = useState(null)
  const [openAddCampaignDialog, setOpenAddCampaignDialog] = useState(false)
  const [campaign, setCampaign] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(null)
  const [sort, setSort] = useState(sortButtons[1].value)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [campaignChange, setCampaignChange] = useState(false)
  const [getCampaigns] = useGetCampaignsPaginationMutation()
  const offset = campaign.length
  const [refresh, setRefresh] = useState(false)
  const [campaignCreate, setCampaignCreate] = useState(true)
  const [workspaceId, setWorkspaceId] = useState()
  const workspace = useSelector((state) => state.workspace)
  const userData = useSelector((state) => state.user)
  const [isCampaignsLoading, setIsCampaignsLoading] = useState(false)
  const { canEdit } = useAuth()
  const [createCampaign] = useCreateCampaignMutation()
  const [isLoadingMoreCampaign] = useState(false)
  const [anchorEl3, setAnchorEl3] = useState(null)
  const open3 = Boolean(anchorEl3)
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const { refetch } = useGetCustomAttributesQuery(undefined, {
    skip: userData.isWhiteLabelUser
  })
  const open = Boolean(anchorEl)
  const id = open ? 'simple-popover' : undefined

  const handleClickSort = (event) => {
    setSort(event.target.getAttribute('data-value') ? event.target.getAttribute('data-value') : sort)
  }
  useEffect(() => {
    if (page === 1 && workspaceId) {
      setCampaignCreate(false)
      setCampaignChange(false)
      setIsCampaignsLoading(true)
      const timer = setTimeout(async () => {
        setIsCampaignsLoading(true)
        const { docs, totalDocs } = await getCampaigns({
          search,
          filter: filter?.value,
          sortBy: sort,
          limit,
          zone: userTimezone,
          workspaceId
        }).unwrap()
        setTotal(totalDocs)
        window.Intercom('update', {
          campaigns_created: totalDocs
        })
        setCampaign(docs)
        setIsCampaignsLoading(false)
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [search, filter, sort, campaignChange, campaignCreate, getCampaigns, page, limit, refresh, workspaceId])

  const onCampaignChange = (campaignId, updatedData) => {
    if (campaignId && updatedData) {
      setCampaign((prevCampaign) => prevCampaign.map((camp) =>
        camp.id === campaignId ? { ...camp, ...updatedData } : camp
      )
      )
    } else {
      // fallback to full re-fetch for other operations
      setCampaignChange(true)
    }
  }
  const getUserTimezone = (isOffset) => {
    const userTimezone = 'America/New_York'
    const defaultTimeZone = 'America/New_York (GMT-05:00)'
    return isOffset ? defaultTimeZone : userTimezone
  }
  const handleLimitChange = (event) => {
    setLimit(event.target.value)
    setPage(1)
  }
  useEffect(() => {
    if (offset < total && page > 1 && workspaceId) {
      const timer = setTimeout(async () => {
        setIsCampaignsLoading(true)
        const { docs, totalDocs } = await getCampaigns({
          search,
          filter: filter?.value,
          sortBy: sort,
          offset: offset * (page - 1),
          limit,
          zone: userTimezone,
          workspaceId
        }).unwrap()
        setTotal(totalDocs)
        setCampaign(docs)
        setIsCampaignsLoading(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [page, search, filter, sort, refresh, workspaceId])

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setPage(1)
  }

  const handleSelectFilter = (filter) => {
    setFilter(filter)
    setPage(1)
  }

  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])

  const formik = useFormik({
    initialValues: {
      name: 'Your Campaign Title'
    },
    validationSchema: Yup.object({
      name: Yup.string().max(255).required('Name is required')
    }),
    onSubmit: async (values, helpers) => {
      try {
        const trimmedName = values.name.trim()
        if (!trimmedName) {
          helpers.setFieldError('name', 'Campaign Name is required')
          setOpenAddCampaignDialog(true)
          return
        }
        values.name = trimmedName
        values.tzFormat = getUserTimezone(true)
        values.tz = getUserTimezone(false)
        values.workspaceId = workspaceId
        const { message } = await createCampaign(values).unwrap()
        if (!userData?.isWhiteLabelUser) refetch()
        if (message === 'Campaign with same name already exist') {
          helpers.setFieldError('name', message)
          setOpenAddCampaignDialog(true)
        } else {
          toast.success(message)
          setOpenAddCampaignDialog(false)
          setCampaignCreate(true)
          formik.setFieldValue('name', 'Your Campaign Title')
          window.Intercom('trackEvent', 'Campaign created')
        }
      } catch (err) {
        helpers.setErrors({ submit: err.data.error.message })
        toast.error(err.data.error.message)
        setOpenAddCampaignDialog(true)
      }
    }
  })

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleRefresh = () => {
    setRefresh(!refresh)
  }

  const handleWorkspaceChange = (newWorkspace) => {
  }
  const handleCloseAddDialog = () => {
    setOpenAddCampaignDialog(false)
  }
  const { data } = useGetMeAndWorkspaceQuery()
  const title =
    data?.workspace?.enterprise && data?.workspace?.campaign?.uiForCampaign
      ? 'Campaigns'
      : 'Campaigns'
  const theme = useTheme()

  const handleClickOpenAddDialog = () => {
    setOpenAddCampaignDialog(true)
  }

  const handleClick3 = (event) => {
    setAnchorEl3(event.currentTarget)
  }
  const handleClose3 = () => {
    setAnchorEl3(null)
  }

  function getLabelFromValue (value) {
    const timezone = timezoneArray.find(item => item.value.startsWith(value))
    return timezone ? timezone.label.split(' ')[1] : 'Label not found'
  }
  return (
    <>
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
              alignItems: { xs: 'flex-start', sm: 'center' },
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 2, sm: 1 },
              pb: 2
            }}
          >
            <Box sx={{ order: { xs: 0, sm: 0 }, alignSelf: 'flex-start' }}>
              <HeaderWithPopoverUpdated
                title={title}
                onWorkspaceChange={handleWorkspaceChange}
                selectedTimeline={data?.workspace}
              />
            </Box>

            {workspace?.enterprise && !workspace?.campaign?.uiForCampaign && (
              <Typography
                sx={{
                  fontSize: { xs: '14px', sm: '15px' },
                  fontWeight: 700,
                  lineHeight: '16.38px',
                  color: theme.palette.primary.main,
                  textAlign: { xs: 'center', sm: 'left' },
                  mt: { xs: 1, sm: 0 },
                  order: { xs: 2, sm: 1 }
                }}
              >
                Purchase the Campaign UI Plan to manage your campaign process effectively.
              </Typography>
            )}

            {workspace._id &&
              ((workspace?.campaign?.uiForCampaign && workspace?.enterprise) || !workspace?.enterprise) && (
                <Box
                  sx={{
                    display: { xs: 'grid', sm: 'flex' },
                    gridTemplateColumns: { xs: '1fr 1fr' },
                    gridTemplateRows: { xs: 'auto auto' },
                    // Tablet/Desktop: Flex
                    flexDirection: { sm: 'row' },
                    alignItems: { sm: 'stretch' },
                    gap: { xs: 1, sm: 0.5, md: 1 },
                    width: { xs: '100%', sm: 'auto' },
                    order: { xs: 1, sm: 2 },
                    flexShrink: { sm: 0 }, // Don't shrink on larger screens
                    minWidth: { sm: 'auto', md: 'fit-content' } // Allow natural width on large screens
                  }}
                >
                  {/* Filters Button */}
                  <Button
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: { xs: '12px', sm: '13px', md: '14px', lg: '15px' },
                      fontWeight: 600,
                      color: theme.palette.primary.primaryText,
                      backgroundColor: 'white',
                      border: filter
                        ? `1px solid ${theme.palette.primary.main}`
                        : '1px solid #E4E4E5',
                      '&:hover': {
                        backgroundColor: '#f5f5f5',
                        borderColor: theme.palette.primary.main
                      },
                      px: { xs: 0.5, sm: 1, md: 1.5, lg: 2 },
                      height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' },
                      minWidth: { xs: 0, sm: 'auto', md: 'auto', lg: '100px' },
                      textTransform: 'none',
                      borderRadius: 1,
                      // Grid positioning for mobile
                      gridColumn: { xs: '1 / 2' },
                      gridRow: { xs: '1 / 2' }
                    }}
                    onClick={(e) => {
                      filter ? handleSelectFilter(null) : handleClick(e)
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <FilterIcon fontSize='small' />
                      <Box
                        component='span'
                        sx={{
                          display: { xs: 'none', sm: 'inline' },
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Filters
                      </Box>
                      {filter && (
                        <Box
                          sx={{
                            backgroundColor: theme.palette.primary.main,
                            color: '#fff',
                            borderRadius: '10px',
                            fontSize: '10px',
                            fontWeight: 600,
                            minWidth: '16px',
                            height: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            px: '4px'
                          }}
                        >
                          1
                        </Box>
                      )}
                    </Box>
                  </Button>

                  {/* Sort Select */}
                  <Select
                    value={sort}
                    size='small'
                    sx={{
                      backgroundColor: '#fff',
                      '& .MuiSelect-select': {
                        py: { xs: 0.5, sm: 0.3, md: 0.5 },
                        fontSize: { xs: '12px', sm: '13px', md: '14px', lg: '15px' },
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      },
                      color: theme.palette.primary.primaryText,
                      height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' },
                      minWidth: { xs: 0, sm: 'auto', md: 'auto', lg: '140px' },
                      border: '1px solid #e0e0e0',
                      borderRadius: 1,
                      '&:hover': {
                        borderColor: '#bdbdbd'
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none'
                      },
                      '& .MuiSelect-icon': {
                        color: theme.palette.primary.primaryText
                      },
                      fontWeight: 600,
                      // Grid positioning for mobile
                      gridColumn: { xs: '2 / 3' },
                      gridRow: { xs: '1 / 2' }
                    }}
                    endIcon={<KeyboardArrowDown fontSize='small' />}
                    onClick={handleClickSort}
                  >
                    {sortButtons.map((item) => (
                      <MenuItem
                        key={item.value}
                        value={item.value}
                        sx={{
                          color: theme.palette.primary.primaryText,
                          '&:hover': {
                            backgroundColor: '#f5f5f5'
                          },
                          fontSize: { xs: '12px', sm: '13px', md: '14px', lg: '15px' },
                          fontWeight: 600
                        }}
                      >
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>

                  {/* Timezone Select */}
                  <Select
                    value='karachi'
                    size='small'
                    sx={{
                      backgroundColor: '#fff',
                      '& .MuiSelect-select': {
                        py: { xs: 0.5, sm: 0.3, md: 0.5 },
                        fontSize: { xs: '12px', sm: '13px', md: '14px', lg: '15px' },
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      },
                      color: theme.palette.primary.primaryText,
                      height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' },
                      minWidth: { xs: 0, sm: 'auto', md: 'auto', lg: '160px' },
                      border: '1px solid #e0e0e0',
                      borderRadius: 1,
                      '&:hover': {
                        borderColor: '#bdbdbd'
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none'
                      },
                      '& .MuiSelect-icon': {
                        color: theme.palette.primary.primaryText
                      },
                      fontWeight: 600,
                      // Grid positioning for mobile
                      gridColumn: { xs: '1 / 2' },
                      gridRow: { xs: '2 / 3' }
                    }}
                    endIcon={<KeyboardArrowDown fontSize='small' />}
                  >
                    <MenuItem value='karachi'>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box
                          component='span'
                          sx={{
                            display: { xs: 'none', sm: 'none', md: 'inline' },
                            whiteSpace: 'nowrap'
                          }}
                        >
                          Timezone:
                        </Box>
                        <Box component='span' sx={{ whiteSpace: 'nowrap' }}>
                          {getLabelFromValue(workspace?.timezone?.split(' ')[0])}
                        </Box>
                      </Box>
                    </MenuItem>
                  </Select>

                  {/* Refresh Button */}
                  <Button
                    startIcon={<Refresh fontSize='small' />}
                    size='small'
                    sx={{
                      backgroundColor: 'white',
                      border: '1px solid #e0e0e0',
                      borderRadius: 1,
                      textTransform: 'none',
                      color: theme.palette.primary.primaryText,
                      height: { xs: '40px', sm: '34px', md: '38px', lg: '35px' },
                      minWidth: { xs: 0, sm: 'auto', md: 'auto', lg: '100px' },
                      '&:hover': {
                        borderColor: '#bdbdbd',
                        backgroundColor: '#f5f5f5'
                      },
                      fontSize: { xs: '12px', sm: '13px', md: '14px', lg: '15px' },
                      fontWeight: 600,
                      px: { xs: 0.5, sm: 1, md: 1.5, lg: 2 },
                      // Grid positioning for mobile
                      gridColumn: { xs: '2 / 3' },
                      gridRow: { xs: '2 / 3' }
                    }}
                    onClick={handleRefresh}
                  >
                    <Box
                      component='span'
                      sx={{
                        display: { xs: 'none', sm: 'inline' },
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Refresh
                    </Box>
                  </Button>
                </Box>
            )}
          </Box>

          {/* </Box> */}

          {workspace._id && ((workspace?.campaign?.uiForCampaign && workspace?.enterprise) || !workspace?.enterprise) && (

            <>
              {/* Search and Create Campaign Section */}
              <NewNotificationSearchAdd
                handleNotificationClick={handleClick3}
                handleSearch={handleSearchChange}
                handleAdd={handleClickOpenAddDialog}
                canEdit={canEdit}
              />
              {/* Campaign Cards Grid */}
              {isCampaignsLoading && !isLoadingMoreCampaign
                ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 10 }}>
                    <CircularProgress size={25} thickness={5} />
                    <Typography sx={{ fontSize: '16px', fontWeight: 600, color: `${theme.palette.primary.main}`, ml: 2 }}>
                      Loading...
                    </Typography>
                  </Box>
                  )
                : (
                  <Grid container sx={{ mt: 1 }} spacing={3}>
                    {campaign?.map((campaign) => {
                      return (
                        <Grid item key={campaign._id} xs={12} sm={6} md={6} lg={6} xl={4}>
                          <CampaignBlockNew campaign={campaign} onCampaignChange={onCampaignChange} canEdit={canEdit} />
                        </Grid>
                      )
                    })}
                    {canEdit && !campaign.length && (
                      <Grid item key={0} xs={12} sm={6} md={4}>
                        <AddNewCampaignBlock onClick={handleClickOpenAddDialog} />
                      </Grid>
                    )}
                    {/* {Math.ceil(total / limit) > 0 && (
                      <Grid
                        item
                        xs={12}
                        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        <Pagination
                          page={page}
                          setPage={setPage}
                          total={total}
                          length={campaign?.length}
                          limit={limit}
                          handleLimitChange={handleLimitChange}
                        />
                      </Grid>
                    )} */}
                  </Grid>
                  )}
            </>)}

          {Math.ceil(total / limit) > 0 && (
            <Box sx={{
              height: '100%',
              width: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              position: 'sticky',
              bottom: 0,
              mt: '1rem'
            }}
            >
              <Box
                item
                xs={12}
                sx={{
                  width: '100%',
                  p: 1,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: '12px',
                  backgroundColor: (theme) => theme.palette.background.paper,
                  boxShadow: '0px -2px 8px rgba(0, 0, 0, 0.05)'
                }}
              >
                <Pagination
                  page={page}
                  setPage={setPage}
                  total={total}
                  length={campaign?.length}
                  limit={limit}
                  handleLimitChange={handleLimitChange}
                />
              </Box>
            </Box>
          )}

        </Box>

      </Box>

      <Dialog
        open={openAddCampaignDialog}
        onClose={handleCloseAddDialog}
        fullWidth
        maxWidth='sm'
        sx={{ backgroundColor: 'rgba(4, 4, 30, 0.5)' }}
      >
        <DialogTitle>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              width: '100%'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                flexDirection: 'column'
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
                Let's launch a fresh campaign! 🔥
              </Typography>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '20px',
                  color: '#8181B0'
                }}
              >
                What name do you have in mind?
              </Typography>
            </Box>
            <IconButton
              sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              onClick={handleCloseAddDialog}
            >
              <EACloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <form noValidate onSubmit={formik.handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              placeholder='Enter campaign name'
              variant='outlined'
              defaultValue='Your Campaign Title'
              sx={{
                width: '100%',
                height: 40,
                backgroundColor: 'white',
                '& div': { pl: 0.3 },
                '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                '& div input': {
                  py: 2,
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '16px',
                  letterSpacing: '0em',
                  '&::placeholder': {
                    color: 'rgba(40, 40, 123, 0.5)'
                  }
                },
                mt: 0,
                mb: 6
              }}
              error={!!(formik.touched.name && formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              name='name'
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.name}
            />
            {formik.errors.submit && (
              <Typography
                color='error'
                sx={{ mt: 3, textAlign: 'center', width: '100%' }}
                variant='body2'
              >
                {formik.errors.submit}
              </Typography>
            )}
            {formik.isSubmitting
              ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 10 }}>
                  <CircularProgress size={25} thickness={5} />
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
                <Grid container columnSpacing={2}>
                  <Grid item xs={6}>
                    <Button
                      fullWidth
                      variant='outlined'
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: '14px',
                        fontWeight: 700,
                        lineHeight: '14px',
                        py: 1.5
                      }}
                      onClick={handleCloseAddDialog}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          mr: 1
                        }}
                      >
                        <EDSCancelIconBlue />
                      </Box>
                      Cancel
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <Button
                      fullWidth
                      variant='contained'
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: '14px',
                        fontWeight: 700,
                        lineHeight: '14px',
                        py: 1.5
                      }}
                      disabled={!formik.isValid}
                      type='submit'
                    >
                      <>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            mr: 1
                          }}
                        >
                          <ArrowRightLong />
                        </Box>
                        Continue
                      </>
                    </Button>
                  </Grid>
                </Grid>
                )}
          </DialogContent>
        </form>
      </Dialog>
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
            width: '200px'
          }}
        >
          {filterButtons(theme).map((item, i) => {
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
                  setFilter(item)
                  setPage(1)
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
    </>
  )
}
