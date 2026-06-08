import { useEffect, useState } from 'react'
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  Card,
  CardActions,
  CardContent,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  Divider
} from '@mui/material'
import {
  CheckCircleOutline,
  Close,
  Delete,
  DoNotDisturbAlt,
  DraftsOutlined,
  DriveFileMove,
  ErrorOutline,
  MarkEmailReadOutlined,
  PersonOutline,
  SendOutlined,
  ContactMailOutlined,
  CancelScheduleSendOutlined,
  PersonAddAlt1Outlined,
  PersonAddDisabledOutlined,
  LibraryAddCheckOutlined
} from '@mui/icons-material'
import AddIcon from '@mui/icons-material/Add'
import { Total } from 'src/assets/campaignDetailsLeads/Total'
import { Completed } from 'src/assets/campaignDetailsLeads/Completed'
import { Unsubscribed } from 'src/assets/campaignDetailsLeads/Unsubscribed'
import { Bounced } from 'src/assets/campaignDetailsLeads/Bounced'
import { FilterIcon } from 'src/assets/general/FilterIcon'
import { SBSearch } from 'src/assets/sidebar/SBSearch'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { AllCheckboxCustomIcon } from 'src/assets/general/AllCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { EACloseIcon } from 'src/assets/emailAccounts/EACloseIcon'
import { BulkUploadIcon } from 'src/assets/campaignDetailsLeads/BulkUploadIcon'
import { ImportLeadFinderIcon } from 'src/assets/campaignDetailsLeads/ImportLeadFinderIcon'
import { ManualEmailIcon } from 'src/assets/campaignDetailsLeads/ManualEmailIcon'
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize'
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined'
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid'
import Person2OutlinedIcon from '@mui/icons-material/Person2Outlined'
import { Google } from 'src/assets/Google'
import { ArrowLeftIconBlue } from 'src/assets/emailAccounts/connect/ArrowLeftIconBlue'
import { ArrowRight } from 'src/assets/general/ArrowRight'
import { useNavigate } from 'react-router-dom'
import {
  useDeleteLeadsMutation,
  useGetLeadsQuery,
  useMoveToCampaignMutation,
  useUpdateLeadMutation
} from 'src/services/leads-service'
import GoogleSheetImport from './GoogleSheetImport.js'
import ManualImport from './ManualImport.js'
import CsvImport from './CsvImport.js'
import {
  useGetLeadsMutation,
  useLazyGetCampaignNamesQuery,
  useGetAllLabelsQuery
} from 'src/services/campaign-service.js'
import { toast } from 'react-hot-toast'
import _ from 'lodash'
import { downloadCsvLeads } from 'src/utils/util.js'
import { AiOutlineClose } from 'react-icons/ai'
import Pagination from '../Pagination.js'
import DeleteDialog from '@components/DeleteDialog.js'

const scrollBarStyle = {
  // width
  '&::-webkit-scrollbar': {
    width: '10px',
    height: '10px',
    borderLeft: '1px solid #E4E4E5',
    backgroundColor: '#F2F4F6'
  },

  // Track
  '&::-webkit-scrollbar-track': {
    borderRadius: '60px'
  },

  // /* Handle */
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: '#E4E4E5',
    borderRadius: '10px',
    border: '2px solid rgba(0, 0, 0, 0)',
    backgroundClip: 'padding-box'
  },

  // /* Handle on hover */
  '&::-webkit-scrollbar-thumb:hover': {
    backgroundColor: '#d5d5d5'
  }
}

const filterButtons = (theme) => [
  {
    name: 'Open',
    value: 'open',
    icon: (active) => <DraftsOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Contacted',
    value: 'contacted',
    icon: (active) => <MarkEmailReadOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Bounced',
    value: 'bounced',
    icon: (active) => <ErrorOutline sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Not Contacted',
    value: 'not contacted',
    icon: (active) => <PersonOutline sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Completed',
    value: 'completed',
    icon: (active) => <CheckCircleOutline sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Unsubscribe',
    value: 'unsubscribe',
    icon: (active) => <DoNotDisturbAlt sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Linkedin Invitation Sent',
    value: 'linkedin invitation sent',
    icon: (active) => <PersonAddAlt1Outlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Linkedin Invitation Not Sent',
    value: 'linkedin invitation not sent',
    icon: (active) => <PersonAddDisabledOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Linkedin invitation accepted',
    value: 'linkedin invitation accepted',
    icon: (active) => <LibraryAddCheckOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Linkedin Message Sent',
    value: 'linkedin message sent',
    icon: (active) => <SendOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Linkedin Message Not Sent',
    value: 'linkedin message not sent',
    icon: (active) => <CancelScheduleSendOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  },
  {
    name: 'Linkedin InMail Sent',
    value: 'linkedin inmail sent',
    icon: (active) => <ContactMailOutlined sx={{ color: active ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}` }} />
  }
]

const StatCard = ({ IconComponent, label, value, theme }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'flex-start',
      alignItems: 'center',
      width: '100%',
      p: 1.5,
      borderRadius: '8px'
    }}
  >
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <IconComponent />
    </Box>
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        flexDirection: 'column',
        width: '100%',
        ml: 1.5
      }}
    >
      <Typography
        sx={{
          fontWeight: 400,
          fontSize: '13px',
          lineHeight: '16.38px',
          color: '#8181B0'
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: '20px',
          color: `${theme?.palette.primary.primaryText}`,
          lineHeight: '25.2px',
          fontWeight: 700
        }}
      >
        {value}
      </Typography>
    </Box>
  </Box>
)

const getStatusChip = (status, theme) => {
  const statusConfig = {
    completed: {
      label: 'Completed',
      color: '#00AA38',
      borderColor: '#DAEFDF'
    },
    bounced: {
      label: 'Bounced',
      color: '#C867F4',
      borderColor: '#F2D7FF'
    },
    contacted: {
      label: 'Contacted',
      color: '#C867F4',
      borderColor: '#F2D7FF'
    },
    unsubscribe: {
      label: 'Unsubscribe',
      color: '#C867F4',
      borderColor: '#F2D7FF'
    },
    default: {
      label: 'Not Contacted',
      color: `${theme?.palette.primary.main}`,
      borderColor: theme?.palette.primary.light
    }
  }

  const { label, color, borderColor } = statusConfig[status] || statusConfig.default

  return (
    <Chip
      label={label}
      variant='outlined'
      sx={{
        color,
        border: `1px solid ${borderColor}`,
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: 700,
        lineHeight: '16px',
        letterSpacing: '0em'
      }}
    />
  )
}

const getEmailOpenedChip = (theme) => (
  <Chip
    label='Opened'
    variant='outlined'
    sx={{
      color: `${theme?.palette.primary.primaryText}`,
      border: '1px solid #E4E4E5',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: 700,
      lineHeight: '16px',
      letterSpacing: '0em',
      ml: 1
    }}
  />
)

const CampaignLeads = ({ campaign, canEdit }) => {
  const navigate = useNavigate()
  const theme = useTheme()
  const [leads, setLeads] = useState([])
  const [totalLeads, setTotalLeads] = useState(0)
  const [totalfilterLead, setTotalFilterLeads] = useState(0)
  const [selectedLeads, setSelectedLeads] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(null)
  const [updateLeads, setUpdateLeads] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMsg, setSnackbarMsg] = useState('')
  const [checkedAll, setCheckedAll] = useState(false)
  // pagination
  const [linkedInUrl, setLinkedInUrl] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [leadCreated, setLeadCreated] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [opendeleteDialog, setOpenDeleteDialog] = useState(false)
  const offset = leads?.length

  const handlecloseDeleteCompaignLeads = () => {
    setOpenDeleteDialog(false)
  }

  // menu
  const [selectType, setSelectType] = useState(null)
  const [anchorEl2, setAnchorEl2] = useState(null)

  const handlePopoverOpen = (event) => {
    setAnchorEl2(event.currentTarget)
  }
  const handlePopoverClose = () => {
    setAnchorEl2(null)
  }
  const openSelectMenu = Boolean(anchorEl2)

  //
  const [getLeads, { isLoading: isLoadingLeads }] = useGetLeadsMutation()
  const [deleteLeads, { isLoading: isDeletingLeads }] = useDeleteLeadsMutation()
  const { data: statusLabels } = useGetAllLabelsQuery()
  const getLabelForLead = (labelId) => {
    return statusLabels?.labels?.find((label) => label._id === labelId)?.name
  }

  const { data } = useGetLeadsQuery(campaign._id)
  const stats = data?.stats ? data.stats : []
  const isMobile = useMediaQuery(theme?.breakpoints.down('md'))

  useEffect(() => {
    if (page === 1) {
      const timer = setTimeout(async () => {
        setUpdateLeads(false)
        const { docs, total, filteredLeads } = await getLeads({
          id: campaign._id,
          params: _.pickBy({ search, filter: filter?.value, offset: 0, limit })
        }).unwrap()
        setLeads(docs)
        setTotalLeads(total)
        setTotalFilterLeads(filteredLeads)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [campaign._id, search, filter, updateLeads, getLeads, leadCreated, page, limit])
  useEffect(() => {
    if (offset < totalLeads && page > 1) {
      const timer = setTimeout(async () => {
        setUpdateLeads(false)
        const { docs, total } = await getLeads({
          id: campaign._id,
          params: _.pickBy({ search, filter: filter?.value, offset: offset * (page - 1), limit })
        }).unwrap()
        setLeads(docs)
        setTotalLeads(total)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [page, search, filter])

  useEffect(() => {
    if (leadCreated) {
      const timer = setTimeout(async () => {
        setUpdateLeads(false)
        const { docs, total } = await getLeads({
          id: campaign._id,
          params: _.pickBy({ search, filter: filter?.value, offset: 0, limit })
        }).unwrap()
        setLeads(docs)
        setTotalLeads(total)
      }, 500)
      setPage(1)
      setLeadCreated(false)
      return () => clearTimeout(timer)
    }
  }, [leadCreated])

  const handleLimitChange = (event) => {
    setLimit(event.target.value)
    setPage(1)
  }

  const onLeadsCreate = (createdLeads) => {
    if (createdLeads) setLeadCreated(true)
    setActiveStep(0)
    setIsImportLeadsDialogOpen(false)
  }

  const handleSelectLeadChange = (id, checked) => {
    const updatedSelectedLeads = [...selectedLeads]
    if (checked) {
      updatedSelectedLeads.push(id)
    } else {
      if (checkedAll) {
        setCheckedAll(false)
        setSelectType(null)
      }
      const index = selectedLeads.indexOf(id)
      updatedSelectedLeads.splice(index, 1)
    }
    setSelectedLeads(updatedSelectedLeads)
  }

  const handleSelectAllLeadsChange = async (checked, type) => {
    if (checked) {
      setSelectType(type)
      setCheckedAll(true)
      if (type === 'all') {
        setAnchorEl2(null)
        const { docs } = await getLeads({
          id: campaign._id,
          params: _.pickBy({ search, filter: filter?.value, offset: 0, limit: totalLeads, selection: true })
        }).unwrap()
        setSelectedLeads(docs.map((lead) => lead._id))
      } else {
        setSelectedLeads(leads.map((lead) => lead._id))
      }
    } else {
      setSelectedLeads([])
      setCheckedAll(false)
      setSelectType(null)
    }
  }

  const handleDeleteClick = async () => {
    const { message } = await deleteLeads({ leads: selectedLeads, campaignId: campaign._id }).unwrap()
    toast.success(message)
    setOpenDeleteDialog(false)


    if (selectType === 'all') {
      setLeads([])
      setSelectedLeads([])
      setCheckedAll(false)
      setSelectType(null)
      setTotalLeads(0)
    } else {
      let offset = 0
      let pageNum = page
      const pageCount = Math.ceil((totalLeads - selectedLeads.length) / limit)
      if (selectType === 'page') {
        offset = limit * (page - 1)
        pageNum = page > 1 ? (page > pageCount ? page - 1 : page) : 1
      } else {
        offset = limit * (page - 1)
        pageNum =
          selectedLeads.length === leads?.length
            ? page > 1
              ? page > pageCount
                ? page - 1
                : page
              : 1
            : page
      }
      if (page === pageNum) {
        const { docs, total } = await getLeads({
          id: campaign._id,
          params: _.pickBy({ search, filter: filter?.value, offset, limit })
        }).unwrap()

        setLeads(docs)
        setSelectedLeads([])
        setCheckedAll(false)
        setSelectType(null)
        setTotalLeads(total)
      } else {
        setPage(pageNum)
        setSelectedLeads([])
        setCheckedAll(false)
        setSelectType(null)
      }
    }
  }

  const handleDownloadLeadsClick = async () => {
    setIsLoading(true)
    const { docs } = await getLeads({
      id: campaign._id,
      params: _.pickBy({ search, filter: filter?.value, offset: 0, limit: totalLeads, selection: true })
    }).unwrap()

    const leadsMap = new Map(docs?.map(lead => [lead?._id, lead]))

    const columnsSet = new Set([
      'firstName',
      'lastName',
      'email',
      'title',
      'companyName',
      'website',
      'location',
      'phone',
      'iceBreaker',
      'linkedInUrl'
    ])

    selectedLeads.forEach(id => {
      const lead = leadsMap.get(id)
      if (lead?.variables?.length) {
        lead.variables.forEach(variable => {
          if (variable.variableTitle) columnsSet.add(variable.variableTitle)
        })
      }
    })

    const columns = Array.from(columnsSet)

    const data = selectedLeads.map(id => {
      const lead = leadsMap.get(id)
      if (!lead) return

      const row = {}
      columns.forEach(col => row[col] = '')

      row['firstName'] = lead?.firstName || ''
      row['lastName'] = lead?.lastName || ''
      row['email'] = lead?.email || ''
      row['title'] = lead?.title || ''
      row['companyName'] = lead?.companyName || ''
      row['website'] = lead?.website || ''
      row['location'] = lead?.location || ''
      row['phone'] = lead?.phone || ''
      row['iceBreaker'] = lead?.iceBreaker || ''
      row['linkedInUrl'] = lead?.linkedInUrl || ''

      if (lead?.variables?.length) {
        lead?.variables.forEach(variable => {
          if (variable?.variableTitle) {
            row[variable.variableTitle] = variable?.variableValue || ''
          }
        })
      }

      return row
    })

    const filteredColumns = columns.filter(col =>
      data.some(row => row?.[col] && String(row[col]).trim() !== '')
    )

    downloadCsvLeads('Leads', data, filteredColumns)
    setSelectedLeads([])
    setCheckedAll(false)
    setIsLoading(false)
  }

  const [selectedCampaign, setSelectedCampaign] = useState(null)
  const [isMoveToCampaignDialogOpen, setIsMoveToCampaignDialogOpen] = useState(false)

  const [fetchCampaignNames, { data: campaignNames }] = useLazyGetCampaignNamesQuery()
  const [moveToCampaign, { isLoading: isMovingToCampaign }] = useMoveToCampaignMutation()

  const handleMoveToCampaignClick = () => {
    fetchCampaignNames()
    setIsMoveToCampaignDialogOpen(true)
  }

  function getInitials (firstName = '', lastName = '') {
    const firstInitial = firstName?.substring(0, 1).toUpperCase()
    const lastInitial = lastName?.substring(0, 1).toUpperCase()

    return `${firstInitial}${lastInitial}`
  }

  const handleMoveToCampaignDialogSave = async () => {
    setIsMoveToCampaignDialogOpen(false)
    const { message } = await moveToCampaign({
      id: selectedCampaign,
      data: { leads: selectedLeads, fromCampaign: campaign._id }
    }).unwrap()
    toast.success(message)
    const updatedLeads = leads.filter((lead) => !selectedLeads.includes(lead._id))
    setLeads(updatedLeads)
    setSelectedLeads([])
    setTotalLeads(totalLeads - selectedLeads.length)
    const { docs, total, filteredLeads } = await getLeads({
      id: campaign._id,
      params: _.pickBy({ search, filter: filter?.value, offset: 0, limit: limit })
    }).unwrap()

    setLeads(docs)
    setTotalLeads(total)
    setTotalFilterLeads(filteredLeads)
  }

  const handleMoveToCampaignDialogClose = () => {
    setIsMoveToCampaignDialogOpen(false)
  }

  const [isImportLeadsDialogOpen, setIsImportLeadsDialogOpen] = useState(false)

  const handleClickOpenImportLeadsDialog = () => {
    setIsImportLeadsDialogOpen(true)
  }

  const handleCloseOpenImportLeadsDialog = () => {
    setIsImportLeadsDialogOpen(false)
    setActiveStep(0)
  }

  const [activeStep, setActiveStep] = useState(0)
  const [leadEdit, setLeadEdit] = useState([])
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [phone, setPhone] = useState('')
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [website, setWebsite] = useState('')
  const [iceBreaker, setIceBreaker] = useState('')
  const initField = {
    variableTitle: '',
    variableValue: ''
  }
  const [addFieldVariable, setAddFieldVariable] = useState(initField)
  const [showModal, setShowModal] = useState(false)
  const [variable, setVariable] = useState('Custom Variables')
  const [openLeadsDetailsDialog, setOpenLeadsDetailsDialog] = useState(false)
  const [updateLead, { isLoading: isLeadUpdating }] = useUpdateLeadMutation()
  const [lead, setLead] = useState(null)
  const [openDialog, setOpen] = useState(false)
  const [selectedStepDetail, setSelectedStepDetail] = useState(null)
  const [selectedLead, setSelectedLead] = useState(null)

  const handleClickOpenLeadsDetailsDialog = (value) => {
    const lead = leads.find((lead) => lead._id === value)
    setLeadEdit(lead)
    setFirstName(lead?.firstName)
    setEmail(lead?.email)
    setLastName(lead?.lastName)
    setCompanyName(lead.companyName)
    setPhone(lead?.phone)
    setLinkedInUrl(lead?.linkedInUrl)
    setTitle(lead?.title)
    setLocation(lead?.location)
    setWebsite(lead?.website)
    setIceBreaker(lead?.iceBreaker)
    setOpenLeadsDetailsDialog(true)
    setLead(lead)
  }

  const handleCloseLeadsDetailsDialog = () => {
    setLeadEdit([])
    setFirstName('')
    setEmail('')
    setLastName('')
    setCompanyName('')
    setPhone('')
    setTitle('')
    setLocation('')
    setWebsite('')
    setIceBreaker('')
    setOpenLeadsDetailsDialog(false)
    setShowModal(false)
  }

  const handleChange = (e) => {
    setAddFieldVariable({ ...addFieldVariable, [e.target.name]: e.target.value })
  }

  const handleChangeField = (event, index) => {
    const updatedVariables = [...lead.variables]
    updatedVariables[index] = {
      ...updatedVariables[index],
      variableValue: event.target.value
    }
    const updatedLead = { ...lead, variables: updatedVariables }
    setLead(updatedLead)
  }

  const handelleadEdit = async () => {
    try {
      const updatedValues =
        addFieldVariable.variableTitle && addFieldVariable.variableValue ? [addFieldVariable] : []

      const { message } = await updateLead({
        id: leadEdit._id,
        data: {
          firstName,
          email,
          lastName,
          companyName,
          location,
          title,
          website,
          iceBreaker,
          phone,
          linkedInUrl,
          variables: [...lead.variables, ...updatedValues]
        }
      }).unwrap()
      toast.success(message)
      handleCloseLeadsDetailsDialog()
      setUpdateLeads(true)
      closeModal()
    } catch (err) {
      toast.error(err.data.error.message)
    }
  }

  const handleSelectFilter = (filter) => {
    setFilter(filter)
    setPage(1)
  }

  const [anchorEl, setAnchorEl] = useState(null)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const open = Boolean(anchorEl)
  const id = open ? 'simple-popover' : undefined

  const openModal = () => {
    setShowModal(true)
  }
  const closeModal = () => {
    setShowModal(false)
    setAddFieldVariable({ variableTitle: '', variableValue: '' })
    setVariable('Custom Variables')
  }

  const handleChangeVariable = (event) => {
    setVariable(event.target.value)
  }

  const handleSelectClick = (value) => {
    setAddFieldVariable({ ...addFieldVariable, variableTitle: value })
  }

  const menuItems = [
    {
      value: 'Personalization',
      label: 'Personalization',
      icon: <Person2OutlinedIcon sx={{ color: '#89d2cd' }} />,
      handleClick: () => handleSelectClick('Personalization')
    },
    {
      value: 'Phone',
      label: 'Phone',
      icon: <PhoneAndroidIcon sx={{ color: '#5e6161' }} />,
      handleClick: () => handleSelectClick('Phone')
    },
    {
      value: 'Website',
      label: 'Website',
      icon: <CreditCardOutlinedIcon sx={{ color: '#a7d289' }} />,
      handleClick: () => handleSelectClick('website')
    },
    {
      value: 'Custom Variables',
      label: 'Custom Variables',
      icon: <DashboardCustomizeIcon sx={{ color: '#28a745' }} />
    }
  ]

  const statsData = [
    { IconComponent: Total, label: 'Total Leads', value: totalLeads },
    { IconComponent: Completed, label: 'Completed Leads', value: stats.completed },
    { IconComponent: Unsubscribed, label: 'Unsubscribed', value: stats.unsubscribe },
    { IconComponent: Bounced, label: 'Bounced Leads', value: stats.bounced }
  ]

  const handleMouseEnter = (lead) => {
    if (!lead?.sequence_step) return
    setSelectedStepDetail(lead?.variantStepDetails || null)
    setSelectedLead(lead)
    setOpen(true)
  }

  const handleMouseLeave = () => {
    setOpen(false)
    setSelectedStepDetail(null)
    setSelectedLead(null)
  }
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'space-between',
          width: '100%'
        }}
      >
        <Box
          sx={{
            width: '100%',
            backgroundColor: 'white',
            borderRadius: '10px',
            boxShadow: '0px 12px 15px 0px #4B71970D',
            p: 2
          }}
        >
          <Grid container columnSpacing={1}>
            {statsData.map((stat, index) => (
              <Grid item xs={6} sm={3} key={index}>
                <StatCard
                  IconComponent={stat.IconComponent}
                  label={stat.label}
                  value={stat.value}
                  theme={theme}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: { xs: 'center', sm: 'space-between' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          mt: 3,
          flexDirection: { xs: 'column', sm: 'row' },
          rowGap: 1
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: { xs: '100%', sm: 'fit-content' },
            gap: 1
          }}
        >
          {canEdit && (
            <>
              <Button
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  '&:hover': {
                    backgroundColor: theme?.palette.primary.dark,
                    boxShadow: 10
                  },
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0em',
                  color: 'white',
                  backgroundColor: `${theme?.palette.primary.main}`,
                  borderRadius: '6px',
                  py: 1.2,
                  px: 2
                }}
                variant='outlined'
                size='large'
                onClick={handleClickOpenImportLeadsDialog}
              >
                Import
              </Button>
              <Button
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  '&:hover': {
                    backgroundColor: theme?.palette.primary.dark,
                    boxShadow: 10
                  },
                  '&.Mui-disabled': {
                    backgroundColor: theme?.palette.primary.main,
                    color: 'white',
                    opacity: 0.5,
                  },
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0em',
                  color: 'white',
                  backgroundColor: `${theme?.palette.primary.main}`,
                  borderRadius: '6px',
                  py: 1.2,
                  px: 2,
                  visibility: selectedLeads.length > 0 ? 'visible' : 'hidden'
                }}
                variant='outlined'
                size='large'
                onClick={handleDownloadLeadsClick}
                disabled={isLoading}
              >
                {isLoading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  'Export'
                )}
              </Button>
            </>
          )}
          <Box
            sx={{
              display: { xs: 'flex', sm: 'none' },
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1
            }}
          >
            {filter && (
              <Button
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  lineHeight: '16.38px',
                  color: theme?.palette.primary.main,
                  backgroundColor: alpha(theme?.palette.primary.main, 0.1),

                  '&:hover': {
                    backgroundColor: alpha(theme?.palette.primary.main, 0.2)
                  },

                  height: '40px',
                  px: 2
                }}
                onClick={() => handleSelectFilter(null)}
              >
                {filter.name}
                <Box
                  sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', ml: 1 }}
                >
                  <AiOutlineClose />
                </Box>
              </Button>
            )}

            <Button
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '13px',
                fontWeight: 700,
                lineHeight: '16.38px',
                color: `${theme?.palette.primary.primaryText}`,
                backgroundColor: 'white',

                '&:hover': {
                  backgroundColor: 'white'
                },
                border: '1px solid #E4E4E5',
                height: '40px',
                px: 2
              }}
              onClick={handleClick}
            >
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}>
                <FilterIcon />
              </Box>
              Filter
            </Button>
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: { xs: '100%', sm: 'fit-content' }
          }}
        >
          {filter && (
            <Button
              sx={{
                display: { xs: 'none', sm: 'flex' },
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '13px',
                fontWeight: 700,
                lineHeight: '16.38px',
                color: theme?.palette.primary.main,
                backgroundColor: alpha(theme?.palette.primary.main, 0.1),

                mr: 2,
                '&:hover': {
                  backgroundColor: alpha(theme?.palette.primary.main, 0.2)
                },

                height: '40px',
                px: 2
              }}
              onClick={() => handleSelectFilter(null)}
            >
              {filter.name}
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', ml: 1 }}>
                <AiOutlineClose />
              </Box>
            </Button>
          )}

          <Button
            sx={{
              display: { xs: 'none', sm: 'flex' },
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '13px',
              fontWeight: 700,
              lineHeight: '16.38px',
              color: `${theme?.palette.primary.primaryText}`,
              backgroundColor: 'white',
              mr: 2,
              '&:hover': {
                backgroundColor: 'white'
              },
              border: '1px solid #E4E4E5',
              height: '40px',
              px: 2
            }}
            onClick={handleClick}
          >
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}>
              <FilterIcon />
            </Box>
            Filter
          </Button>
          <TextField
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <IconButton sx={{ width: 32, height: 32 }}>
                    <SBSearch color='rgba(40, 40, 123, 0.5)' />
                  </IconButton>
                </InputAdornment>
              )
            }}
            variant='outlined'
            sx={{
              width: { xs: '100%', sm: 300 },
              height: 40,
              backgroundColor: 'white',
              '& div': { pl: 0.3 },
              '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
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
            placeholder='Search By Name'
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          flexDirection: 'column',
          backgroundColor: 'white',
          borderRadius: '10px',
          boxShadow: '0px 12px 15px 0px #4B71970D',
          p: 3,
          mt: 2
        }}
      >
        {isLoadingLeads
          ? (
            <CircularProgress />
            )
          : leads.length !== 0
            ? (
              <Box sx={{ width: '100%' }}>
                {/* Selection Header - Only show when canEdit is true */}
                {canEdit && (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      backgroundColor: 'white',
                      mb: 2
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        background: '#F2F4F6',
                        borderRadius: '6px',
                        padding: '10px 10px 10px 0px',
                        gap: '2px',
                        maxHeight: '39px',
                        maxWidth: 'fit-content',
                        flexWrap: 'nowrap'
                      }}
                    >
                      <Box
                        aria-owns={open ? 'mouse-over-popover' : undefined}
                        aria-haspopup='true'
                        onMouseEnter={handlePopoverOpen}
                        onMouseLeave={handlePopoverClose}
                      >
                        <Tooltip
                          title={selectedLeads.length ? 'Uncheck All' : 'Select all'}
                          arrow
                          placement='top'
                        >
                          <Checkbox
                            inputProps={{ 'aria-label': 'controlled' }}
                            size='small'
                            icon={<OffCheckboxCustomIcon />}
                            checkedIcon={<AllCheckboxCustomIcon />}
                            checked={checkedAll}
                            onChange={(event, checked) => handleSelectAllLeadsChange(checked, 'page')}
                          />
                        </Tooltip>
                      </Box>
                      <Popover
                        id='mouse-over-popover'
                        sx={{
                          pointerEvents: 'none',
                          '& .MuiPopover-paper': {
                            pointerEvents: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'center',
                            p: 1
                          }
                        }}
                        open={openSelectMenu}
                        anchorEl={anchorEl2}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'left'
                        }}
                        transformOrigin={{
                          vertical: 'top',
                          horizontal: 'left'
                        }}
                        PaperProps={{
                          onMouseEnter: () => setAnchorEl2(anchorEl2),
                          onMouseLeave: handlePopoverClose
                        }}
                        onClose={handlePopoverClose}
                        disableRestoreFocus
                      >
                        <Button
                          fullWidth
                          sx={{
                            display: 'flex',
                            justifyContent: 'flex-start',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Checkbox
                            inputProps={{ 'aria-label': 'controlled' }}
                            size='small'
                            icon={<OffCheckboxCustomIcon />}
                            checkedIcon={<OnCheckboxCustomIcon />}
                            checked={selectType === 'page'}
                            onChange={(event, checked) => handleSelectAllLeadsChange(checked, 'page')}
                          />
                          <Typography>Select page</Typography>
                        </Button>
                        <Button
                          fullWidth
                          sx={{
                            display: 'flex',
                            justifyContent: 'flex-start',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Checkbox
                            inputProps={{ 'aria-label': 'controlled' }}
                            size='small'
                            icon={<OffCheckboxCustomIcon />}
                            checkedIcon={<OnCheckboxCustomIcon />}
                            checked={selectType === 'all'}
                            onChange={(event, checked) => handleSelectAllLeadsChange(checked, 'all')}
                          />
                          <Typography>Select All</Typography>
                        </Button>
                      </Popover>

                      <Typography
                        sx={{
                          color: `${theme?.palette.primary.primaryText}`,
                          fontSize: '14px',
                          fontWeight: 600,
                          lineHeight: '20px'
                        }}
                      >
                        {selectedLeads.length ? `${selectedLeads.length} Results` : 'Select Leads'}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {selectedLeads.length > 0 && (
                        <>
                          <Tooltip
                            title='Transfer Selected Leads to a Different Campaign'
                            arrow
                            placement='top'
                          >
                            <IconButton onClick={handleMoveToCampaignClick}>
                              <DriveFileMove sx={{ color: 'rgba(0,0,0,0.6)' }} fontSize='small' />
                            </IconButton>
                          </Tooltip>
                          <Tooltip
                            title={isDeletingLeads ? 'Erasing...' : 'Erase the Selected Leads'}
                            arrow
                            placement='top'
                          >
                            {isDeletingLeads
                              ? (
                                <CircularProgress size={20} sx={{ mx: 1, color: 'red' }} />
                                )
                              : (
                                <IconButton onClick={() => { setOpenDeleteDialog(true) }}>
                                  <Delete sx={{ color: 'red' }} fontSize='small' />
                                </IconButton>
                                )}
                          </Tooltip>
                          <DeleteDialog
                            open={opendeleteDialog}
                            onClose={handlecloseDeleteCompaignLeads}
                            handleDeleteUser={handleDeleteClick}
                            header='Confirmation'
                            subtitle='Are you sure you want to Delete?'
                            deleteContent='Delete'
                            cancelContent='Cancel'
                          />
                        </>
                      )}
                    </Box>
                  </Box>
                )}

                {/* Table */}
                <Box
                  sx={{
                    width: '100%',
                    height: '100%'
                  }}
                >
                  <TableContainer
                    component={Paper}
                    sx={{ border: '1px solid #E4E4E5', overflowX: 'auto', ...scrollBarStyle }}
                  >
                    <Table sx={{ minWidth: 650 }} stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell align='center' />
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Name</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Sender Email</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Email</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Status</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Step</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>LinkedIn Status</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap', display: lead?.errorMessage ? 'block' : 'none' }}>Error</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap', display: getLabelForLead(lead?.label) ? 'block' : 'none' }}>label</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Phone No</TableCell>
                          <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {leads.map((lead) => (
                          <TableRow
                            key={lead._id}
                            hover
                            sx={{ cursor: 'pointer' }}
                            value={lead._id}
                          >
                            {canEdit && (
                              <TableCell padding='checkbox' sx={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                                <Checkbox
                                  size='small'
                                  icon={<OffCheckboxCustomIcon />}
                                  checkedIcon={<OnCheckboxCustomIcon />}
                                  checked={selectedLeads.some((selected) => selected === lead._id)}
                                  onChange={(event, checked) => handleSelectLeadChange(lead._id, checked)}
                                />
                              </TableCell>
                            )}
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                              {(lead.firstName || '') + ' ' + (lead.lastName || '')}
                            </TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                              {Array.isArray(lead?.sendFrom) && lead.sendFrom.length > 0
                                ? lead.sendFrom[0]?.email || ''
                                : ''}
                            </TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>{lead.email || ''}</TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                              {getStatusChip(lead?.status, theme)}
                              {lead?.emailOpened && getEmailOpenedChip(theme)}
                            </TableCell>
                            <TableCell
                              align='center' sx={{
                                whiteSpace: 'nowrap',
                                cursor: lead.sequence_step ? 'pointer' : 'default',
                                textDecoration: lead.sequence_step ? 'underline' : 'none',
                                color: lead.sequence_step ? 'primary.main' : 'inherit'
                              }} onClick={() => handleMouseEnter(lead)}
                            >
                              {lead.sequence_step ? `Step ${lead.sequence_step}` : ''}
                            </TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                              <Chip
                                label={lead?.linkedinStatus?.at(-1)?.[0] || 'N/A'}
                                variant='outlined'
                                sx={{
                                  color: '#C867F4',
                                  border: '1px solid #F2D7FF',
                                  borderRadius: '8px',
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  lineHeight: '16px',
                                  letterSpacing: '0em'
                                }}
                              />
                            </TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap', display: lead?.errorMessage ? 'block' : 'none' }}>
                              <Chip
                                label={lead?.errorMessage} variant='outlined' sx={{
                                  color: '#C867F4',
                                  border: '1px solid #F2D7FF',
                                  borderRadius: '8px',
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  lineHeight: '16px',
                                  letterSpacing: '0em'
                                }}
                              />
                            </TableCell>
                            <TableCell align='center' sx={{ display: getLabelForLead(lead?.label) ? 'block' : 'none', whiteSpace: 'nowrap' }}>{getLabelForLead(lead?.label) || ''} </TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>{lead.phone || 'N/A'}</TableCell>
                            <TableCell align='center' sx={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                              <Button
                                size='small'
                                variant='contained'
                                onClick={() => handleClickOpenLeadsDetailsDialog(lead._id)}
                              >
                                Details
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                <Dialog
                  open={openDialog}
                  onClose={handleClose}
                  maxWidth='md'
                  fullWidth
                >
                  <DialogTitle>Step Details</DialogTitle>
                  <DialogContent dividers>
                    <Typography variant='subtitle1' gutterBottom>
                      <strong>From:</strong> {selectedLead?.sendFrom?.[0]?.email || 'N/A'}
                    </Typography>
                    <Typography variant='subtitle1' gutterBottom>
                      <strong>To:</strong> {selectedLead?.email || 'N/A'}
                    </Typography>

                    <Divider sx={{ my: 2, borderWidth: 2 }} />
                    {selectedStepDetail?.length > 0
                      ? (
                          selectedStepDetail.map((variant, index) => (
                            <div key={index} style={{ marginBottom: 20 }}>
                              <Typography variant='subtitle1' gutterBottom>
                                <strong>Step:</strong> {variant?.step || 'N/A'}
                              </Typography>
                              <Typography variant='subtitle1' gutterBottom>
                                <strong>Variant Name:</strong> {variant?.variant?.name || 'N/A'}
                              </Typography>
                              <Typography variant='subtitle1' gutterBottom>
                                <strong>Subject:</strong> {variant?.variant?.subject || 'N/A'}
                              </Typography>
                              <Typography variant='body1' sx={{ mt: 2 }}>
                                <strong>Body:</strong>
                              </Typography>
                              <div
                                style={{
                                  border: '1px solid #ddd',
                                  borderRadius: 6,
                                  padding: 10,
                                  marginTop: 8,
                                  maxHeight: 300,
                                  overflowY: 'auto'
                                }}
                                dangerouslySetInnerHTML={{ __html: variant?.variant?.body || '<p>No content</p>' }}
                              />
                              <Typography
                                variant='caption'
                                display='block'
                                sx={{ mt: 2, color: 'text.secondary' }}
                              >
                                Sent at: {variant.sentAt ? new Date(variant.sentAt).toLocaleString() : 'N/A'}
                              </Typography>
                            </div>
                          ))
                        )
                      : (
                        <Typography variant='body2' color='textSecondary'>
                          No variant details found for this step.
                        </Typography>
                        )}
                  </DialogContent>

                  <DialogActions>
                    <Button onClick={handleMouseLeave} variant='outlined'>
                      Close
                    </Button>
                  </DialogActions>
                </Dialog>
                {/* Pagination */}
                <Box sx={{ mt: 2 }}>
                  <Pagination
                    page={page}
                    setPage={setPage}
                    total={totalfilterLead}
                    length={leads?.length}
                    limit={limit}
                    handleLimitChange={handleLimitChange}
                  />
                </Box>
              </Box>
              )
            : (
                'No Results'
              )}
      </Box>
      <Dialog
        open={isImportLeadsDialogOpen}
        onClose={handleCloseOpenImportLeadsDialog}
        fullWidth
        maxWidth='md'
        sx={{ backgroundColor: 'rgba(4, 4, 30, 0.5)' }}
        fullScreen={isMobile}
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
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Typography
                  sx={{
                    fontSize: '20px',
                    fontWeight: 700,
                    lineHeight: '28px',
                    color: `${theme?.palette.primary.primaryText}`
                  }}
                >
                  Import Leads
                </Typography>
                {activeStep !== 0 && (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mr: 0.5
                      }}
                    >
                      <ArrowRight />
                    </Box>
                  </>
                )}
                {activeStep === 1
                  ? (
                    <>
                      <Typography
                        sx={{
                          fontSize: '16px',
                          fontWeight: 700,
                          lineHeight: '28px',
                          color: '#8181B0'
                        }}
                      >
                        Import CSV File
                      </Typography>
                    </>
                    )
                  : activeStep === 2
                    ? (
                      <>
                        <Typography
                          sx={{
                            fontSize: '16px',
                            fontWeight: 700,
                            lineHeight: '28px',
                            color: '#8181B0'
                          }}
                        >
                          Use Lead Finder
                        </Typography>
                      </>
                      )
                    : activeStep === 3
                      ? (
                        <>
                          <Typography
                            sx={{
                              fontSize: '16px',
                              fontWeight: 700,
                              lineHeight: '28px',
                              color: '#8181B0'
                            }}
                          >
                            Input Emails Manually
                          </Typography>
                        </>
                        )
                      : activeStep === 4
                        ? (
                          <>
                            <Typography
                              sx={{
                                fontSize: '16px',
                                fontWeight: 700,
                                lineHeight: '28px',
                                color: '#8181B0'
                              }}
                            >
                              Utilize Google Sheets
                            </Typography>
                          </>
                          )
                        : null}
              </Box>

              {activeStep === 0
                ? (
                  <>
                    <Typography
                      sx={{
                        fontSize: '13px',
                        fontWeight: 400,
                        lineHeight: '20px',
                        color: '#8181B0',
                        mt: 1
                      }}
                    >
                      Choose one of the methods listed below to effortlessly import leads.
                    </Typography>
                  </>
                  )
                : (
                  <>
                    <Typography
                      sx={{
                        fontSize: '13px',
                        fontWeight: 400,
                        lineHeight: '20px',
                        color: '#8181B0',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mt: 1,
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        setActiveStep(0)
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          mr: 1
                        }}
                      >
                        <ArrowLeftIconBlue color='#8181B0' />
                      </Box>
                      Select a Different Method
                    </Typography>
                  </>
                  )}
            </Box>
            <IconButton
              sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              onClick={handleCloseOpenImportLeadsDialog}
            >
              <EACloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {activeStep === 0
            ? (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexDirection: { xs: 'column', md: 'row' },
                    rowGap: 2
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: { xs: 'center', md: 'flex-start' },
                      cursor: 'pointer',
                      width: { xs: '70%', sm: '40%', md: '100%' },
                      p: 3,
                      border: '1px solid #00AA38',
                      flexDirection: 'column',
                      height: '100%',
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      boxShadow: '0px 12px 15px 0px #4B71970D'
                    }}
                    onClick={() => {
                      setActiveStep(1)
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <BulkUploadIcon />
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start'
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 700,
                          lineHeight: '26px',
                          color: `${theme?.palette.primary.primaryText}`,
                          mt: 1.5
                        }}
                      >
                        Upload CSV
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: { xs: 'center', md: 'flex-start' },
                      cursor: 'pointer',
                      width: { xs: '70%', sm: '40%', md: '100%' },
                      p: 3,
                      border: '1px solid #760078',
                      flexDirection: 'column',
                      height: '100%',
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      boxShadow: '0px 12px 15px 0px #4B71970D',
                      ml: { xs: 0, md: 2 }
                    }}
                    onClick={() => navigate('/leadFinder')}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <ImportLeadFinderIcon />
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start'
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 700,
                          lineHeight: '26px',
                          color: `${theme?.palette.primary.primaryText}`,
                          mt: 1.5
                        }}
                      >
                        Use Lead Finder
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: { xs: 'center', md: 'flex-start' },
                      cursor: 'pointer',
                      width: { xs: '70%', sm: '40%', md: '100%' },
                      p: 3,
                      border: '1px solid #CECECE',
                      flexDirection: 'column',
                      height: '100%',
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      boxShadow: '0px 12px 15px 0px #4B71970D',
                      mx: 2
                    }}
                    onClick={() => {
                      setActiveStep(3)
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <ManualEmailIcon />
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start'
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 700,
                          lineHeight: '26px',
                          color: `${theme?.palette.primary.primaryText}`,
                          mt: 1.5
                        }}
                      >
                        Enter Emails Manually
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: { xs: 'center', md: 'flex-start' },
                      cursor: 'pointer',
                      width: { xs: '70%', sm: '40%', md: '100%' },
                      p: 3,
                      border: `1px solid ${theme?.palette.primary.main}`,
                      flexDirection: 'column',
                      height: '100%',
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      boxShadow: '0px 12px 15px 0px #4B71970D'
                    }}
                    onClick={() => {
                      setActiveStep(4)
                    }}
                  >
                    <Google />
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start'
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 700,
                          lineHeight: '26px',
                          color: `${theme?.palette.primary.primaryText}`,
                          mt: 1.5
                        }}
                      >
                        Use Google Sheets
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </>
              )
            : activeStep === 1
              ? (
                <CsvImport
                  campaign={campaign}
                  onLeadsCreate={onLeadsCreate}
                  setSnackbarMsg={setSnackbarMsg}
                  setSnackbarOpen={setSnackbarOpen}
                />
                )
              : activeStep === 2
                ? (
                  <></>
                  )
                : activeStep === 3
                  ? (
                    <ManualImport campaign={campaign} onLeadsCreate={onLeadsCreate} />
                    )
                  : activeStep === 4
                    ? (
                      <GoogleSheetImport
                        campaign={campaign}
                        onLeadsCreate={onLeadsCreate}
                        setSnackbarMsg={setSnackbarMsg}
                        setSnackbarOpen={setSnackbarOpen}
                      />
                      )
                    : null}
        </DialogContent>
      </Dialog>
      <Dialog
        open={openLeadsDetailsDialog}
        onClose={handleCloseLeadsDetailsDialog}
        fullWidth
        maxWidth='sm'
        sx={{ backgroundColor: 'rgba(4, 4, 30, 0.5)' }}
      >
        <DialogTitle>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%'
            }}
          >
            <Typography
              sx={{
                fontSize: '20px',
                fontWeight: 700,
                lineHeight: '28px',
                letterSpacing: '0em',
                color: `${theme?.palette.primary.primaryText}`
              }}
            >
              Lead Details
            </Typography>
            <IconButton onClick={handleCloseLeadsDetailsDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={scrollBarStyle}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              p: 3,
              flexDirection: 'column'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                mt: 2
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                <Avatar sx={{ width: 40, height: 40, backgroundColor: 'rgba(4, 4, 30, 0.1)' }}>
                  <Typography
                    sx={{
                      fontSize: '13px',
                      fontWeight: 700,
                      lineHeight: '16px',
                      letterSpacing: '0em',
                      color: `${theme?.palette.primary.primaryText}`
                    }}
                  >
                    {getInitials(leadEdit?.firstName, leadEdit?.lastName)}
                  </Typography>
                </Avatar>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    ml: 2,
                    height: '100%'
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '14px',
                      fontWeight: 700,
                      lineHeight: '18px',
                      letterSpacing: '0em',
                      color: `${theme?.palette.primary.primaryText}`
                    }}
                  >
                    {/* {item.name} */}
                    {leadEdit?.email}
                  </Typography>
                  {/* <Link to={item.linkedin_url}> */}
                  {/* <Typography
                  sx={{
                    fontSize: "13px",
                    fontWeight: 400,
                    lineHeight: "16px",
                    letterSpacing: "0em",
                    color: "#28287B",
                  }}
                >
                  LinkedIn
                </Typography> */}
                  {/* </Link> */}
                </Box>
              </Box>
            </Box>
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 3
              }}
            >
              Email
            </Typography>
            <TextField
              fullWidth
              placeholder='Email'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              First Name
            </Typography>
            <TextField
              fullWidth
              placeholder='First Name'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              Last Name
            </Typography>
            <TextField
              fullWidth
              placeholder='Last Name'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              Title
            </Typography>
            <TextField
              fullWidth
              placeholder='Title'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              Company Name
            </Typography>
            <TextField
              fullWidth
              placeholder='Company Name'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              Phone
            </Typography>
            <TextField
              fullWidth
              placeholder='Phone'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              LinkedIn
            </Typography>
            <TextField
              fullWidth
              placeholder='LinkedIn'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={linkedInUrl}
              onChange={(event) => setLinkedInUrl(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              Website
            </Typography>
            <TextField
              fullWidth
              placeholder='Website'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              Location
            </Typography>
            <TextField
              fullWidth
              placeholder='Location'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
            <Typography
              sx={{
                width: '100%',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '20px',
                color: `${theme?.palette.primary.primaryText}`,
                mt: 2
              }}
            >
              IceBreaker
            </Typography>
            <TextField
              fullWidth
              placeholder='IceBreaker'
              variant='outlined'
              sx={{
                mt: 2,
                width: '100%',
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
                }
              }}
              value={iceBreaker}
              onChange={(event) => setIceBreaker(event.target.value)}
            />
            {lead?.variables.map((lead, index) => (
              <Box sx={{ width: '100%' }} key={index}>
                <Typography
                  sx={{
                    width: '100%',
                    textAlign: 'left',
                    fontSize: '16px',
                    fontWeight: 700,
                    lineHeight: '20px',
                    color: `${theme?.palette.primary.primaryText}`,
                    mt: 2,
                    textTransform: 'capitalize'
                  }}
                >
                  {lead.variableTitle}
                </Typography>
                <TextField
                  fullWidth
                  variant='outlined'
                  sx={{
                    mt: 2,
                    width: '100%',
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
                    }
                  }}
                  value={lead.variableValue}
                  onChange={(event) => handleChangeField(event, index)}
                />
              </Box>
            ))}
            {showModal === true
              ? (
                <Card sx={{ width: '100%', mt: 3 }}>
                  <CardContent>
                    {variable === 'Custom Variables'
                      ? (
                        <>
                          <Typography
                            sx={{
                              width: '100%',
                              textAlign: 'left',
                              fontSize: '14px',
                              fontWeight: 500,
                              lineHeight: '10px',
                              color: `${theme?.palette.primary.primaryText}`,
                              mt: 2
                            }}
                          >
                            Variable Value
                          </Typography>
                          <TextField
                            fullWidth
                            placeholder='example: phone_num'
                            variant='outlined'
                            sx={{
                              mt: 2,
                              width: '100%',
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
                              }
                            }}
                            name='variableTitle'
                            value={addFieldVariable.variableTitle}
                            onChange={handleChange}
                          />
                        </>
                        )
                      : (
                          ''
                        )}
                    <Typography
                      sx={{
                        width: '100%',
                        textAlign: 'left',
                        fontSize: '14px',
                        fontWeight: 500,
                        lineHeight: '10px',
                        color: `${theme?.palette.primary.primaryText}`,
                        mt: 2
                      }}
                    >
                      Variable Value
                    </Typography>
                    <TextField
                      fullWidth
                      placeholder='example: 123-456-7890'
                      variant='outlined'
                      sx={{
                        mt: 2,
                        width: '100%',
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
                        }
                      }}
                      name='variableValue'
                      value={addFieldVariable.variableValue}
                      onChange={handleChange}
                    />
                    <Typography
                      sx={{
                        width: '100%',
                        textAlign: 'left',
                        fontSize: '14px',
                        fontWeight: 500,
                        lineHeight: '10px',
                        color: `${theme?.palette.primary.primaryText}`,
                        mt: 2
                      }}
                    >
                      Variable Type
                    </Typography>

                    <Select
                      value={variable}
                      onChange={handleChangeVariable}
                      displayEmpty
                      inputProps={{ 'aria-label': 'Without label' }}
                      sx={{
                        mt: 2,
                        width: '100%',
                        backgroundColor: 'white',
                        '& div': { pl: 0.3 },
                        '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                        '& div input': {
                          fontSize: '13px',
                          fontWeight: 400,
                          lineHeight: '16px',
                          letterSpacing: '0em',
                          '&::placeholder': {
                            color: 'rgba(40, 40, 123, 0.5)'
                          }
                        }
                      }}
                    >
                      {menuItems.map((menuItem, index) => (
                        <MenuItem key={index} value={menuItem.value} onClick={menuItem.handleClick}>
                          <Box sx={{ display: 'flex', gap: '5px' }}>
                            {menuItem.icon}
                            <Typography>{menuItem.label}</Typography>
                          </Box>
                        </MenuItem>
                      ))}
                      ;
                    </Select>
                  </CardContent>
                  <CardActions>
                    <Button onClick={closeModal}>
                      <Delete fontSize='small' sx={{ marginRight: '5px', color: 'red' }} />
                      <Typography variant='h6' component='h6'>
                        Cancel
                      </Typography>
                    </Button>
                  </CardActions>
                </Card>
                )
              : (
                  ''
                )}
            {canEdit && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mt: 2,
                  width: '100%'
                }}
              >
                <Button variant='text' onClick={openModal} disabled={!canEdit}>
                  <AddIcon fontSize='small' sx={{ marginRight: '5px' }} />
                  <Typography variant='h6' component='h6'>
                    Add Variable
                  </Typography>
                </Button>
                <Button onClick={handelleadEdit} variant='contained'>
                  {isLeadUpdating ? <CircularProgress /> : <>Save </>}
                </Button>
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {/* move to campaign dialog */}
      <Dialog
        Dialog
        open={isMoveToCampaignDialogOpen}
        onClose={handleMoveToCampaignDialogClose}
        sx={{
          backgroundColor: 'rgba(4, 4, 30, 0.5)'
        }}
        fullWidth
        maxWidth='xs'
      >
        <DialogTitle
          sx={{
            fontSize: '20px',
            fontWeight: 700,
            lineHeight: '28px',
            color: `${theme?.palette.primary.primaryText}`
          }}
        >
          Move to Campaign
        </DialogTitle>
        <DialogContent>
          <Autocomplete
            freeSolo
            id='checkboxes-tags-demo'
            options={campaignNames?.filter((c) => c._id !== campaign._id) || []}
            getOptionLabel={(option) => option.name}
            renderOption={(props, option) => (
              <li
                style={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  px: 0
                }}
                {...props}
              >
                <Typography
                  sx={{
                    fontSize: '16px',
                    fontWeight: 500,
                    lineHeight: '24px',
                    color: `${theme?.palette.primary.primaryText}`
                  }}
                >
                  {option.name}
                </Typography>
              </li>
            )}
            renderTags={(value) => (
              <Box
                sx={{
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '90%',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0px',
                  color: `${theme?.palette.primary.primaryText}`
                }}
              >
                {value}
              </Box>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label='Select Campaign'
                variant='outlined'
                sx={{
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
                  '& label': {
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '18px',
                    letterSpacing: '0px',
                    color: `${theme?.palette.primary.primaryText}`
                  }
                }}
                name='location'
              />
            )}
            sx={{ width: '100%', mt: 2 }}
            onChange={(e, option) => setSelectedCampaign(option?._id)}
          />
        </DialogContent>
        <DialogActions
          sx={{
            mb: 3,
            mx: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Button onClick={handleMoveToCampaignDialogClose} variant='outlined' fullWidth>
            Cancel
          </Button>
          <Button
            variant='contained'
            fullWidth
            disabled={!selectedCampaign}
            onClick={handleMoveToCampaignDialogSave}
            sx={{ '&.MuiButton-root': { ml: 0 } }}
          >
            {isMovingToCampaign
              ? (
                <CircularProgress size={20} sx={{ color: 'white' }} />
                )
              : (
                  'Move to Campaign'
                )}
          </Button>
        </DialogActions>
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
            width: '250px'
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
                      color: filter?.name === item.name ? `${theme?.palette.primary.main}` : `${theme?.palette.primary.primaryText}`,
                      fontSize: '13px',
                      fontWeight: 700,
                      linHeight: '16px',
                      letterSpacing: '0px',
                      ml: 1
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
      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbarOpen}
        message={snackbarMsg}
        key='csv-import'
        ContentProps={{
          sx: {
            backgroundColor: theme?.palette.primary.main,
            color: theme?.palette.primary.contrastText
          }
        }}
      />
    </>
  )
}

export default CampaignLeads
