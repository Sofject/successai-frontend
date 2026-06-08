import React, { useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  Typography,
  useMediaQuery,
  Tooltip,
  tooltipClasses
  , useTheme
} from '@mui/material'
import { styled } from '@mui/styles'
import { InfoOutlined } from '@mui/icons-material'
import CampaignScheduleBlock from './CampaignScheduleBlock'
import { Plus } from 'src/assets/general/Plus'
import {
  useCreateCampaignScheduleMutation,
  useGetEstimatedEmailSendingMutation,
  useUpdateCampaignMutation
} from 'src/services/campaign-service.js'
import { toast } from 'react-hot-toast'
import { CalendarIcon } from 'src/assets/general/CalendarIcon'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import { getWeekdays, getDayName, next7dates, getShortDayName } from 'src/utils/util.js'
import EstimatedSchedule from './estimatedSchedule'
import { useGetCustomAttributesQuery } from 'src/services/intercom-service'
import { useSelector } from 'react-redux'

export const InfoTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    boxShadow: '0px 4px 6px -2px rgba(16, 24, 40, 0.03), 0px 12px 16px -4px rgba(16, 24, 40, 0.08)',
    borderRadius: '12px',
    backgroundColor: 'white',
    maxWidth: 500,
    py: '8px',
    px: '12px'

  },
  [`& .${tooltipClasses.arrow}`]: {
    '&:before': {
      border: '1px solid #E6E8ED'
    },
    color: 'white'
  }
}))

const CampaignSchedule = ({ campaign, canEdit }) => {
  const theme = useTheme()
  dayjs.extend(utc)
  dayjs.extend(timezone)
  const { schedules } = campaign
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))
  const [startDate, setStartDate] = useState(
    dayjs.tz(campaign?.startDate, 'America/New_York').startOf('day')
  )
  const [endDate, setEndDate] = useState(
    dayjs.tz(campaign?.endDate, 'America/New_York').endOf('day')
  )
  const [openedSchedule, setOpenedSchedule] = useState(() => {
    const defaultSchedule = schedules.find(schedule => schedule.isDefault)
    return defaultSchedule ? defaultSchedule._id : (schedules.length > 0 ? schedules[0]._id : null)
  })

  const [createCampaignSchedule, { isLoading: isCreateCampaignLoading }] =
    useCreateCampaignScheduleMutation()
  const [updateCampaign] = useUpdateCampaignMutation()
  const [getEstimatedEmailSending] = useGetEstimatedEmailSendingMutation()
  const [totalAccounts, setTotalAccounts] = useState(0)
  const [totalRequiredDays, setTotalRequiredDays] = useState(0)
  const [totalForWeekdays, setTotalForWeekdays] = useState(0)
  const [getStats, setGetStats] = useState(false)
  const [inboxSeries, setInboxSeries] = useState([])
  const [, setInfoMessage] = useState('')
  const [campaignStatus] = useState(campaign?.status)
  const userData = useSelector((state) => state.user)
  const { refetch } = useGetCustomAttributesQuery(undefined, {
    skip: userData?.isWhiteLabelUser
  })

  const getUserTimezone = () => {
    const defaultTimeZone = 'America/New_York (GMT-05:00)'
    return defaultTimeZone
  }

  const handleSaveCampaignClick = async () => {
    if (dayjs(endDate).isBefore(dayjs(startDate), 'day')) {
      toast.error('End date cannot be before the start date')
      return
    }

    const body = {
      startDate: dayjs(startDate.$d).format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
      endDate: dayjs(endDate.$d).format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
      tz: getUserTimezone()
    }

    const { message } = await updateCampaign({
      id: campaign._id,
      data: body
    }).unwrap()
    toast.success(message)
    handleUpdateClick()
    setInfoMessage('')
  }

  const handleCreateSchedule = async () => {
    if (isCreateCampaignLoading) return
    const { message, schedule } = await createCampaignSchedule({
      id: campaign._id,
      data: { name: 'New Schedule', timezone: getUserTimezone() }
    }).unwrap()
    setOpenedSchedule(schedule._id)
    toast.success(message)
    if (!userData?.isWhiteLabelUser) refetch()
  }

  const childRefs = useRef([])
  const handleSave = () => {
    const openedIndex = schedules.findIndex(schedule => schedule._id === openedSchedule)
    if (openedIndex !== -1 && childRefs.current[openedIndex] && childRefs.current[openedIndex].handleSave) {
      childRefs.current[openedIndex].handleSave()
    }
  }

  const handleUpdateClick = async () => {
    if (campaignStatus === 'completed') {
      setInboxSeries([])
      return
    }
    const campaignEstimation = await getEstimatedEmailSending(campaign?._id)
    setTotalAccounts(campaignEstimation?.data?.campaign?.options?.emailAccounts?.filter((email) => email?.includes('@'))?.length || 0)
    setTotalRequiredDays(campaignEstimation?.data?.totalRequiredDays)
    setTotalForWeekdays(campaignEstimation?.data?.totalForWeekdays)
    const defaultSchedule = campaignEstimation?.data?.schedules.find(schedule => schedule?.isDefault)
    const dailyEmailCount = campaignEstimation?.data?.dailyEmailCount
    setInfoMessage(campaignEstimation?.data?.message)

    if (!defaultSchedule) {
      toast.error('Schedule has been ended.')
      setInboxSeries([])
      return
    }

    const newInboxSeries = next7dates().map((iterator, index) => {
      const shortDayName = getShortDayName(iterator)
      const dayName = getDayName(iterator)
      const emailCount = dailyEmailCount[index] || 0

      return {
        x: dayName,
        y: defaultSchedule[shortDayName] ? emailCount : 0
      }
    })

    setInboxSeries(newInboxSeries)
  }

  useEffect(() => {
    handleUpdateClick()
  }, [totalAccounts, getStats])

  const series = [
    {
      name: 'Emails to be sent',
      group: 'sent',
      data: inboxSeries
    }
  ]

  const [options] = useState({
    chart: {
      type: 'bar',
      height: 350,
      stacked: true,
      zoom: {
        enabled: true
      }
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          legend: {
            position: 'bottom',
            offsetX: -10,
            offsetY: 0
          }
        }
      }
    ],
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 2,
        columnWidth: '30%'
      }
    },
    xaxis: {
      type: 'day',
      categories: getWeekdays()
    },
    yaxis: {
      decimalsInFloat: 0,
      labels: {
        formatter: function (val) {
          return Math.floor(val)
        }
      }
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return Math.floor(val)
      }
    },
    legend: {
      position: 'right',
      offsetY: 40
    },
    fill: {
      opacity: 1
    },
    colors: [`${theme.palette.primary.main}`]
  })

  const message = `Estimated Campaign Completion Time ${totalRequiredDays != null ? totalRequiredDays : 0} ${totalForWeekdays > 0 ? `- ${totalForWeekdays} ` : ''}days.`

  return (
    <>
      <Grid container sx={{}}>
        <Grid item xs={12} sx={{ mb: 3 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start' }}>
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
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '18px',
                    letterSpacing: '0em',
                    color: `${theme.palette.primary.primaryText}`
                  }}
                >
                  Schedules Let You Set When To Send Your Emails.
                </Typography>
                <Typography
                  sx={{
                    fontSize: '13px',
                    fontWeight: 400,
                    lineHeight: '16px',
                    letterSpacing: '0em',
                    color: '#8181B0',
                    mt: 0.5
                  }}
                >
                  {' '}
                  Choose An Existing Schedule or Create A New One.
                </Typography>
              </Box>
              {/* <IconButton sx={{ fontSize: "20px" }} onClick={() => setOpenInfo(!openInfo)}>
                <InfoOutlined fontSize="20px" />
              </IconButton> */}
              <InfoTooltip
                arrow
                placement='top'
                enterTouchDelay={0}
                title={
                  <Box
                    sx={{
                      width: '100%',
                      backgroundColor: 'white',
                      borderRadius: '12px',
                      boxShadow: '0px 12px 15px 0px #4B71970D',
                      display: 'flex',

                      flexDirection: 'column',
                      gap: 1
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '13px',
                        fontWeight: 400,
                        lineHeight: '20px',
                        letterSpacing: '0em',
                        color: '#8181B0'
                      }}
                    >
                      If the daily email sending limit set cannot be completed for all leads during
                      the scheduled campaign time, the remaining leads will be contacted the next
                      day.
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '13px',
                        fontWeight: 400,
                        lineHeight: '20px',
                        letterSpacing: '0em',
                        color: '#8181B0'
                      }}
                    >
                      Please ensure that the daily email sending limit set is accurate to reach all
                      the leads within the designated campaign period.
                    </Typography>
                  </Box>
                }
              >
                <InfoOutlined fontSize='20px' sx={{ cursor: 'pointer' }} />
              </InfoTooltip>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {canEdit && (
                <>
                  <Button
                    sx={{
                      color: `${theme.palette.primary.main}`,
                      cursor: 'pointer',
                      '&:hover': {
                        color: theme.palette.primary.dark
                      },
                      fontSize: { xs: '12px', md: '14px' },
                      fontWeight: 600,
                      height: '42px',
                      py: { xs: 1, sm: 1.5 },
                      minWidth: { xs: 50, sm: 64 }
                    }}
                    variant='outlined'
                    size='large'
                    onClick={() => {
                      handleSaveCampaignClick()
                      handleSave()
                    }}
                  >
                    Save
                  </Button>
                  {canEdit && (
                    <Box sx={{ ml: 2 }}>
                      <Button
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          '&:hover': {
                            backgroundColor: theme.palette.primary.dark,
                            boxShadow: 10
                          },
                          textAlign: 'left',
                          fontSize: { xs: '12px', md: '14px' },
                          fontWeight: 600,
                          height: '42px',
                          letterSpacing: '0em',
                          color: 'white',
                          backgroundColor: `${theme.palette.primary.main}`,
                          borderRadius: '8px',
                          px: 1.5,
                          py: { xs: 1, sm: 1.5 },
                          minWidth: { xs: 30, sm: 64 }
                        }}
                        variant='outlined'
                        size='large'
                        onClick={handleCreateSchedule}
                      >
                        {isCreateCampaignLoading
                          ? (
                            <>
                              <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                              Creating...
                            </>
                            )
                          : (
                            <>
                              <Box
                                sx={{
                                  mr: { xs: 0, sm: 1 },
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center'
                                }}
                              >
                                <Plus />
                              </Box>
                              {isMobile ? '' : 'New Schedule'}
                            </>
                            )}
                      </Button>
                    </Box>
                  )}
                </>
              )}
            </Box>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: { xs: 'center', sm: 'flex-start' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              rowGap: 2
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: { xs: '100%', sm: 'fit-content' }
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  mr: 1,
                  width: { xs: '10%', sm: 'fit-content' }
                }}
              >
                <CalendarIcon />
              </Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0em',
                  color: `${theme.palette.primary.primaryText}`,
                  mr: 2,
                  width: { xs: '20%', sm: 'fit-content' }
                }}
              >
                Start:
              </Typography>{' '}
              <Box sx={{ width: { xs: '70%', sm: 'fit-content' } }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    disablePast
                    value={startDate}
                    onChange={(date) => setStartDate(date)}
                    sx={{ width: '100%' }}
                  />
                </LocalizationProvider>
              </Box>
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                ml: { xs: 0, sm: 4 },
                width: { xs: '100%', sm: 'fit-content' }
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  mr: 1,
                  width: { xs: '10%', sm: 'fit-content' }
                }}
              >
                <CalendarIcon />
              </Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0em',
                  color: `${theme.palette.primary.primaryText}`,
                  mr: 2,
                  width: { xs: '20%', sm: 'fit-content' }
                }}
              >
                End:
              </Typography>
              <Box sx={{ width: { xs: '70%', sm: 'fit-content' } }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={endDate}
                    minDate={startDate}
                    onChange={(date) => setEndDate(date)}
                    sx={{ width: '100%' }}
                  />
                </LocalizationProvider>
              </Box>
            </Box>
            {/* <Box
              sx={{
                width: {
                  xs: "100%",
                  sm: "fit-content",
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                },
              }}
            >
              <Button
                sx={{
                  color: "#0071F6",
                  cursor: "pointer",
                  "&:hover": {
                    color: "#164694",
                  },
                  ml: 2,
                  fontSize: "13px",
                  fontWeight: 700,
                  lineHeight: "16px",
                }}
                variant="outlined"
                onClick={handleSaveCampaignClick}
              >
                Save
              </Button>
            </Box> */}
          </Box>
        </Grid>
        {schedules.map((schedule, i) => {
          return (
            <Grid xs={12} key={schedule._id}>
              <CampaignScheduleBlock
                ref={el => (childRefs.current[i] = el)}
                startDate={startDate}
                schedule={schedule}
                open={schedule._id === openedSchedule}
                setOpenedSchedule={setOpenedSchedule}
                showDelete={schedules.length > 1}
                setGetStats={setGetStats}
                setInfoMessage={setInfoMessage}
                canEdit={canEdit}
              />
            </Grid>
          )
        })}
        <EstimatedSchedule
          handleUpdateClick={handleUpdateClick}
          totalAccounts={totalAccounts}
          message={message}
          options={options}
          series={series}
          campaignStatus={campaignStatus}
        />
      </Grid>
    </>
  )
}

export default CampaignSchedule
