import React, { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  IconButton,
  Drawer,
  Alert,
  Checkbox,
  FormControlLabel,
  useTheme,
  // Tooltip,
  Snackbar,
  useMediaQuery,
  Menu,
  alpha,
  Chip,
  styled,
  Tabs,
  Tab
} from '@mui/material'
import {
  DataGrid,
  GridColumnMenuFilterItem,
  GridColumnMenuManageItem,
  GridMoreVertIcon
} from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useSelector, useDispatch } from 'react-redux'
import { toast } from 'react-hot-toast'
import {
  useCreateListMutation,
  useGetListsQuery,
  useGetListLeadsQuery,
  useDeleteListMutation,
  usePostRowsMutation,
  useAddLeadsfromListMutation,
  useGetDownloadListMutation,
  useAddLeadstomListMutation,
  useAddEnrichListMutation
} from '../services/lists-service'
import { useGetCampaignsQuery } from '../services/campaign-service'
import ConfirmationDialog from '../components/ConfirmationDialog'
import {
  Delete,
  Workspaces,
  CloseOutlined
  // Download
} from '@mui/icons-material'
import { downloadCsv } from 'src/utils/util.js'
import { ArrowLeftIconBlue } from 'src/assets/emailAccounts/connect/ArrowLeftIconBlue'
import { ArrowRight } from 'src/assets/general/ArrowRight'
import ListCsv from './ListCsv'
import { EACloseIcon } from 'src/assets/emailAccounts/EACloseIcon'
import { BulkUploadIcon } from 'src/assets/campaignDetailsLeads/BulkUploadIcon'
import ListDetailModal from 'src/components/leadsList/ListDetailModal.js'
import ExportCsvDialog from '@components/leadsFinder/ExportCsvDialog'
import { ExportIcon } from 'src/icons/export.js'
import { useNavigate } from 'react-router-dom'
import { setSeachData } from '../store/reducers/search.js'
import { useBillingUsageQuery } from 'src/services/billing-service.js'
import { useGetMeAndWorkspaceQuery } from '@services/user-service'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'
import { makeStyles } from '@mui/styles'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon.js'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon.js'
import { AllCheckboxCustomIcon } from '@assets/general/AllCheckboxCustomIcon'
import DeleteDialog from '@components/DeleteDialog'
import { ListIcon } from 'lucide-react'
import { Send } from '@icons/send'
import { Search } from '@icons/search'
import CustomPaginationFooter from '@components/customPaginationFooter'
import { ImportIcon } from '@assets/general/ImportIcon'

const StyledTabs = styled(Tabs)(({ theme }) => ({
  backgroundColor: '#E1E3EC',
  minHeight: '44px',
  padding: 4,
  width: '100%',
  maxWidth: { xs: '100%', md: '496px' },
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
  fontWeight: 700,
  borderRadius: '6px',
  fontSize: { xs: '12px', md: '14px' },
  minWidth: '50%',
  '&.Mui-selected': {
    color: theme.palette.primary.main
  }
}))

function a11yProps (index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

const useStyles = makeStyles((theme) => ({
  customDataGrid: {
    '& .MuiDataGrid-root': {
      backgroundColor: '#fff',
      border: '1px solid #E4E4E5'
    },

    '& .MuiDataGrid-columnHeader': {
      backgroundColor: '#F2F4F6',
      '&:focus': { outline: 'none' },
      '&:focus-within': { outline: 'none' },
      borderBottom: '1px solid #E4E4E5',
      '& .MuiDataGrid-columnHeaderTitle': {
        fontSize: '13px',
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: '0em',
        color: `${theme?.palette.primary.primaryText}`
      }
    },
    '& .MuiDataGrid-row': {
      border: '1px solid #E4E4E5'
    },
    '& .MuiDataGrid-cell': {
      padding: '8px',
      '&:focus': { outline: 'none' },
      '&:focus-within': { outline: 'none' },
      '& .MuiDataGrid-cellContent': {
        fontSize: '13px',
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: '0em',
        color: `${theme?.palette.primary.primaryText}`
      }
    }
  }
}))

const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

const CustomCheckbox = (props) => (
  <Checkbox {...props} icon={checkboxOfIcon} checkedIcon={checkboxOnIcon} />
)

const CustomColumnMenu = (props) => {
  const itemProps = {
    colDef: props.colDef,
    onClick: props.hideMenu
  }
  return (
    <>
      <GridColumnMenuFilterItem {...itemProps} />
      <GridColumnMenuManageItem {...itemProps} />
    </>
  )
}

const LeadsListView = () => {
  const { data } = useGetMeAndWorkspaceQuery()
  const classes = useStyles()
  const [activeTab, setActiveTab] = useState('people')
  const [selectedList, setSelectedList] = useState(null)
  const [masterLists, setMasterLists] = useState(false)
  const [newListDialogOpen, setNewListDialogOpen] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [selectedRows, setSelectedRows] = useState([])
  const [selectedRowData, setSelectedRowData] = useState([])
  const [addToCampaignDialogOpen, setAddToCampaignDialogOpen] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState('')
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25
  })
  const [rowClickedId, setRowClickedId] = useState(null)
  const [isLeadDetailDrawerOpen, setIsLeadDetailDrawerOpen] = useState(false)
  const [isConfirmingLeads, setIsConfirmingLeads] = useState(false)
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false)
  const [deleteRowConfirmationOpen, setDeleteRowConfirmationOpen] = useState(false)
  const [leadDuplicate, setLeadDuplicate] = useState(false)
  const [bounceCheck, setBounceCheck] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const storedWorkspace = JSON.parse(window.localStorage.getItem('workspace'))
  const [workspaceId, setWorkspaceId] = useState(storedWorkspace?._id || '')
  const theme = useTheme()
  const isMobile = useMediaQuery(theme?.breakpoints.down('md'))
  const isSmallScreen = useMediaQuery(theme?.breakpoints.down('sm'))
  const [activeStep, setActiveStep] = useState(0)
  const [snackbarMsg, setSnackbarMsg] = useState('')
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [openListDialog, setOpenListDialog] = useState(false)
  const [openMobileListsDrawer, setOpenMobileListsDrawer] = useState(false)
  const [verifyLeads, setVerifyLeads] = useState(false)
  const [listId, setListId] = useState(null)
  const { data: usage, refetch: refetchUsage } = useBillingUsageQuery()
  const leadsCredits = usage?.leadsCredits
  const dailyLeadLimit = usage?.dailyLeadLimit
  const bounceCredits = usage?.bounceCredit
  const [openVerified, setOpenVerified] = useState(false)
  const [verified, setVerified] = useState(false)
  const handleClickOpen = () => setOpenVerified(true)
  const handleClose = () => setOpenVerified(false)

  const [rangeDownloadDialogOpen, setRangeDownloadDialogOpen] = useState(false)
  const [downloadStartRange, setDownloadStartRange] = useState('')
  const [rangeDownloadAnchorEl, setRangeDownloadAnchorEl] = useState(null)
  const [downloadEndRange, setDownloadEndRange] = useState('')
  const [isRangeDownloading, setIsRangeDownloading] = useState(false)

  const handleCheckboxChange = (event) => {
    setVerified(event.target.checked)
  }

  const handleConfirmListDownload = () => {
    setOpenListDialog(true)
  }

  const handleCloseListDialog = () => {
    setOpenListDialog(false)
  }
  const [addLeadstomList] = useAddLeadstomListMutation()
  const [addEnrichList] = useAddEnrichListMutation()

  const [isImportLeadsDialogOpen, setIsImportLeadsDialogOpen] = useState(false)

  const handleClickOpenImportLeadsDialog = () => {
    setIsImportLeadsDialogOpen(true)
  }

  const handleCloseOpenImportLeadsDialog = () => {
    setIsImportLeadsDialogOpen(false)
    setActiveStep(0)
  }

  const onLeadsCreate = (createdLeads) => {
    // eslint-disable-next-line
    if (createdLeads) setLeadCreated(true);
    setActiveStep(0)
    setIsImportLeadsDialogOpen(false)
  }
  // eslint-disable-next-line
  const [getDownloadList, { isLoading: isDownloadCSVLoading }] = useGetDownloadListMutation();
  // Get current workspace
  const currentWorkspace = useSelector((state) => state.workspace)
  useEffect(() => {
    if (currentWorkspace?._id) {
      setWorkspaceId(currentWorkspace._id)
    }
  }, [currentWorkspace])

  // Query parameters
  const buildQueryParams = (params) => {
    return Object.fromEntries(
      Object.entries(params).filter(
        ([_, value]) => value !== '' && value !== null && value !== undefined
      )
    )
  }

  const [limit, setLimit] = useState(10)
  const handleShowMoreOrLess = () => {
    if (limit >= (listsData?.totalDocs || 0)) {
      setLimit(10)
    } else {
      setLimit((prev) => prev + 10)
    }
  }

  const listsQueryParams = useMemo(() => {
    return buildQueryParams({
      ...(searchTerm ? { search: searchTerm } : {}),
      offset: 0,
      limit,
      workspaceId,
      alignment: activeTab === 'people' ? 'People' : 'Companies'
    })
  }, [searchTerm, activeTab, workspaceId, limit])

  const leadsQueryParams = selectedList
    ? {
        listId: selectedList,
        params: buildQueryParams({
          ...(searchTerm && { search: searchTerm }),
          offset: paginationModel.page * paginationModel.pageSize,
          limit: paginationModel.pageSize
        })
      }
    : null
  const {
    data: listsData,
    isLoading: listsLoading,
    refetch: refetchLists
  } = useGetListsQuery(listsQueryParams)
  const {
    data: fetchedLeads = { docs: [] },
    isLoading: leadsLoading,
    refetch: refetchLeads
  } = useGetListLeadsQuery(leadsQueryParams, {
    skip: !selectedList
  })

  const handleDownloadCsvClick = async () => {
    try {
      const result = await addLeadstomList({
        listId,
        leads: selectedRows,
        workspaceId,
        activeTab
      }).unwrap()
      refetchLeads()
      setOpenListDialog(false)
      toast.success(`${result?.message?.modifiedCount} leads added in the list`)
    } catch (error) {
    }
  }

  const handleEnrichLeadsList = async () => {
    try {
      await addEnrichList({
        listId: selectedList,
        leads: selectedRows,
        workspaceId,
        verified,
        activeTab
      }).unwrap()
      refetchLeads()

      if (selectedListLeads?.total > leadsCredits) {
        toast.error(
          `You don't have enough lead balance to select ${selectedListLeads?.total} leads`
        )
        return
      }

      if (selectedListLeads?.total > dailyLeadLimit) {
        toast.error(
          `You don't have enough daily lead balance to select ${selectedListLeads?.total} leads`
        )
        return
      }

      if (verified && selectedListLeads?.total > bounceCredits) {
        toast.error('Insufficient Lead Verification Credits: Please add more credits')
        return
      }

      setOpenVerified(false)
      refetchUsage()
      toast.success(`Enrichment process is started for ${selectedListLeads?.total} leads`)
    } catch (error) {
    }
  }
  const [selectedListLeads, setSelectedListLeads] = useState([])
  useEffect(() => {
    if (fetchedLeads?.docs) {
      setSelectedListLeads(fetchedLeads)
    }
  }, [fetchedLeads])

  const exactTotalCount = selectedListLeads?.total || 0

  const { data: campaigns } = useGetCampaignsQuery({
    unibox: true,
    option: true,
    workspaceId
  })

  // Mutations
  const [createList, { isLoading: isCreating }] = useCreateListMutation()
  const [deleteList] = useDeleteListMutation()
  const [postRows] = usePostRowsMutation()
  const [addLeadsfromList] = useAddLeadsfromListMutation()

  const lists = listsData?.docs || []
  const peopleLists = useMemo(() => lists.filter((list) => list.isCompanyList === false), [lists])

  const companyLists = useMemo(() => {
    return lists
      .filter((list) => list.isCompanyList === true)
      .sort((a, b) => (b.masterLists === true ? 1 : 0) - (a.masterLists === true ? 1 : 0))
  }, [lists])

  const displayedLists = useMemo(
    () => (activeTab === 'people' ? peopleLists : companyLists),
    [activeTab, peopleLists, companyLists]
  )

  useEffect(() => {
    setSelectedList(null)
    setSelectedListLeads([])
  }, [activeTab])

  const columns = [
    {
      field: 'name',
      headerName: 'Name',
      width: 200,
      valueGetter: (params) => `${params.row.first_name || ''} ${params.row.last_name || ''}`
    },
    {
      field: 'company',
      headerName: 'Company',
      width: 200,
      valueGetter: (params) => params.row.company || 'N/A'
    },
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'title', headerName: 'Title', width: 200 },
    { field: 'country', headerName: 'Country', width: 150 },
    { field: 'state', headerName: 'State', width: 150 },
    { field: 'city', headerName: 'City', width: 150 }
  ]

  const companyColumns = [
    {
      field: 'name',
      headerName: 'Name',
      width: 200,
      valueGetter: (params) => `${params.row.name || ''}`
    },
    {
      field: 'website',
      headerName: 'Website',
      width: 200,
      valueGetter: (params) => params.row.website || 'N/A'
    },
    { field: 'domain', headerName: 'Domain', width: 250 },
    { field: 'linkedin_url', headerName: 'LinkedinUrl', width: 200 },
    { field: 'industry', headerName: 'Industry', width: 150 },
    { field: 'country', headerName: 'Country', width: 150 },
    { field: 'state', headerName: 'State', width: 150 },
    { field: 'city', headerName: 'City', width: 150 },
    { field: 'employee_count', headerName: 'EmployeeCount', width: 150 },
    { field: 'annual_revenue', headerName: 'AnnualRevenue', width: 150 },
    { field: 'founded_year', headerName: 'FoundedYear', width: 150 }

  ]

  const handleSearch = (event) => {
    setSearchTerm(event.target.value)
    setPaginationModel({ ...paginationModel, page: 0 })
  }

  const handleNewList = async () => {
    try {
      const newListNameStr = String(newListName || '')
      if (newListNameStr.length > 45) {
        toast.error('List name cannot exceed 45 characters')
        return
      }
      await createList({
        name: newListName,
        workspaceId,
        activeTab
      }).unwrap()
      toast.success('The new list has been created successfully.')
      setNewListDialogOpen(false)
      setNewListName('')
      refetchLists()
    } catch (error) {
      toast.error(error.data?.error?.message || 'Failed to create list')
    }
  }

  const handleDeleteConfirmation = () => {
    setDeleteConfirmationOpen(true)
  }

  const handleRowDeleteConfirmation = () => {
    setDeleteRowConfirmationOpen(true)
  }

  const handleConfirmedDelete = async () => {
    try {
      await deleteList({ id: selectedList, activeTab }).unwrap()
      toast.success('The list has been deleted successfully.')
      setSelectedList(null)
      setDeleteConfirmationOpen(false)
      refetchLists()
      refetchLeads()
      setSelectedListLeads([])
    } catch (error) {
      toast.error(error.data?.error?.message || 'Failed to delete list')
    }
  }

  const handleConfirmedPostRow = async () => {
    if (!selectedList || !selectedRows) {
      toast.error('Both selectedList and selectedRows are required.')
      return
    }
    try {
      const response = await postRows({ selectedList, selectedRows, activeTab }).unwrap()
      toast.success(response?.deletedRows?.acknowledged ? 'Rows Deleted successfully' : '')
      refetchLeads()
      setDeleteRowConfirmationOpen(false)
    } catch (error) {
      toast.error(error.data?.error?.message || 'Failed to post rows')
    }
  }

  const handleAddToCampaign = async () => {
    try {
      const requestPayload = {
        campaignId: selectedCampaign,
        workspaceId,
        checkDuplicates: leadDuplicate,
        bounceCheck
        // batchId
      }

      let queryParams = {}
      let leadCount = 0

      // Check if there's a range selection active
      const hasRangeSelection = downloadStartRange && downloadEndRange

      // Check if all leads from current page are selected
      const isAllPageSelected =
        selectedRows.length > 0 &&
        selectedListLeads?.docs?.every((row) => selectedRows.includes(row._id))

      if (hasRangeSelection) {
        requestPayload.listId = selectedList
        queryParams = {
          start: parseInt(downloadStartRange),
          end: parseInt(downloadEndRange)
        }
        leadCount = parseInt(downloadEndRange) - parseInt(downloadStartRange) + 1
      } else if (isAllPageSelected) {
        // Add all leads from the list when "Select All This Page" is used
        requestPayload.listId = selectedList
        leadCount = exactTotalCount
      } else if (selectedRows.length > 0) {
        requestPayload.leads = selectedRowData
        leadCount = selectedRows.length
      } else {
        toast.error('Please select leads to add to campaign')
        return
      }

      if (searchTerm && (hasRangeSelection || isAllPageSelected)) {
        queryParams.search = searchTerm
      }

      // Call the API with the proper structure
      if (Object.keys(queryParams).length > 0) {
        // When we have query parameters, pass them separately
        await addLeadsfromList({
          ...requestPayload,
          params: queryParams
        }).unwrap()
      } else {
        // When no query parameters, pass data directly
        await addLeadsfromList(requestPayload).unwrap()
      }

      setAddToCampaignDialogOpen(false)
      setSelectedCampaign('')
      setDownloadStartRange('')
      setDownloadEndRange('')
      setSelectedRows([])
      setSelectedRowData([])
      refetchLeads()
      refetchLists()
      toast.loading(`${leadCount} Leads Adding to campaign`)
    } catch (error) {
      toast.error(error.data?.error?.message || 'Failed to add leads to campaign')
    }
  }
  const handleDownloadSelectedLeads = async (
    selectRow,
    useRange = false,
    startRange = null,
    endRange = null
  ) => {
    if (selectRow) {
      try {
        let queryParams = {}

        if (useRange && startRange && endRange) {
          queryParams = {
            start: parseInt(startRange),
            end: parseInt(endRange)
          }
        }

        const filteredData = await getDownloadList({
          id: selectedList,
          params: queryParams
        }).unwrap()


        const filename = useRange ? `listData_${startRange}_to_${endRange}` : 'listData'

        downloadCsv(filename, filteredData?.data?.data, null)
        if (!filteredData?.data?.data || filteredData.data?.data.length === 0) {
          toast.error('No data to download')
        }
        setSelectedRows([])
        setSelectedRowData([])
      } catch (error) {
        toast.error('Failed to download data')
      }
    } else {
      const excludedFields = [
        '_id',
        'workspaceId',
        '__v',
        'batchId',
        'createdAt',
        'csvId',
        'deleted',
        'list',
        'queryHash',
        'updatedAt',
        'recordType'
      ]

      const filteredData = selectedRowData.map((row) => {
        const cleaned = { ...row }
        excludedFields.forEach((field) => delete cleaned[field])
        return cleaned
      })

      if (filteredData.length === 0) {
        return
      }

      downloadCsv('listData', filteredData, null)
      setSelectedRows([])
      setSelectedRowData([])
    }
  }

  const handleRangeDownload = async () => {
    if (!downloadStartRange || !downloadEndRange) {
      toast.error('Please select any leads to download')
      return
    }

    const start = parseInt(downloadStartRange)
    const end = parseInt(downloadEndRange)

    if (start < 1 || end < 1) {
      toast.error('Range values must be greater than 0')
      return
    }

    if (start > end) {
      toast.error('Start range must be less than or equal to end range')
      return
    }

    if (end > exactTotalCount) {
      toast.error(`End range cannot exceed total count (${exactTotalCount})`)
      return
    }

    setIsRangeDownloading(true)
    try {
      await handleDownloadSelectedLeads(true, true, start, end)
      setRangeDownloadDialogOpen(false)
      setDownloadStartRange('')
      setDownloadEndRange('')
      toast.success(`Downloaded leads ${start} to ${end}`)
    } catch (error) {
      toast.error('Failed to download range')
    } finally {
      setIsRangeDownloading(false)
    }
  }

  const handleLeadDetailDrawerClose = () => {
    setIsLeadDetailDrawerOpen(false)
    setRowClickedId(null)
  }

  const navigate = useNavigate()
  const dispatch = useDispatch()
  const serachDataFromRedux = useSelector((state) => state?.search)

  const handleNavigateToLeadFinder = () => {
    if (selectedRowData.length === 0) {
      toast.error('Please select at least one lead to proceed.')
      return
    }

    // Extract relevant data for filtering
    const filterData = selectedRowData.map((row) => ({
      primary_domain: row.domain,
      name: row.name || row.company_name
    }))

    const validLinks = []
    filterData.forEach((item) => {
      [item.primary_domain, item.name].forEach((value) => {
        if (value && value !== 'null' && value !== 'undefined') {
          validLinks.push(value)
        }
      })
    })

    // Dispatch the search data
    dispatch(
      setSeachData({
        // current search data from Redux
        ...serachDataFromRedux,
        leads: [],
        filter: {
          link: validLinks
        },
        shouldTrigger: true,
        selectedRows: true,
        alignment: 'People' // Use People Search
      })
    )

    // Navigate to the leadfinder page
    navigate('/leadfinder')
  }

  const dataGridProps = {
    rows: selectedListLeads?.docs || [],
    columns: activeTab === 'people' ? columns : companyColumns,
    checkboxSelection: true,
    onRowSelectionModelChange: (newSelectedIds) => {
      setSelectedRows(newSelectedIds)
      const selectedData = (selectedListLeads?.docs || []).filter((row) =>
        newSelectedIds.includes(row._id)
      )
      setSelectedRowData(selectedData)
    },
    rowSelectionModel: selectedRows,
    loading: leadsLoading,
    pagination: true,
    paginationMode: 'server',
    pageSizeOptions: [25, 50, 100],
    paginationModel: {
      page: paginationModel.page,
      pageSize: paginationModel.pageSize
    },
    rowCount: exactTotalCount,
    onPaginationModelChange: (newModel) => {
      setPaginationModel(newModel)
    },
    getRowId: (row) => row._id,
    onRowClick: (params) => {
      setRowClickedId(params.row._id)
      setIsLeadDetailDrawerOpen(true)
    },
    disableRowSelectionOnClick: true,
    slots: {
      baseCheckbox: CustomCheckbox,
      columnMenu: CustomColumnMenu,
      columnMenuIcon: () => null,
      pagination: (props) => {
        if (!selectedListLeads?.docs?.length) return null
        const currentPage = paginationModel.page
        const pageSize = paginationModel.pageSize
        const from = exactTotalCount === 0 ? 0 : currentPage * pageSize + 1
        const to = Math.min((currentPage + 1) * pageSize, exactTotalCount)
        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexDirection: {
                xs: 'column',
                sm: 'row',
                md: 'row',
                lg: 'row',
                xl: 'row',
                xxl: 'row'
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography
                variant='body2'
                sx={{
                  fontSize: {
                    xs: '12px',
                    sm: '12px',
                    md: '12px',
                    lg: '12px',
                    xl: '12px',
                    xxl: '12px'
                  },
                  fontWeight: 500,
                  lineHeight: '16px',
                  letterSpacing: '0em',
                  color: `${theme?.palette.primary.primaryText}`
                }}
              >
                Rows per page:
              </Typography>
              <Select
                value={pageSize}
                onChange={(e) => {
                  setPaginationModel((prev) => ({
                    ...prev,
                    pageSize: Number(e.target.value),
                    page: 0
                  }))
                }}
                size='small'
                sx={{
                  width: { xs: 55, sm: 55, md: 55, lg: 55, xl: 55, xxl: 55 },
                  color: `${theme?.palette.primary.primaryText}`,
                  fontWeight: 500,
                  lineHeight: '16px',
                  letterSpacing: '0em',
                  fontSize: '0.75rem',
                  mr: 1,
                  '& .MuiSelect-select': {
                    py: 0.5,
                    px: 1,
                    minHeight: 'unset'
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '4px 8px'
                  }
                }}
              >
                {[25, 50, 100].map((size) => (
                  <MenuItem key={size} value={size}>
                    {size}
                  </MenuItem>
                ))}
              </Select>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{
                  fontSize: {
                    xs: '12px',
                    sm: '12px',
                    md: '12px',
                    lg: '12px',
                    xl: '12px',
                    xxl: '12px'
                  },
                  color: `${theme?.palette.primary.primaryText}`,
                  fontWeight: 500,
                  lineHeight: '16px',
                  letterSpacing: '0em'
                }}
              >
                {`${from}-${to} of ${exactTotalCount}`}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                  onClick={() => setPaginationModel((prev) => ({ ...prev, page: prev.page - 1 }))}
                  disabled={currentPage === 0}
                >
                  <ChevronLeftIcon />
                </IconButton>
                <IconButton
                  onClick={() => setPaginationModel((prev) => ({ ...prev, page: prev.page + 1 }))}
                  disabled={to >= exactTotalCount}
                >
                  <ChevronRightIcon />
                </IconButton>
              </Box>
            </Box>
          </Box>
        )
      },
      noRowsOverlay: () => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            minHeight: 300,
            width: '100%',
            textAlign: 'center',
            color: `${theme?.palette.primary.primaryText}`,
            fontWeight: 500,
            lineHeight: '16px',
            letterSpacing: '0em'
          }}
        >
          {leadsLoading
            ? (
              <CircularProgress size={24} />
              )
            : selectedList
              ? (
                  'No leads found'
                )
              : (
                  'Select a list to view leads'
                )}
        </Box>
      )
    }
  }
  const handleWorkspaceChange = (newWorkspace) => {
  }
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleCloseMenu = () => {
    setAnchorEl(null)
  }

  function handleRangeInput ({ value, exactTotalCount, isStartRange = true }) {
    const numericValue = Number(value)

    // Handle onChange logic
    const handleRangeChange = () => {
      if (value === '' || (numericValue >= 1 && numericValue <= exactTotalCount)) {
        if (isStartRange) {
          setDownloadStartRange(value)
        } else {
          setDownloadEndRange(value)
        }
      }
    }

    // Handle onBlur logic
    const handleRangeBlur = () => {
      if (numericValue < 1) {
        if (isStartRange) {
          setDownloadStartRange('1')
        } else {
          setDownloadEndRange('1')
        }
      } else if (numericValue > exactTotalCount) {
        if (isStartRange) {
          setDownloadStartRange(exactTotalCount.toString())
        } else {
          setDownloadEndRange(exactTotalCount.toString())
        }
      } else if (isStartRange && downloadEndRange && numericValue > Number(downloadEndRange)) {
        setDownloadStartRange(downloadEndRange)
      } else if (!isStartRange && downloadEndRange && numericValue < Number(downloadStartRange)) {
        setDownloadEndRange(downloadStartRange)
      }
    }

    return { handleRangeChange, handleRangeBlur }
  }

  const commonBtnDisabledCondition =
    Number(downloadStartRange) < 1 ||
    Number(downloadEndRange) < 1 ||
    Number(downloadStartRange) > exactTotalCount ||
    Number(downloadEndRange) > exactTotalCount ||
    Number(downloadStartRange) > Number(downloadEndRange)

  const rangeValidationErrors = [
    {
      condition:
        downloadStartRange &&
        (Number(downloadStartRange) < 1 || Number(downloadStartRange) > exactTotalCount),
      message: `Start range must be between 1 and ${exactTotalCount}`
    },
    {
      condition:
        downloadEndRange &&
        (Number(downloadEndRange) < 1 || Number(downloadEndRange) > exactTotalCount),
      message: `End range must be between 1 and ${exactTotalCount}`
    },
    {
      condition:
        downloadStartRange &&
        downloadEndRange &&
        Number(downloadStartRange) > Number(downloadEndRange),
      message: 'Start range cannot be greater than end range'
    }
  ]

  const handleChange = (event, newValue) => {
    setActiveTab(newValue)
  }

  const handleDrawerChange = () => {
    if (isMobile) setOpenMobileListsDrawer(true)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        width: '100%',
        minHeight: '100%',
        overflowY: 'hidden',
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
            title='Lists'
            onWorkspaceChange={handleWorkspaceChange}
            selectedTimeline={data?.workspace}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            flexGrow: 1,
            width: '100%',
            margin: 0,
            padding: 0,
            justifyContent: 'space-between',
            gap: 2,
            overflowY: 'hidden'
          }}
        >
          {/* Left Sidebar */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: { xs: '100%', md: 'calc(25% - 8px)' },
              height: { xs: 'fit-content', md: '100%' },
              gap: 1
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                bgcolor: { xs: 'none', md: 'white' },
                borderRadius: '12px',
                padding: { xs: 0, md: 2 },
                gap: 1,
                boxShadow: '0px 12px 15px 0px #4B71970D'
              }}
            >
              <StyledTabs value={activeTab} onClick={handleDrawerChange} onChange={handleChange} aria-label='List tabs'>
                <StyledTab value='people' label='People List' {...a11yProps(0)} />
                <StyledTab value='company' label='Company List' {...a11yProps(1)} />
              </StyledTabs>
              <TextField
                placeholder='Search lists...'
                value={searchTerm}
                onChange={handleSearch}
                variant='outlined'
                size='small'
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#E4E4E5',
                      borderRadius: '8px'
                    },
                    '&:hover fieldset': {
                      borderColor: theme.palette.primary.main
                    }
                  }
                }}
              />
            </Box>

            <Box
              sx={{
                width: '100%',
                bgcolor: 'white',
                p: 2,
                flexDirection: 'column',
                overflowY: 'auto',
                borderRadius: '12px',
                display: { xs: 'none', md: 'flex' },
                height: '100%',
                boxShadow: ' 0px 12px 15px 0px #4B71970D'
              }}
            >
              {
                listsLoading
                  ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress size={24} />
                    </Box>
                    )
                  : displayedLists.length === 0
                    ? (
                      <Alert severity='info' sx={{ mt: 2 }}>
                        No lists found
                      </Alert>
                      )
                    : (
                      <List sx={{ pt: 0 }}>
                        {displayedLists.map((list) => (
                          <ListItem
                            key={list._id}
                            onClick={() => {
                              setSelectedList(list?._id)
                              setMasterLists(list?.masterLists)
                            }}
                            sx={{
                              width: '100%',
                              p: 1,
                              boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                              '&:hover': {
                                boxShadow: '0 1px 2px rgba(0,0,0,0.10)'
                              },
                              mb: '13px',
                              border:
                                selectedList === list?._id
                                  ? `2px solid ${theme?.palette.primary.main}`
                                  : '1px solid var(--Border-Light, #E4E4E5)',
                              borderRadius: 2
                            }}
                          >
                            <ListItemText
                              primary={
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: { sm: '10px', md: '12px', lg: '14px' },
                                    color: `${theme?.palette.primary.primaryText}`,
                                    lineHeight: '16px',
                                    letterSpacing: '0em'
                                  }}
                                >
                                  {list.name}{' '}
                                  {list.masterLists && (
                                    <Typography
                                      component='span'
                                      sx={{
                                        fontSize: {
                                          xs: '12px',
                                          sm: '12px',
                                          md: '12px',
                                          lg: '12px',
                                          xl: '12px',
                                          xxl: '12px'
                                        },
                                        color: `${theme?.palette.primary.primaryText}`,
                                        fontWeight: 500,
                                        lineHeight: '16px',
                                        letterSpacing: '0em'
                                      }}
                                    >
                                      (not editable)
                                    </Typography>
                                  )}
                                </Typography>
                              }
                            />
                            {selectedList === list?._id && (
                              <Chip
                                label={selectedListLeads?.total || 0}
                                size='small'
                                sx={{
                                  background: '#E6F0FF',
                                  fontWeight: 500,
                                  fontSize: '14px',
                                  borderRadius: '43px',
                                  border: '1px solid #3F4FF836',
                                  color: 'black'
                                }}
                              />
                            )}
                            <ChevronRightIcon
                              sx={{ color: '#8181B0', fontSize: { xs: '20px', sm: '20px', md: '22px' } }}
                            />
                          </ListItem>
                        ))}
                      </List>
                      )
                  }
              {displayedLists.length > 10 && (
                <Button variant='outlined' onClick={handleShowMoreOrLess}>
                  {limit >= listsData?.totalDocs ? 'Show less' : 'Show more'}
                </Button>
              )}
            </Box>

            <Box
              sx={{
                bgcolor: 'white',
                borderRadius: '12px',
                padding: { xs: 0, md: 1 },
                boxShadow: ' 0px 12px 15px 0px #4B71970D'
              }}
            >
              <Button
                variant='contained'
                onClick={() => setNewListDialogOpen(true)}
                sx={{
                  width: '100%',
                  height: { xs: '34px', md: '48px' }
                }}
              >
                Add New List
              </Button>
            </Box>
          </Box>

          {/* Main Content */}
          {selectedList
            ? (
              <Box
                sx={{
                  width: { xs: '100%', md: 'calc(75% - 8px)' },
                  borderRadius: '12px',
                  p: 2,
                  backgroundColor: '#fff',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  overflow: 'hidden'
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                    minHeight: '40px'
                  }}
                >
                  {/* Left side - Title (always in same position) */}
                  <Box
                    sx={{
                      flex: '0 0 auto',
                      minWidth: 0
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: {
                          xs: '12px',
                          sm: '12px',
                          md: '13px',
                          lg: '16px',
                          xl: '16px',
                          xxl: '16px'
                        },
                        fontWeight: 700,
                        color: theme.palette.primary.primaryText,
                        lineHeight: '16px',
                        letterSpacing: '0em'
                      }}
                    >
                      {lists?.find((l) => l._id === selectedList)?.name}{' '}
                      {lists?.find((l) => l._id === selectedList)?.masterLists && (
                        <Typography
                          component='span'
                          sx={{
                            color: 'text.secondary',
                            fontSize: {
                              xs: '12px',
                              sm: '12px',
                              md: '13px',
                              lg: '16px',
                              xl: '16px',
                              xxl: '16px'
                            },
                            fontWeight: 500,
                            lineHeight: '16px',
                            letterSpacing: '0em'
                          }}
                        >
                          (not editable)
                        </Typography>
                      )}
                    </Typography>
                  </Box>

                  {/* Right side - Actions (always reserve space) */}
                  {!isSmallScreen &&
                    <Box
                      sx={{
                        flex: '0 0 auto',
                        display: 'flex',
                        gap: 1,
                        alignItems: 'center',
                        minWidth: 'fit-content'
                      }}
                    >
                      {selectedRows && selectedRows.length > 0 && !masterLists && (
                        <Button
                          sx={{
                            p: '10px 16px 10px 14px',
                            gap: '6px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: 'black',
                            backgroundColor: '#FF4545',
                            '&:hover': {
                              backgroundColor: '#FF4545'
                            }
                          }}
                          onClick={handleRowDeleteConfirmation}
                        >
                          <Delete sx={{ color: '#fff', fontSize: '16px' }} />
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 600,
                              lineHeight: '17.64px',
                              letterSpacing: '0em',
                              color: '#fff'
                            }}
                          >
                            Delete
                          </Typography>
                        </Button>
                      )}
                      {selectedList && !selectedRows.length > 0 && !masterLists && (
                        <Button
                          sx={{
                            p: '10px 16px 10px 14px',
                            gap: '6px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: 'black',
                            backgroundColor: '#FF4545',
                            '&:hover': {
                              backgroundColor: '#FF4545'
                            }
                          }}
                          onClick={handleDeleteConfirmation}
                        >
                          <Delete sx={{ color: '#fff', fontSize: '16px' }} />
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 600,
                              lineHeight: '17.64px',
                              letterSpacing: '0em',
                              color: '#fff'
                            }}
                          >
                            Delete
                          </Typography>
                        </Button>
                      )}
                      <Box
                        sx={{
                          display: 'flex',
                          gap: 1,
                          width: 'fit-content',
                          justifyContent: 'flex-end'
                        }}
                      >
                        {activeTab === 'people' &&
                      !masterLists && (
                        <Button
                          variant='contained'
                          sx={{
                            p: '10px 16px 10px 14px',
                            gap: '6px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: 'black'
                          }}
                          disabled={
                            selectedRows.length > 0 || (downloadStartRange && downloadEndRange)
                           }
                          onClick={handleClickOpen}
                        >
                          <Workspaces sx={{ color: selectedRows.length > 0 || (downloadStartRange && downloadEndRange) ? '#8181B0' : '#fff', width: '20px', height: '20px' }} />
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 600,
                              lineHeight: '17.64px',
                              letterSpacing: '0em',
                              color: selectedRows.length > 0 || (downloadStartRange && downloadEndRange)
                                ? `${theme.palette.primary.primaryText}`
                                : '#fff'
                            }}
                          >
                            Enrich Lead
                          </Typography>
                        </Button>
                        )}

                        {!masterLists && (
                          <Button
                            variant='contained'
                            sx={{
                              p: '10px 16px 10px 14px',
                              gap: '6px',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              color: 'black'
                            }}
                            disabled={selectedListLeads?.total >= 10000 || selectedRows.length > 0 || (downloadStartRange && downloadEndRange)}
                            onClick={handleClickOpenImportLeadsDialog}
                          >
                            <ImportIcon
                              sx={{
                                height: '16px',
                                width: '16px',
                                color: selectedRows.length > 0 || (downloadStartRange && downloadEndRange) ? '#8181B0' : '#fff'
                              }}
                            />
                            <Typography
                              sx={{
                                fontSize: '14px',
                                fontWeight: 600,
                                lineHeight: '17.64px',
                                letterSpacing: '0em',
                                color: selectedRows.length > 0 || (downloadStartRange && downloadEndRange)
                                  ? `${theme.palette.primary.primaryText}`
                                  : '#fff'
                              }}
                            >
                              Import
                            </Typography>
                          </Button>
                        )}

                        {/* Find Employees Button */}
                        {activeTab === 'company' && (
                          <Button
                            variant='contained'
                            sx={{
                              p: '10px 10px 10px 14px',
                              gap: '6px',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center'
                            }}
                            disabled={selectedRows.length === 0}
                            onClick={handleNavigateToLeadFinder}
                          >
                            <Search sx={{ height: '16px', width: '16px', color: selectedRows.length > 0 ? '#fff' : '#8181B0' }} />
                            <Typography
                              sx={{
                                fontSize: '14px',
                                fontWeight: 600,
                                lineHeight: '17.64px',
                                letterSpacing: '0em',
                                color:
                             selectedRows.length > 0
                               ? '#fff'
                               : `${theme.palette.primary.primaryText}`
                              }}
                            >
                              Find Employees
                            </Typography>
                          </Button>
                        )}
                      </Box>
                    </Box>}
                </Box>

                {/* Outer Selection Box with Checkbox */}
                {selectedList && selectedListLeads?.docs?.length > 0 && (
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', width: '100%', gap: 1 }}>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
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
                        <Checkbox
                          icon={checkboxOfIcon}
                          checkedIcon={<AllCheckboxCustomIcon />}
                          onChange={(e) => setRangeDownloadAnchorEl(e.currentTarget)}
                          checked={
                        (downloadStartRange.length >= 0 && downloadEndRange > 0) ||
                        selectedRows.length > 0
                      }
                        />
                        <Box>
                          <Menu
                            anchorEl={rangeDownloadAnchorEl}
                            open={Boolean(rangeDownloadAnchorEl)}
                            onClose={() => setRangeDownloadAnchorEl(null)}
                            PaperProps={{
                              sx: {
                                borderRadius: '8px',
                                boxShadow: 'rgba(0, 0, 0, 0.35) 0px 5px 15px',
                                background: '#F2F4F6',
                                minWidth: 320,
                                p: 1
                              }
                            }}
                            MenuListProps={{
                              sx: { p: 0 }
                            }}
                          >
                            {/* Select All This Page Option */}
                            <MenuItem
                              sx={{
                                flexDirection: 'column',
                                alignItems: 'stretch',
                                p: 2,
                                borderBottom: '1px solid #E4E4E5'
                              }}
                            >
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    icon={checkboxOfIcon}
                                    checkedIcon={checkboxOnIcon}
                                    checked={
                                  selectedRows.length > 0 &&
                                  selectedListLeads?.docs?.every((row) =>
                                    selectedRows.includes(row._id)
                                  )
                                }
                                    onChange={(e) => {
                                      const pageRows = selectedListLeads?.docs || []
                                      const pageRowIds = pageRows.map((row) => row._id)

                                      if (e.target.checked) {
                                        setSelectedRows(pageRowIds)
                                        setSelectedRowData(pageRows)
                                      } else {
                                        setSelectedRows([])
                                        setSelectedRowData([])
                                      }
                                    }}
                                    size='small'
                                    sx={{
                                      color: theme.palette.primary.main,
                                      '&.Mui-checked': {
                                        color: theme.palette.primary.main
                                      }
                                    }}
                                  />
                            }
                                label={
                                  <Box>
                                    <Typography
                                      variant='body2'
                                      sx={{
                                        color: 'text.primary',
                                        fontSize: '13px',
                                        fontWeight: 500
                                      }}
                                    >
                                      Select All This Page
                                    </Typography>
                                    <Typography
                                      variant='caption'
                                      sx={{
                                        color: 'text.secondary',
                                        fontSize: '11px',
                                        display: 'block'
                                      }}
                                    >
                                      Download all {selectedListLeads?.docs?.length || 0} leads on this
                                      page
                                    </Typography>
                                  </Box>
                            }
                                sx={{ alignItems: 'flex-start', m: 0 }}
                              />
                            </MenuItem>

                            {/* Range Selection */}
                            <MenuItem sx={{ flexDirection: 'column', alignItems: 'stretch', p: 2 }}>
                              <Typography
                                variant='body2'
                                sx={{
                                  mb: 1,
                                  color: 'text.secondary',
                                  fontSize: '12px'
                                }}
                              >
                                Or select custom range:
                              </Typography>

                              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                                <TextField
                                  placeholder='Start (From)'
                                  type='number'
                                  value={downloadStartRange}
                                  onChange={(e) => {
                                    const { handleRangeChange } = handleRangeInput({
                                      value: e.target.value,
                                      exactTotalCount,
                                      isStartRange: true
                                    })
                                    handleRangeChange()
                                  }}
                                  onBlur={(e) => {
                                    const { handleRangeBlur } = handleRangeInput({
                                      value: e.target.value,
                                      exactTotalCount,
                                      isStartRange: true
                                    })
                                    handleRangeBlur()
                                  }}
                                  inputProps={{
                                    min: 1,
                                    max: exactTotalCount,
                                    step: 1
                                  }}
                                  size='small'
                                  disabled={
                                selectedRows.length > 0 &&
                                selectedListLeads?.docs?.every((row) =>
                                  selectedRows.includes(row._id)
                                )
                              }
                                  error={
                                downloadStartRange &&
                                (Number(downloadStartRange) < 1 ||
                                  Number(downloadStartRange) > exactTotalCount)
                              }
                                  sx={{
                                    flex: 1,
                                    backgroundColor:
                                  selectedRows.length > 0 &&
                                  selectedListLeads?.docs?.every((row) =>
                                    selectedRows.includes(row._id)
                                  )
                                    ? '#f5f5f5'
                                    : 'white',
                                    borderRadius: '8px',
                                    '& div fieldset': {
                                      borderRadius: '8px'
                                    },
                                    '& div input': {
                                      py: 0.5,
                                      fontSize: '13px',
                                      fontWeight: 400
                                    }
                                  }}
                                />
                                <TextField
                                  placeholder='End (To)'
                                  type='number'
                                  value={downloadEndRange}
                                  onChange={(e) => {
                                    const { handleRangeChange } = handleRangeInput({
                                      value: e.target.value,
                                      exactTotalCount,
                                      isStartRange: false
                                    })
                                    handleRangeChange()
                                  }}
                                  onBlur={(e) => {
                                    const { handleRangeBlur } = handleRangeInput({
                                      value: e.target.value,
                                      exactTotalCount,
                                      isStartRange: false
                                    })
                                    handleRangeBlur()
                                  }}
                                  inputProps={{
                                    min: 1,
                                    max: exactTotalCount,
                                    step: 1
                                  }}
                                  size='small'
                                  disabled={
                                selectedRows.length > 0 &&
                                selectedListLeads?.docs?.every((row) =>
                                  selectedRows.includes(row._id)
                                )
                              }
                                  error={
                                downloadEndRange &&
                                (Number(downloadEndRange) < 1 ||
                                  Number(downloadEndRange) > exactTotalCount)
                              }
                                  sx={{
                                    flex: 1,
                                    backgroundColor:
                                  selectedRows.length > 0 &&
                                  selectedListLeads?.docs?.every((row) =>
                                    selectedRows.includes(row._id)
                                  )
                                    ? '#f5f5f5'
                                    : 'white',
                                    borderRadius: '8px',
                                    '& div fieldset': {
                                      borderRadius: '8px'
                                    },
                                    '& div input': {
                                      py: 0.5,
                                      fontSize: '13px',
                                      fontWeight: 400
                                    }
                                  }}
                                />
                              </Box>

                              <Typography
                                variant='caption'
                                sx={{
                                  mb: 1,
                                  color: 'text.secondary',
                                  fontSize: '11px'
                                }}
                              >
                                Enter the range of leads to download (1 to {exactTotalCount})
                              </Typography>

                              {/* Validation Error Messages */}
                              {rangeValidationErrors.map(
                                ({ condition, message }, index) =>
                                  condition && (
                                    <Typography
                                      key={index}
                                      variant='caption'
                                      sx={{
                                        color: 'error.main',
                                        fontSize: '10px',
                                        mb: 0.5
                                      }}
                                    >
                                      {message}
                                    </Typography>
                                  )
                              )}
                            </MenuItem>

                            {/* Action Buttons */}
                            <Box
                              sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 1, p: 2 }}
                            >
                              <Button
                                onClick={() => {
                                  setRangeDownloadAnchorEl(null)
                                  setDownloadStartRange('')
                                  setDownloadEndRange('')
                                  setSelectedRows([])
                                  setSelectedRowData([])
                                }}
                                variant='outlined'
                                size='small'
                                sx={{
                                  borderColor: '#E4E4E5',
                                  color: theme.palette.primary.primaryText,
                                  fontSize: '12px',
                                  px: 2,
                                  '&:hover': {
                                    borderColor: theme.palette.primary.main
                                  }
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={() => {
                                  // Confirm the selection and close the menu
                                  setRangeDownloadAnchorEl(null)
                                }}
                                disabled={
                              !downloadStartRange || !downloadEndRange || commonBtnDisabledCondition
                            }
                                variant='contained'
                                size='small'
                                sx={{
                                  bgcolor: theme.palette.primary.main,
                                  fontSize: '12px',
                                  px: 2,
                                  '&:hover': {
                                    bgcolor: '#1b5cc8'
                                  }
                                }}
                              >
                                OK
                              </Button>
                            </Box>
                          </Menu>
                        </Box>
                        <Typography
                          sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            lineHeight: '17.64px',
                            letterSpacing: '0px',
                            color: alpha(theme.palette.primary.primaryText, 0.8),
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {new Intl.NumberFormat('en-US').format(exactTotalCount || 0)} Results
                          {downloadStartRange && downloadEndRange && (
                            <>
                              {' | '}
                              <span style={{ color: theme.palette.primary.primaryText }}>
                                {selectedRows.length > 0 &&
                            selectedListLeads?.docs?.every((row) => selectedRows.includes(row._id))
                                  ? `${selectedListLeads?.docs?.length || 0} selected (this page)`
                                  : `${Math.abs(
                                  Number(downloadEndRange) - Number(downloadStartRange) + 1
                                )} selected`}
                              </span>
                              <Button
                                onClick={() => {
                                  setDownloadStartRange('')
                                  setDownloadEndRange('')
                                  setSelectedRows([])
                                  setSelectedRowData([])
                                }}
                                sx={{
                                  ml: 1,
                                  minWidth: 'auto',
                                  p: 0,
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  color: theme.palette.primary.main,
                                  textTransform: 'none',
                                  '&:hover': {
                                    backgroundColor: 'transparent'
                                  }
                                }}
                              >
                                Clear
                              </Button>
                            </>
                          )}
                        </Typography>
                      </Box>
                      <Box sx={{ display: isSmallScreen ? 'block' : 'none' }}>
                        <IconButton sx={{ border: '1px solid  #D7D9E6', borderRadius: '6px', color: '#000' }} onClick={handleOpenMenu}>
                          <GridMoreVertIcon />
                        </IconButton>
                        <Menu
                          anchorEl={anchorEl}
                          open={open}
                          onClose={handleCloseMenu}
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        >
                          {selectedRows.length > 0 && !masterLists && (
                            <MenuItem
                              onClick={() => {
                                handleRowDeleteConfirmation()
                                handleCloseMenu()
                              }}
                            >
                              Delete Selected
                            </MenuItem>
                          )}

                          {selectedList && !selectedRows.length && !masterLists && (
                            <MenuItem
                              onClick={() => {
                                handleDeleteConfirmation()
                                handleCloseMenu()
                              }}
                            >
                              Delete List
                            </MenuItem>
                          )}

                          {selectedRows.length > 0 && (
                            <MenuItem
                              disabled={downloadStartRange && downloadEndRange} onClick={() => {
                                handleConfirmListDownload()
                                handleCloseMenu()
                              }}
                            >
                              Add to List
                            </MenuItem>
                          )}

                          {selectedList && !selectedRows.length && !masterLists && (
                            <MenuItem onClick={() => {
                              handleClickOpenImportLeadsDialog()
                              handleCloseMenu()
                            }}
                            >
                              Import
                            </MenuItem>
                          )}

                          {activeTab === 'people' && selectedListLeads?.docs?.length > 0 && selectedList && !selectedRows.length && !masterLists && (
                            <MenuItem onClick={() => {
                              handleClickOpen()
                              handleCloseMenu()
                            }}
                            >
                              Enrich Leads
                            </MenuItem>
                          )}

                          {activeTab === 'company' && (
                            <MenuItem
                              disabled={selectedRows.length === 0}
                              onClick={() => {
                                handleNavigateToLeadFinder()
                                handleCloseMenu()
                              }}
                            >
                              Find Employees
                            </MenuItem>
                          )}
                        </Menu>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', sm: 'fit-content' } }}>
                      {activeTab === 'people' && (
                        <Button
                          variant='contained'
                          sx={{
                            p: '10px 10px 10px 14px',
                            gap: '6px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: {
                              xs: '50%',
                              sm: 'auto'
                            }
                          }}
                          disabled={
                        selectedRows.length === 0 && (!downloadStartRange || !downloadEndRange)
                      }
                          onClick={() => setAddToCampaignDialogOpen(true)}
                        >
                          <Send
                            sx={{
                              height: '16px',
                              width: '16px',
                              stroke: selectedRows.length > 0 || (downloadStartRange && downloadEndRange) ? '#fff' : '#8181B0'
                            }}
                          />
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 600,
                              lineHeight: '17.64px',
                              letterSpacing: '0em',
                              color:
                          selectedRows.length > 0 || (downloadStartRange && downloadEndRange)
                            ? '#fff'
                            : `${theme.palette.primary.primaryText}`
                            }}
                          >
                            Add to Campaign
                          </Typography>
                        </Button>
                      )}
                      <Button
                        variant='contained'
                        sx={{
                          display: { xs: 'none', sm: 'flex' },
                          p: '10px 16px 10px 14px',
                          gap: '6px',
                          justifyContent: 'center',
                          alignItems: 'center',
                          color: 'black'
                        }}
                        disabled={selectedRows.length === 0 || (downloadStartRange && downloadEndRange)}
                        onClick={handleConfirmListDownload}
                      >
                        <AddIcon sx={{ height: '18px', width: '18px', color: selectedRows.length > 0 && !(downloadStartRange && downloadEndRange) ? '#fff' : '#8181B0' }} />
                        <Typography
                          sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            lineHeight: '17.64px',
                            letterSpacing: '0em',
                            color:
                          selectedRows.length > 0 && !(downloadStartRange && downloadEndRange)
                            ? '#fff'
                            : `${theme.palette.primary.primaryText}`
                          }}
                        >
                          Add to List
                        </Typography>
                      </Button>
                      <Button
                        variant='contained'
                        sx={{
                          p: '10px 16px 10px 14px',
                          gap: '6px',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          color: 'black',
                          width: {
                            xs: '50%',
                            sm: 'auto'
                          }
                        }}
                        disabled={
                        ((!downloadStartRange || !downloadEndRange) &&
                          (!selectedRowData || selectedRows.length === 0)) ||
                        (downloadStartRange && downloadEndRange && commonBtnDisabledCondition)
                      }
                        onClick={
                        selectedRows.length > 0
                          ? () => handleDownloadSelectedLeads(false)
                          : handleRangeDownload
                      }
                      >
                        <ExportIcon
                          sx={{
                            height: '16px',
                            width: '16px',
                            stroke: selectedRows.length > 0 || (downloadStartRange && downloadEndRange) ? '#fff' : '#8181B0'
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            lineHeight: '17.64px',
                            letterSpacing: '0em',
                            color:
                          selectedRows.length > 0 || (downloadStartRange && downloadEndRange)
                            ? '#fff'
                            : `${theme.palette.primary.primaryText}`
                          }}
                        >
                          Export
                        </Typography>
                      </Button>
                    </Box>

                  </Box>
                )}

                {/* DataGrid Box */}
                <DataGrid
                  {...dataGridProps}
                  className={classes.customDataGrid}
                  sx={{
                    border: '1px solid #D7D9E6',
                    borderRadius: '6px',
                    filter: downloadStartRange && downloadEndRange ? 'blur(2px)' : 'none',
                    transition: 'filter 0.3s ease-in-out',
                    pointerEvents: downloadStartRange && downloadEndRange ? 'none' : 'auto',
                    '& .MuiDataGrid-cell': {
                      borderBottom: '1px solid #E4E4E5'
                    },
                    '& .MuiDataGrid-columnHeaders': {
                      bgcolor: '#F2F4F6',
                      borderBottom: '1px solid #E4E4E5'
                    },
                    '& .MuiDataGrid-footerContainer': {
                      bgcolor: '#F2F4F6',
                      borderTop: '1px solid #E4E4E5',
                      borderBottomRightRadius: '6px',
                      borderBottomLeftRadius: '6px'
                    },
                    '& .MuiDataGrid-columnHeaderTitle': {
                      fontWeight: 700,
                      color: theme.palette.primary.primaryText
                    },
                    ...(selectedListLeads?.docs?.length === 0 && {
                      overflowX: 'hidden',
                      '& .MuiDataGrid-virtualScroller': {
                        overflowX: 'hidden'
                      }
                    }),
                    width: '100%',
                    '& .MuiDataGrid-columnSeparator': { display: 'none' },
                    '& .MuiDataGrid-virtualScroller': { marginTop: '-2px' },
                    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': {
                      width: '6px',
                      height: '6px'
                    },
                    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-track': {},
                    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb': {
                      backgroundColor: theme.palette.grey[300]
                    },
                    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb:hover': {
                      background: theme.palette.grey[400]
                    },
                    '& .MuiList-root.MuiMenu-list': {
                      width: '100px'
                    }
                  }}
                  slots={{
                    baseCheckbox: CustomCheckbox,
                    columnMenu: CustomColumnMenu,
                    columnMenuIcon: () => null,
                    footer: () => (
                      <CustomPaginationFooter
                        paginationModel={paginationModel}
                        onPaginationModelChange={setPaginationModel}
                        rowCount={exactTotalCount}
                      />
                    )
                  }}
                />
              </Box>
              )
            : (
              <Box
                sx={{
                  height: '100%',
                  width: { xs: '100%', md: 'calc(75% - 8px)' },
                  bgcolor: 'white',
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  boxShadow: '0px 12px 15px 0px #4B71970D'

                }}
              >
                <Box
                  sx={{
                    height: 'fit-content',
                    width: '50%',
                    border: `1px solid ${theme?.palette.primary.main}`,
                    borderRadius: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 2,
                    bgcolor: alpha(theme?.palette.primary.main, 0.1),
                    p: 2
                  }}
                >
                  <ListIcon />
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: { xs: '14px', sm: '16px' },
                      color: theme.palette.primary.primaryText
                    }}
                  >
                    Please select a list from the side panel to view the leads
                  </Typography>
                </Box>
              </Box>
              )}
        </Box>

        {/* New List Dialog */}
        <Dialog
          open={newListDialogOpen}
          onClose={() => setNewListDialogOpen(false)}
          PaperProps={{
            sx: {
              borderRadius: 2,
              width: '100%',
              maxWidth: 480
            }
          }}
        >
          <DialogTitle
            sx={{
              fontSize: '20px',
              fontWeight: 700,
              color: theme.palette.primary.primaryText
            }}
          >
            {activeTab === 'people' ? 'Create New People List' : 'Create New Company List'}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin='dense'
              label='List Name'
              fullWidth
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: '#E4E4E5'
                  },
                  '&:hover fieldset': {
                    borderColor: theme.palette.primary.main
                  }
                }
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setNewListDialogOpen(false)}
              variant='outlined'
              sx={{
                borderColor: '#E4E4E5',
                color: theme.palette.primary.primaryText,
                '&:hover': {
                  borderColor: theme.palette.primary.main
                }
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleNewList}
              disabled={!newListName.trim() || isCreating}
              variant='contained'
              sx={{
                bgcolor: theme.palette.primary.main,
                '&:hover': {
                  bgcolor: '#1b5cc8'
                }
              }}
            >
              {isCreating ? <CircularProgress size={24} /> : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={openVerified} onClose={handleClose}>
          <DialogTitle>Enrich Leads</DialogTitle>
          <DialogContent>
            <FormControlLabel
              control={
                <Checkbox checked={verified} onChange={handleCheckboxChange} name='verifyLeads' />
              }
              label='Would you like to validate the email addresses?'
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button onClick={() => handleEnrichLeadsList()}>Submit</Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <ConfirmationDialog
          open={deleteConfirmationOpen}
          onClose={() => setDeleteConfirmationOpen(false)}
          onConfirm={handleConfirmedDelete}
          title='Confirm Delete'
          content='Are you sure you want to delete this list?'
          confirmText='Delete'
          cancelText='Cancel'
          confirmColor='error'
        />

        <ConfirmationDialog
          open={deleteRowConfirmationOpen}
          onClose={() => setDeleteRowConfirmationOpen(false)}
          onConfirm={handleConfirmedPostRow}
          title='Confirm Delete'
          content="Are you sure you want to delete the selected lead's?"
          confirmText='Delete'
          cancelText='Cancel'
          confirmColor='error'
        />

        {/* Add to Campaign Dialog */}
        <Dialog
          open={addToCampaignDialogOpen}
          onClose={() => setAddToCampaignDialogOpen(false)}
          PaperProps={{
            sx: {
              borderRadius: 2,
              width: '100%',
              maxWidth: 480
            }
          }}
        >
          <DialogTitle
            sx={{
              fontSize: '20px',
              fontWeight: 700,
              color: theme.palette.primary.primaryText
            }}
          >
            Add to Campaign
          </DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Select Campaign</InputLabel>
              <Select
                value={selectedCampaign}
                label='Select Campaign'
                onChange={(e) => setSelectedCampaign(e.target.value)}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      maxHeight: 300
                    }
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#E4E4E5'
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main
                  }
                }}
              >
                {campaigns?.updatedEmail?.map((campaign) => (
                  <MenuItem key={campaign._id} value={campaign._id}>
                    {campaign.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Checkbox
                  icon={<OffCheckboxCustomIcon />}
                  checkedIcon={<OnCheckboxCustomIcon />}
                  checked={leadDuplicate}
                  onChange={(e) => setLeadDuplicate(e.target.checked)}
                />
              }
              label='Remove Duplicates Across Campaigns'
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '13px',
                  fontWeight: 500,
                  lineHeight: '16px',
                  color: `${theme.palette.primary.primaryText}`
                },
                mt: 2
              }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  icon={<OffCheckboxCustomIcon />}
                  checkedIcon={<OnCheckboxCustomIcon />}
                  checked={bounceCheck}
                  onChange={(e, value) => setBounceCheck(value)}
                />
              }
              label='Skip Bounced Leads'
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '13px',
                  fontWeight: 500,
                  lineHeight: '16px',
                  color: `${theme.palette.primary.primaryText}`
                }
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setAddToCampaignDialogOpen(false)}
              variant='outlined'
              sx={{
                borderColor: '#E4E4E5',
                color: theme.palette.primary.primaryText,
                '&:hover': {
                  borderColor: theme.palette.primary.main
                }
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddToCampaign}
              disabled={!selectedCampaign}
              variant='contained'
              sx={{
                bgcolor: theme.palette.primary.main,
                '&:hover': {
                  bgcolor: '#1b5cc8'
                }
              }}
            >
              Add
            </Button>
          </DialogActions>
        </Dialog>

        {/* import Dialog */}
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

                  </Box>
                </>
                )
              : activeStep === 1
                ? (
                  <ListCsv
                    selectedList={selectedList}
                    onLeadsCreate={onLeadsCreate}
                    setSnackbarMsg={setSnackbarMsg}
                    setSnackbarOpen={setSnackbarOpen}
                    setIsImportLeadsDialogOpen={setIsImportLeadsDialogOpen}
                    exactTotalCount={selectedListLeads?.total}
                    refetchLeads={refetchLeads}
                    refetchLists={refetchLists}
                  />
                  )
                : null}
          </DialogContent>
        </Dialog>

        {/* ListDetailModal when we have a selected lead */}
        {isLeadDetailDrawerOpen && (
          <ListDetailModal
            isOpen={isLeadDetailDrawerOpen}
            onClose={handleLeadDetailDrawerClose}
            user={selectedListLeads?.docs?.find((lead) => lead._id === rowClickedId) || null}
            handleAddToListClick={() => {
              handleLeadDetailDrawerClose()
              // list addition logic here
            }}
            handleAddToCampaignClick={() => {
              setIsConfirmingLeads(true)
              // Add the selected lead to the campaign
              const leadToAdd = selectedListLeads?.docs?.find((lead) => lead._id === rowClickedId)
              if (leadToAdd) {
                setSelectedRows([leadToAdd._id])
                setSelectedRowData([leadToAdd])
                handleLeadDetailDrawerClose()
                setAddToCampaignDialogOpen(true)
              }
              setIsConfirmingLeads(false)
            }}
            isConfirmingLeads={isConfirmingLeads}
            activeTab={activeTab}
          />
        )}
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

        <Dialog open={openListDialog}>
          <ExportCsvDialog
            openDialog={openListDialog}
            handleCloseDialog={handleCloseListDialog}
            handleDownloadCsvClick={handleDownloadCsvClick}
            verifyLeads={verifyLeads}
            setVerifyLeads={setVerifyLeads}
            list
            setListId={setListId}
            listId={listId}
            listReq
            selectedList={selectedList}
            alignment={activeTab === 'people' ? 'People' : 'Companies'}
            isFromListPage
          />
        </Dialog>

        {/* Range Download Dialog */}
        <Dialog
          open={rangeDownloadDialogOpen}
          onClose={() => setRangeDownloadDialogOpen(false)}
          PaperProps={{
            sx: {
              borderRadius: 2,
              width: '100%',
              maxWidth: 400
            }
          }}
        >
          <DialogTitle
            sx={{
              fontSize: '20px',
              fontWeight: 700,
              color: theme.palette.primary.primaryText
            }}
          >
            Download Range
          </DialogTitle>
          <DialogContent>
            <Typography variant='body2' sx={{ mb: 2, color: 'text.secondary' }}>
              Total leads available: {exactTotalCount}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                label='Start (From)'
                type='number'
                value={downloadStartRange}
                onChange={(e) => setDownloadStartRange(e.target.value)}
                inputProps={{ min: 1, max: exactTotalCount }}
                fullWidth
                size='small'
              />
              <TextField
                label='End (To)'
                type='number'
                value={downloadEndRange}
                onChange={(e) => setDownloadEndRange(e.target.value)}
                inputProps={{ min: 1, max: exactTotalCount }}
                fullWidth
                size='small'
              />
            </Box>
            <Typography variant='caption' sx={{ mt: 1, display: 'block', color: 'text.secondary' }}>
              Enter the range of leads to download (e.g., 1 to 100)
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => {
                setRangeDownloadDialogOpen(false)
                setDownloadStartRange('')
                setDownloadEndRange('')
              }}
              variant='outlined'
              sx={{
                borderColor: '#E4E4E5',
                color: theme.palette.primary.primaryText,
                '&:hover': {
                  borderColor: theme.palette.primary.main
                }
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRangeDownload}
              disabled={!downloadStartRange || !downloadEndRange || isRangeDownloading}
              variant='contained'
              sx={{
                bgcolor: theme.palette.primary.main,
                '&:hover': {
                  bgcolor: '#1b5cc8'
                }
              }}
            >
              {isRangeDownloading ? <CircularProgress size={20} /> : 'Download'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Mobile bottom drawer for list selection */}
        <Drawer
          anchor='bottom'
          open={isMobile && openMobileListsDrawer}
          onClose={() => setOpenMobileListsDrawer(false)}
          sx={{
            '& .MuiDrawer-paper': {
              borderTopLeftRadius: '12px',
              borderTopRightRadius: '12px',
              maxHeight: '80vh'
            }
          }}
        >
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography sx={{ fontWeight: 700, color: theme.palette.primary.primaryText }}>Select List</Typography>
              <IconButton onClick={() => setOpenMobileListsDrawer(false)}>
                <CloseOutlined />
              </IconButton>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                placeholder='Search lists...'
                value={searchTerm}
                onChange={handleSearch}
                variant='outlined'
                size='small'
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: '#E4E4E5', borderRadius: '8px' },
                    '&:hover fieldset': { borderColor: theme.palette.primary.main }
                  }
                }}
              />
              <Box sx={{ overflowY: 'auto' }}>
                {listsLoading
                  ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress size={24} />
                    </Box>
                    )
                  : displayedLists.length === 0
                    ? (
                      <Alert severity='info' sx={{ mt: 2 }}>
                        No lists found
                      </Alert>
                      )
                    : (
                      <List sx={{ pt: 0 }}>
                        {displayedLists.map((list) => (
                          <ListItem
                            key={list._id}
                            onClick={() => {
                              setSelectedList(list?._id)
                              setMasterLists(list?.masterLists)
                              setOpenMobileListsDrawer(false)
                            }}
                            sx={{
                              width: '100%',
                              p: 1,
                              boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                              '&:hover': { boxShadow: '0 1px 2px rgba(0,0,0,0.10)' },
                              mb: '13px',
                              border:
                                selectedList === list?._id
                                  ? `2px solid ${theme?.palette.primary.main}`
                                  : '1px solid var(--Border-Light, #E4E4E5)',
                              borderRadius: 2
                            }}
                          >
                            <ListItemText
                              primary={
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: { sm: '10px', md: '12px', lg: '14px' },
                                    color: `${theme?.palette.primary.primaryText}`,
                                    lineHeight: '16px',
                                    letterSpacing: '0em'
                                  }}
                                >
                                  {list.name}{' '}
                                  {list.masterLists && (
                                    <Typography component='span' sx={{ fontSize: '12px', color: `${theme?.palette.primary.primaryText}`, fontWeight: 500, lineHeight: '16px', letterSpacing: '0em' }}>
                                      (not editable)
                                    </Typography>
                                  )}
                                </Typography>
                              }
                            />
                            {selectedList === list?._id && (
                              <Chip
                                label={selectedListLeads?.total || 0}
                                size='small'
                                sx={{
                                  background: '#E6F0FF',
                                  fontWeight: 500,
                                  fontSize: '14px',
                                  borderRadius: '43px',
                                  border: '1px solid #3F4FF836',
                                  color: 'black'
                                }}
                              />
                            )}
                            <ChevronRightIcon sx={{ color: '#8181B0', fontSize: { xs: '20px', sm: '20px', md: '22px' } }} />
                          </ListItem>
                        ))}
                      </List>
                      )}
              </Box>
            </Box>
          </Box>
        </Drawer>

      </Box>
    </Box>
  )
}

export default LeadsListView
