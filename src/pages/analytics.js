import React, { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
  Popover,
  Tabs,
  Tab,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  useMediaQuery,
  alpha,
  styled
} from '@mui/material'
import { timezoneArray } from 'src/assets/data'
import PropTypes from 'prop-types'
import ReactApexChart from 'react-apexcharts'
import { DropDown } from 'src/assets/general/DropDown'
import { CalendarIcon } from 'src/assets/general/CalendarIcon'
import { FilterIcon } from 'src/assets/general/FilterIcon'
import { useTheme } from '@mui/styles'
import {
  useGetAccountAnalyticsMutation,
  useAnalyticsMutation
} from 'src/services/campaign-service'
import { generateDates } from 'src/utils/util.js'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { PlayIcon } from 'src/assets/general/PlayIcon'
import { PauseIcon } from 'src/assets/general/PauseIcon'
import { CompletedIcon } from 'src/assets/general/CompletedIcon'
import { AiOutlineClose } from 'react-icons/ai'

import toast from 'react-hot-toast'
import LoadingButton from '@mui/lab/LoadingButton'
import { CloseOutlined, CalendarToday, Share } from '@mui/icons-material'
import RefreshButton from 'src/components/RefreshButton'
import { useSelector } from 'react-redux'
import { useAuth } from 'src/auth/auth'
import { useGetMeAndWorkspaceQuery } from 'src/services/user-service'
import moment from 'moment-timezone'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'
import Pagination from '@components/Pagination'
import { getPaginatedData } from '@utils/helperFunctions'

const StyledTabs = styled(Tabs)(({ theme }) => ({
  backgroundColor: '#E1E3EC',
  minHeight: '44px',
  padding: 4,
  width: '100%',
  maxWidth: '496px',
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

const scrollBarStyle = {
  // width
  '&::-webkit-scrollbar': {
    width: '8px',
    height: '8px'
  },

  // Track
  '&::-webkit-scrollbar-track': {
    borderRadius: '60px',
    width: '4px',
    backgroundColor: '#F2F4F6'
  },

  // /* Handle */
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: '#E4E4E5',
    borderRadius: '10px',
    border: '1px solid rgba(0, 0, 0, 0)'
  },

  // /* Handle on hover */
  '&::-webkit-scrollbar-thumb:hover': {
    backgroundColor: '#d5d5d5'
  }
}

function CustomTabPanel (props) {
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
        <Box sx={{ p: 0, mt: '1rem' }}>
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
const ActionStats = ({ item }) => {
  const theme = useTheme()
  return (
    <Grid item xs={6} sm={3} md={2} lg={2} xl={2} sx={{ width: '100%' }}>
      <Typography
        sx={{
          fontSize: '14px',
          fontWeight: 700,
          lineHeight: '17.64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          color: `${theme.palette.primary.primaryText}`
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mr: 1,
            width: '32px',
            height: '32px',
            flexShrink: 0
          }}
        >
          {item.icon}
        </Box>
        <Box flexDirection='column' sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontSize: '13px',
              fontWeight: '400',
              color: theme.palette.grey[500],
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {item.label}
          </Typography>

          <Typography
            sx={{
              fontSize: '14px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: 0.5,
              whiteSpace: 'nowrap'
            }}
          >
            {item.value}
            {item.percentage !== null && (
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: '700',
                  color: theme.palette.grey[600]
                }}
              >
                ({item.percentage}%)
              </Typography>
            )}
          </Typography>
        </Box>
      </Typography>
    </Grid>
  )
}

function a11yProps (index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

const filterButtons = (theme) => [
  {
    name: 'Active Status',
    value: 'active',
    icon: (active) => (
      <PlayIcon
        color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`}
      />
    )
  },

  {
    name: 'On Pause',
    value: 'paused',
    icon: (active) => (
      <PauseIcon
        color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`}
      />
    )
  },

  {
    name: 'Completed',
    value: 'completed',
    icon: (active) => (
      <CompletedIcon
        color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`}
      />
    )
  }
]

const timelineButtons = [
  {
    name: 'Last 7 Days',
    value: { start: new Date().setDate(new Date().getDate() - 7), end: Date.now() }
  },
  {
    name: 'Month To Date',
    value: { start: new Date().setDate(1), end: Date.now() }
  },
  {
    name: 'Last 4 Weeks',
    value: { start: new Date().setDate(new Date().getDate() - 28), end: Date.now() }
  },
  {
    name: 'Last 3 Months',
    value: { start: new Date().setMonth(new Date().getMonth() - 3), end: Date.now() }
  },
  {
    name: 'Last 6 Months',
    value: { start: new Date().setMonth(new Date().getMonth() - 6), end: Date.now() }
  },
  {
    name: 'Last 12 Months',
    value: { start: new Date().setMonth(new Date().getMonth() - 12), end: Date.now() }
  }
]

const Page = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [value, setValue] = useState(0)
  const [timeline, setTimeline] = useState(timelineButtons[2])
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [dateRange, setDateRange] = useState(timelineButtons[2].value)
  const [filter, setFilter] = useState(null)
  const [campaignAnalyticsData, setCampaignAnalyticsData] = useState([])
  const [accountAnalyticsData, setAccountAnalyticsData] = useState([])
  const [analytics, { isLoading: isLoadingAnalytics }] = useAnalyticsMutation()
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const [refresh, setRefresh] = useState(false)
  const [timezone, setTimezone] = useState('')
  const [campaignPage, setCampaignPage] = useState(1)
  const [campaignPageLimit, setCampaignPageLimit] = useState(10)
  const [accountPage, setAccountPage] = useState(1)
  const [accountPageLimit, setAccountPageLimit] = useState(10)

  const handleSelectFilter = (filter) => {
    setFilter(filter)
  }
  const [workspaceId, setWorkspaceId] = useState()
  const workspace = useSelector((state) => state.workspace)
  useEffect(() => {
    setWorkspaceId(workspace?._id)
    if (workspace?.timezone) {
      const timezoneValue = workspace.timezone.split(' ')[0]
      setTimezone(timezoneValue)
    } else {
      setTimezone('')
    }
  }, [workspace])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (workspaceId) {
        const { campaignAnalytics, accountAnalytics } = await analytics({
          filter: filter?.value,
          workspaceId
        }).unwrap()
        setCampaignAnalyticsData(campaignAnalytics)
        setAccountAnalyticsData(accountAnalytics)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [filter, analytics, refresh, workspaceId])

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }
  const { canEdit } = useAuth()

  const legendItems = [
    { label: 'Sent', color: '#4F46E5' },
    { label: 'Opened', color: '#F97316' },
    { label: 'Clicked', color: '#22C55E' },
    { label: 'Replied', color: '#A855F7' }
  ]

  const createSeries = ({ sent, open, uniqueOpen, reply, click, uniqueClick }) => [
    {
      name: 'Sent',
      type: 'bar',
      data: sent
    },
    {
      name: 'Opens',
      type: 'bar',
      data: open
    },
    {
      name: 'Unique Opens',
      type: 'bar',
      data: uniqueOpen
    },
    {
      name: 'Replies',
      type: 'line',
      data: reply
    },
    {
      name: 'Clicks',
      type: 'line',
      data: click
    },
  ]

  const [series, setSeries] = useState([])
  const [dialogChartseries, setDialogChartSeries] = useState([])
  const [dialogChartOptions, setDialogChartOptions] = useState({
    chart: {
      id: 'analytics-chart-dialog',
      height: 200,
      type: 'line',
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      },
      foreColor: '#8181B0',
      fontFamily: 'Plus Jakarta Sans, sans-serif'
    },

    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 2,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
        columnWidth: '80%',
        barHeight: '70%',
        distributed: false,
        rangeBarOverlap: true,
        rangeBarGroupRows: true,
        hideZeroBarsWhenGrouped: false,
        isDumbbell: false,
        dumbbellColors: undefined,
        isFunnel: false,
        isFunnel3d: true,
        colors: {
          ranges: [
            {
              from: 0,
              to: 10,
              color: undefined
            }
          ],
          backgroundBarColors: [],
          backgroundBarOpacity: 1,
          backgroundBarRadius: 0
        },
        dataLabels: {
          position: 'top',
          maxItems: 100,
          hideOverflowingLabels: true,
          orientation: 'horizontal',
          total: {
            enabled: false,
            formatter: undefined,
            offsetX: 0,
            offsetY: 0,
            style: {
              color: '#8181B0',
              fontSize: '12px',
              fontFamily: undefined,
              fontWeight: 600
            }
          }
        }
      }
    },
    stroke: {
      show: true,
      curve: ['smooth', 'smooth', 'straight', 'smooth', 'straight', 'straight'],
      lineCap: 'round',
      colors: undefined,
      width: 2,
      dashArray: 0
    },
    legend: {
      markers: {
        width: 5,
        height: 5,
        shape: 'circle',
        size: 5
      },
      itemMargin: {
        horizontal: 10,
        vertical: 2
      }
    },
    labels: [],
    xaxis: {
      tickAmount: 6, // 12
      labels: {
        rotate: 0
      }
    },
    markers: {
      size: 0
    },
    grid: {
      show: true,
      borderColor: '#E6E6E6',
      strokeDashArray: 4,
      position: 'back',
      xaxis: {
        lines: {
          show: false
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      },
      row: {
        colors: undefined,
        opacity: 0.5
      },
      column: {
        colors: undefined,
        opacity: 0.5
      },
      padding: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      }
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: function (y) {
          if (typeof y !== 'undefined') {
            return y.toFixed(0)
          }
          return y
        }
      }
    },
    fill: {
      type: 'solid',
      opacity: 1
    },
    colors: [
      '#6500EF',
      '#FF7000',
      `${theme.palette.primary.main}`,
      '#C867F4',
      '#00AA38',
      '#6CE6E1'
    ]
  })
  const [options, setOptions] = useState({
    chart: {
      id: 'analytics-chart',
      height: 200,
      type: 'line',
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      },
      foreColor: '#8181B0',
      fontFamily: 'Plus Jakarta Sans, sans-serif'
    },

    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 2,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
        columnWidth: '40%',
        barHeight: '70%',
        distributed: false,
        rangeBarOverlap: true,
        rangeBarGroupRows: true,
        hideZeroBarsWhenGrouped: false,
        isDumbbell: false,
        dumbbellColors: undefined,
        isFunnel: false,
        isFunnel3d: true,
        colors: {
          ranges: [
            {
              from: 0,
              to: 10,
              color: undefined
            }
          ],
          backgroundBarColors: [],
          backgroundBarOpacity: 1,
          backgroundBarRadius: 0
        },
        dataLabels: {
          position: 'top',
          maxItems: 100,
          hideOverflowingLabels: true,
          orientation: 'horizontal',
          total: {
            enabled: false,
            formatter: undefined,
            offsetX: 0,
            offsetY: 0,
            style: {
              color: '#8181B0',
              fontSize: '12px',
              fontFamily: undefined,
              fontWeight: 600
            }
          }
        }
      }
    },
    stroke: {
      show: true,
      curve: ['smooth', 'smooth', 'straight', 'smooth', 'straight', 'straight'],
      lineCap: 'round',
      colors: undefined,
      width: 2,
      dashArray: 0
    },
    legend: {
      markers: {
        width: 5,
        height: 5,
        shape: 'circle',
        size: 5
      },
      itemMargin: {
        horizontal: 10,
        vertical: 2
      }
    },
    labels: [],
    xaxis: {
      tickAmount: isMobile ? 6 : 12 // 12
    },
    markers: {
      size: 0
    },
    grid: {
      show: true,
      borderColor: '#E6E6E6',
      strokeDashArray: 4,
      position: 'back',
      xaxis: {
        lines: {
          show: false
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      },
      row: {
        colors: undefined,
        opacity: 0.5
      },
      column: {
        colors: undefined,
        opacity: 0.5
      },
      padding: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 5
      }
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: function (y) {
          if (typeof y !== 'undefined') {
            return y.toFixed(0)
          }
          return y
        }
      }
    },
    fill: {
      type: 'solid',
      opacity: 1
    },
    colors: [
      '#6500EF',
      '#FF7000',
      `${theme.palette.primary.main}`,
      '#C867F4',
      '#00AA38',
      '#6CE6E1'
    ]
  })
  useEffect(() => {
    setOptions({
      ...options,
      xaxis: {
        tickAmount: isMobile ? 6 : 12 // 12
      }
    })
  }, [isMobile])

  const [total, setTotal] = useState({
    sent: 0,
    open: 0,
    reply: 0,
    click: 0,
    opportunities: 0
  })
  const actionStatObj = [
    {
      label: 'Contacted',
      value: total?.sent ?? 0,
      percentage: null,
      icon: <img src='assets/anlyatics_Img/contacted.png' alt='Contacted' width={32} height={32} />
    },
    {
      label: 'Opened',
      value: total?.open ?? 0,
      percentage: total?.sent ? Math.trunc((total.open * 100) / total.sent) : 0,
      icon: <img src='assets\anlyatics_Img\open.png' alt='Opened' width={32} height={32} />
    },
    {
      label: 'Links Clicked',
      value: total?.click ?? 0,
      percentage: total?.sent ? Math.trunc((total.click * 100) / total.sent) : 0,
      icon: (
        <img
          src='assets\anlyatics_Img\Linkes clicked.png'
          alt='Links clicked'
          width={32}
          height={32}
        />
      )
    },
    {
      label: 'Replied',
      value: total?.reply ?? 0,
      percentage: total?.sent ? Math.trunc((total.reply * 100) / total.sent) : 0,
      icon: <img src='assets\anlyatics_Img\Replied.png' alt='Replied' width={32} height={32} />
    },
    {
      label: 'Opportunities',
      value: total?.opportunities ?? 0,
      percentage: total?.sent ? Math.trunc((total.opportunities * 100) / total.sent) : 0,
      icon: <img src='assets\anlyatics_Img\opp.png' alt='Opportunities' width={32} height={32} />
    }
  ]


  const [getAccountAnalytics] = useGetAccountAnalyticsMutation()

  const fetchGraphData = useCallback(async () => {
    setSeries([])
    setDialogChartSeries([])
    const { start, end } = dateRange
    const { graph, total } = await getAccountAnalytics({
      start,
      end,
      filter: filter?.value,
      workspaceId
    }).unwrap()

    setTotal(total)

    const labels = []
    const dialogChartLabels = []
    const sent = []
    const open = []
    const uniqueOpen = []
    const reply = []
    const click = []
    const uniqueClick = []

    const dates = generateDates(start, end, timezone)

    for (const date of dates) {
      const label = moment.tz(date, timezone).format('MMM DD')
      const data = graph.find((data) => data._id === date)
      labels.push(label)
      dialogChartLabels.push(label?.split(' '))
      sent.push(data?.sent ?? 0)
      open.push(data?.open ?? 0)
      uniqueOpen.push(data?.uniqueOpen ?? 0)
      reply.push(data?.reply ?? 0)
      click.push(data?.click ?? 0)
      uniqueClick.push(data?.uniqueClick ?? 0)
    }

    setOptions((options) => {
      return { ...options, labels }
    })
    setDialogChartOptions((options) => {
      return { ...options, labels: dialogChartLabels }
    })
    setSeries(createSeries({ sent, open, uniqueOpen, reply, click, uniqueClick }))
    setDialogChartSeries(createSeries({ sent, open, uniqueOpen, reply, click, uniqueClick }))
  }, [dateRange, filter, getAccountAnalytics, workspaceId])

  useEffect(() => {
    if (workspaceId) {
      fetchGraphData()
    }
  }, [fetchGraphData, refresh, workspaceId])

  const [anchorEl, setAnchorEl] = useState(null)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const open = Boolean(anchorEl)
  const id = open ? 'simple-popover' : undefined

  const [anchorEl2, setAnchorEl2] = useState(null)

  const handleClick2 = (event) => {
    setAnchorEl2(event.currentTarget)
  }

  const handleClose2 = () => {
    setAnchorEl2(null)
  }

  const open2 = Boolean(anchorEl2)
  const id2 = open2 ? 'simple-popover' : undefined

  const handleApplyClick = () => {

    // Date, month, year of start date
    const startMonth = startDate.toDate().getMonth() + 1
    const startDateNum = startDate.toDate().getDate()
    const startYear = startDate.toDate().getFullYear()

    // Date, month, year of end date
    const endMonth = endDate.toDate().getMonth() + 1
    const endDateNum = endDate.toDate().getDate()
    const endYear = endDate.toDate().getFullYear()

    // formatted date strings
    const startDateString = `${startYear}-${startMonth < 10 ? '0' + startMonth : startMonth}-${
      startDateNum < 10 ? '0' + startDateNum : startDateNum
    }`
    const endDateString = `${endYear}-${endMonth < 10 ? '0' + endMonth : endMonth}-${
      endDateNum < 10 ? '0' + endDateNum : endDateNum
    }`

    // date to milliseconds
    const start = new Date(startDateString).getTime()
    const end = new Date(endDateString).getTime()

    setDateRange({ start, end })
    setAnchorEl2(null)
  }

  const [anchorEl3, setAnchorEl3] = useState(null)
  const handleClick3 = (event) => {
    setAnchorEl3(event.currentTarget)
  }
  const handleClose3 = () => {
    setAnchorEl3(null)
  }
  const open3 = Boolean(anchorEl3)
  const id3 = open3 ? 'simple-popover' : undefined

  const [downloading, setDownloading] = useState(false)

  const downloadChart = async (chartId) => {
    setDownloading(true)
    try {
      const chartInstance = window.Apex._chartInstances.find((chart) => chart.id === chartId)

      const base64 = await chartInstance.chart.dataURI()

      const downloadLink = document.createElement('a')
      downloadLink.href = base64.imgURI
      downloadLink.download = 'image.png'

      document.body.appendChild(downloadLink)

      downloadLink.click()

      document.body.removeChild(downloadLink)

      setTimeout(() => {
        setDownloading(false)
        toast.success('Chart downloaded!')
      }, 2000)
    } catch (err) {
      setDownloading(false)
      toast.error('Downloading failed!')
    }
  }

  const handleRefresh = () => {
    setRefresh(!refresh)
  }


  const handleWorkspaceChange = (newWorkspace) => {
  }

  const { data } = useGetMeAndWorkspaceQuery()

  function getLabelFromValue (value) {
    const timezone = timezoneArray.find((item) => item.value.startsWith(value))
    return timezone ? timezone.label.split(' ')[1] : 'Label not found'
  }

  const title =
    data?.workspace?.enterprise && data?.workspace?.analytics?.uiForAnalytics
      ? 'Analytics'
      : 'Analytics'

  const handlecampaignPageLimitChange = (event) => {
    setCampaignPageLimit(event.target.value)
    setCampaignPage(1)
  }

  const handleaccountPageLimitChange = (event) => {
    setAccountPageLimit(event.target.value)
    setAccountPage(1)
  }

  // Get paginated data
  const paginatedAnalyticsCampaignData = getPaginatedData(
    campaignAnalyticsData,
    campaignPage,
    campaignPageLimit
  )
  const paginatedAccountAnalyticsData = getPaginatedData(
    accountAnalyticsData,
    accountPage,
    accountPageLimit
  )

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          width: '100%',
          height: '100%'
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

            {workspace?.enterprise && !workspace?.analytics?.uiForAnalytics && (
              <Typography
                sx={{
                  fontSize: '15px',
                  fontWeight: 700,
                  lineHeight: '16.38px',
                  color: `${theme.palette.primary.main}`,
                  mt: 3
                }}
              >
                Purchase the Analytics UI Plan to manage your analytics process effectively.
              </Typography>
            )}
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                flexDirection: { xs: 'column', sm: 'row' },
                width: '100%',
                justifyContent: { xs: 'flex-start', sm: 'flex-end' }
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  width: { xs: '100%', sm: 'auto' },
                  flexDirection: { xs: 'row', sm: 'row' },
                  alignItems: 'center'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {filter && (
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
                        mr: 2,
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.2)
                        },
                        height: '34px',
                        px: 2
                      }}
                      onClick={() => handleSelectFilter(null)}
                    >
                      {filter.name}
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
                  <Button
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      fontSize: { xs: '12px', md: '14px' },
                      fontWeight: 600,
                      color: `${theme.palette.primary.primaryText}`,
                      backgroundColor: 'white',

                      '&:hover': {
                        backgroundColor: 'white'
                      },
                      border: filter
                        ? `1px solid ${theme.palette.primary.main}`
                        : '1px solid #E4E4E5',

                      px: '14px',
                      height: '34px'
                    }}
                    onClick={handleClick3}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mr: '6px'
                      }}
                    >
                      <FilterIcon />
                    </Box>
                    Filter
                  </Button>
                </Box>

                <Button
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'left',
                    fontSize: { xs: '12px', md: '14px' },
                    fontWeight: 600,
                    color: `${theme.palette.primary.primaryText}`,
                    backgroundColor: '#fff',
                    px: '14px',
                    '&:hover': {
                      backgroundColor: '#fff'
                    },
                    border: '1px solid #E4E4E5',
                    height: '34px',
                    whiteSpace: 'nowrap',
                    width: 'fit-content'
                  }}
                  startIcon={<CalendarToday fontSize='small' />}
                  onClick={handleClick}
                >
                  {timeline?.name}
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      ml: '6px'
                    }}
                  >
                    <DropDown />
                  </Box>
                </Button>
              </Box>
            </Box>
          </Box>
          {workspace._id &&
            ((workspace?.analytics?.uiForAnalytics && workspace?.enterprise) ||
              !workspace?.enterprise) && (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      justifyContent: { xs: 'center', sm: 'space-between' },
                      alignItems: { xs: 'center', sm: 'center' },
                      borderRadius: 1,
                      width: '100%',
                      rowGap: 1
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: { xs: 'flex-start', sm: 'center' },
                        alignItems: 'center',
                        width: { xs: '100%', sm: 'fit-content' },
                        gap: '0.5rem'
                      }}
                    >
                      <Button
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          textAlign: 'left',
                          fontSize: { xs: '12px', md: '14px' },
                          fontWeight: 600,
                          lineHeight: '16.38px',
                          color: `${theme.palette.primary.primaryText}`,
                          backgroundColor: '#fff',
                          px: 2,
                          '&:hover': {
                            backgroundColor: '#fff'
                          },
                          border: '1px solid #E4E4E5',
                          height: '34px'
                        }}
                        onClick={handleClick2}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            mr: '6px'
                          }}
                        >
                          <CalendarIcon />
                        </Box>
                        {isMobile ? 'Range' : 'Custom Range'}
                      </Button>
                      <RefreshButton onClick={handleRefresh} />
                      <Button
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
                          px: 2
                        }}
                      >
                        Timezone: {getLabelFromValue(workspace?.timezone?.split(' ')[0])}
                      </Button>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'row-reverse', sm: 'row' },
                        justifyContent: { xs: 'space-between', sm: 'center' },
                        alignItems: 'center',
                        width: { xs: '100%', sm: 'fit-content' }
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        {filter && (
                          <Button
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              fontSize: { xs: '12px', md: '14px' },
                              fontWeight: 6600,
                              lineHeight: '16.38px',
                              color: theme.palette.primary.main,
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),

                              mr: 2,
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.primary.main, 0.2)
                              },

                              height: '34px',
                              px: 2
                            }}
                            onClick={() => handleSelectFilter(null)}
                          >
                            {filter.name}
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
                    </Box>
                  </Box>

                  {/* Chart */}
                  <Box
                    sx={{
                      borderRadius: '12px',
                      p: { xs: 1, sm: 3 },
                      boxShadow: '0px 12px 15px 0px #4B71970D',
                      width: '100%',
                      mt: 3,
                      backgroundColor: '#fff',
                      border: '1px solid #D7D9E6'
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        mb: 2,
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: { xs: 2, sm: 0 }
                      }}
                    >
                      <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
                        <Box
                          sx={{
                            display: 'flex',
                            gap: 2,
                            mt: 1,
                            flexWrap: 'wrap',
                            justifyContent: { xs: 'center', sm: 'flex-start' }
                          }}
                        >
                          {legendItems?.map((item, index) => (
                            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box
                                sx={{
                                  width: 12,
                                  height: 12,
                                  borderRadius: '24%',
                                  backgroundColor: item.color
                                }}
                              />
                              <Typography variant='body2'>{item.label}</Typography>
                            </Box>
                          ))}
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          gap: 2,
                          width: { xs: '100%', sm: 'auto' },
                          flexDirection: { xs: 'row', sm: 'row' }
                        }}
                      >
                        {canEdit && (
                          <Button
                            startIcon={<Share />}
                            onClick={() => setShareDialogOpen(true)}
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              textAlign: 'left',
                              fontSize: '13px',
                              fontWeight: 700,
                              lineHeight: '16.38px',
                              color: `${theme.palette.primary.primaryText}`,
                              backgroundColor: '#fff',
                              px: 1.5,
                              mr: 2,

                              '&:hover': {
                                backgroundColor: '#fff'
                              },
                              border: '1px solid #E4E4E5',
                              height: '34px',
                              width: { xs: '100%', sm: 'auto' }
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                mr: 0.5
                              }}
                            >
                              {' '}
                              {/* <ShareIcon /> */}
                            </Box>
                            Share
                          </Button>
                        )}
                      </Box>
                    </Box>{' '}
                    <Box
                      sx={{
                        width: '100%',
                        '& div div .apexcharts-legend': {
                          display: 'none'
                        },
                        '& div div .apexcharts-legend .apexcharts-legend-series .apexcharts-legend-text':
                        {
                          color: '#000'
                        }
                      }}
                    >
                      <ReactApexChart options={options} series={series} type='line' height={292} />
                    </Box>
                    <Grid
                      item
                      xs={12}
                      sx={{
                        p: 2
                      }}
                      container
                      spacing={2}
                      justifyContent='space-between'
                    >
                      {actionStatObj.map((action, index) => (
                        <ActionStats item={action} key={index} />
                      ))}
                    </Grid>
                  </Box>

                  {/* Stats */}
                  {isLoadingAnalytics
                    ? (
                      <Box
                        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 10 }}
                      >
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
                      <Box
                        sx={{
                          boxShadow: '0px 12px 15px 0px #4B71970D',
                          backgroundColor: 'white',
                          width: '100%',
                          mb: 4,
                          p: { xs: 1, sm: '1rem' },
                          mt: 3,
                          border: '1px solid #D7D9E6',
                          borderRadius: '12px'
                        }}
                      >
                        {' '}
                        <StyledTabs value={value} onChange={handleChange} aria-label='Analytics tabs'>
                          <StyledTab label='Campaign Analytics' {...a11yProps(0)} />
                          <StyledTab label='Account Analytics' {...a11yProps(1)} />
                        </StyledTabs>
                        <CustomTabPanel value={value} index={0}>
                          {paginatedAnalyticsCampaignData?.length > 0
                            ? (
                              <>
                                <Box
                                  sx={{
                                    width: '100%',
                                    height: '100%'
                                  }}
                                >
                                  {' '}
                                  <TableContainer
                                    component={Paper}
                                    sx={{ border: '1px solid #E4E4E5', ...scrollBarStyle }}
                                  >
                                    <Table sx={{ minWidth: 650 }} aria-label='simple table' stickyHeader>
                                      <TableHead>
                                        <TableRow sx={{ borderBottom: '1px solid #E4E4E5' }}>
                                          <TableCell align='left'>Campaign</TableCell>
                                          <TableCell align='left'>Status</TableCell>
                                          <TableCell align='left'>Contacted</TableCell>
                                          <TableCell align='left'>Opened</TableCell>
                                          <TableCell align='left'>Link Clicked</TableCell>
                                          <TableCell align='left'>Replied</TableCell>
                                          <TableCell align='left'>Opportunities</TableCell>
                                          <TableCell align='left'>Engaged</TableCell>
                                          <TableCell align='left'>linkedin Invite </TableCell>
                                          <TableCell align='left'>linkedin Message</TableCell>
                                          <TableCell align='left'>linkedin Mail</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {paginatedAnalyticsCampaignData?.map((row) => (
                                          <TableRow
                                            key={row._id}
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                          >
                                            <TableCell
                                              component='th'
                                              scope='row'
                                              align='left'
                                              sx={{
                                                maxWidth: 200,
                                                overflow: 'hidden',
                                                textOverflow: ' ellipsis',
                                                whiteSpace: 'nowrap'
                                              }}
                                            >
                                              {row.campaign_name}
                                            </TableCell>
                                            <TableCell align='left'>{row.campaign_status}</TableCell>
                                            <TableCell align='left'>{row.sent}</TableCell>
                                            <TableCell align='left'>{row.opened}</TableCell>
                                            <TableCell align='left'>{row.link_clicked}</TableCell>
                                            <TableCell align='left'>{row.replied}</TableCell>
                                            <TableCell align='left'>{row.opportunities}</TableCell>
                                            <TableCell align='left'>{row.engaged}</TableCell>
                                            <TableCell align='left'>{row.linkedinInviteSent}</TableCell>
                                            <TableCell align='left'>{row.linkedinMessageSent}</TableCell>
                                            <TableCell align='left'>{row.linkedinInMailSent}</TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  </TableContainer>
                                </Box>
                                <Box sx={{ mt: 2 }}>
                                  <Pagination
                                    page={campaignPage}
                                    setPage={setCampaignPage}
                                    total={campaignAnalyticsData?.length || 0}
                                    length={paginatedAnalyticsCampaignData?.length}
                                    limit={campaignPageLimit}
                                    handleLimitChange={handlecampaignPageLimitChange}
                                  />
                                </Box>
                              </>
                              )
                            : (
                              <Typography
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  color: '#8181B0',
                                  fontWeight: 400,
                                  fontSize: '14px'
                                }}
                              >
                                No data available.
                              </Typography>
                              )}
                        </CustomTabPanel>
                        <CustomTabPanel value={value} index={1}>
                          {paginatedAccountAnalyticsData?.length > 0
                            ? (
                              <>
                                <Box sx={{ width: '100%', height: '100%' }}>
                                  {' '}
                                  <TableContainer
                                    component={Paper}
                                    sx={{ border: '1px solid #E4E4E5', ...scrollBarStyle }}
                                  >
                                    <Table sx={{ minWidth: 650 }} aria-label='simple table' stickyHeader>
                                      <TableHead>
                                        <TableRow>
                                          <TableCell align='left'>Sending account</TableCell>
                                          <TableCell align='left'>Contacted</TableCell>
                                          <TableCell align='left'>Opened</TableCell>
                                          <TableCell align='left'>Replied</TableCell>
                                          <TableCell align='left'>Combined score</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {paginatedAccountAnalyticsData?.map((row) => (
                                          <TableRow
                                            key={row._id}
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                          >
                                            <TableCell component='th' scope='row' align='left'>{row.email}</TableCell>
                                            <TableCell align='left'>{row.sent}</TableCell>
                                            <TableCell align='left'>{row.opened}</TableCell>
                                            <TableCell align='left'>{row.replied}</TableCell>
                                            <TableCell align='left'>{row.score}</TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  </TableContainer>
                                </Box>
                                <Box sx={{ mt: 2 }}>
                                  <Pagination
                                    page={accountPage}
                                    setPage={setAccountPage}
                                    total={accountAnalyticsData?.length || 0}
                                    length={paginatedAccountAnalyticsData?.length}
                                    limit={accountPageLimit}
                                    handleLimitChange={handleaccountPageLimitChange}
                                  />
                                </Box>
                              </>
                              )
                            : (
                              <Typography
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  color: '#8181B0',
                                  fontWeight: 400,
                                  fontSize: '14px'
                                }}
                              >
                                No data available.
                              </Typography>
                              )}
                        </CustomTabPanel>
                      </Box>
                      )}
                </>
          )}
        </Box>
      </Box>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        sx={{ mt: 0.5 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            p: 1.1,
            width: '200px'
          }}
        >
          {timelineButtons.map((item, i) => {
            return (
              <Button
                key={i}
                fullWidth
                sx={{
                  py: 1.1,
                  px: 2,
                  borderRadius: '5px',
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  color: '#101828',
                  fontSize: '13px',
                  backgroundColor: timeline?.name === item.name && 'rgb(33, 111, 237, 0.1)'
                }}
                onClick={() => {
                  setTimeline(item)
                  setDateRange(item.value)
                  setAnchorEl(null)
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                  {item.name}
                </Box>
              </Button>
            )
          })}
        </Box>
      </Popover>

      <Popover
        id={id2}
        open={open2}
        anchorEl={anchorEl2}
        onClose={handleClose2}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        sx={{ mt: 0.5 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start',
            p: 2,
            width: 'fit-content'
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '12px', md: '14px' },
              fontWeight: 600,
              letterSpacing: '0em',
              color: `${theme.palette.primary.primaryText}`,
              mr: 2,
              mb: 1
            }}
          >
            From:
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              disableFuture
              maxDate={endDate}
              value={startDate}
              onChange={(date) => setStartDate(date)}
            />
          </LocalizationProvider>
          <Typography
            sx={{
              fontSize: { xs: '12px', md: '14px' },
              fontWeight: 600,
              letterSpacing: '0em',
              color: `${theme.palette.primary.primaryText}`,
              mr: 2,
              mt: 2,
              mb: 1
            }}
          >
            To:
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              disableFuture
              minDate={startDate}
              value={endDate}
              onChange={(date) => setEndDate(date)}
            />
          </LocalizationProvider>
          <Box
            sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%', mt: 2, gap: '6px' }}
          >
            <Button
              sx={{
                fontSize: { xs: '12px', md: '14px' },
                fontWeight: 600
              }}
              onClick={() => {
                setStartDate(null)
                setEndDate(null)
              }}
            >
              Clear
            </Button>
            <Button
              sx={{
                fontSize: { xs: '12px', md: '14px' },
                fontWeight: 600
              }}
              variant='contained'
              disabled={!(startDate && endDate)}
              onClick={handleApplyClick}
            >
              Apply
            </Button>
          </Box>
        </Box>
      </Popover>
      <Popover
        id={id3}
        open={open3}
        anchorEl={anchorEl3}
        onClose={handleClose3}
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
                  handleClose3()
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                  {item.icon(filter?.name === item.name)}
                  <Typography
                    sx={{
                      color:
                        filter?.name === item.name
                          ? `${theme.palette.primary.main}`
                          : `${theme.palette.primary.primaryText}`,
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
      <Dialog
        open={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        fullWidth
        maxWidth='sm'
      >
        <DialogTitle>Download Chart</DialogTitle>
        <IconButton
          sx={{ position: 'absolute', top: 0, right: 0 }}
          onClick={() => setShareDialogOpen(false)}
        >
          <CloseOutlined />
        </IconButton>
        <DialogContent>
          <ReactApexChart
            options={dialogChartOptions}
            series={dialogChartseries}
            type='line'
            height={240}
          />
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' onClick={() => setShareDialogOpen(false)}>
            Cancel
          </Button>

          <LoadingButton
            onClick={() => downloadChart('analytics-chart')}
            variant='contained'
            loading={downloading}
            loadingIndicator='Downloading'
          >
            Download
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default Page
