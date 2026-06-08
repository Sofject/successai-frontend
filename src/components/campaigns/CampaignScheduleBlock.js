import {
  Autocomplete,
  Box,
  CircularProgress,
  Grid,
  TextField,
  Tooltip,
  Typography,
  Button
  , useTheme
} from '@mui/material'
import { CheckCircleIcon } from 'src/assets/general/CheckCircleIcon'
import { SettingsIcon } from 'src/assets/general/SettingsIcon'
import { DeleteIconBlack } from 'src/assets/general/DeleteIcon'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import {
  useDeleteCampaignScheduleMutation,
  useUpdateCampaignScheduleMutation
} from 'src/services/campaign-service.js'
import { toast } from 'react-hot-toast'
import { timingIntervals, timezoneArray } from 'src/assets/data'
import { useState, forwardRef, useImperativeHandle, useEffect } from 'react'
import DeleteDialog from '@components/DeleteDialog'

const DayLabel = ({ label, checked, blur }) => {
  const theme = useTheme()
  return (
    <Box
      sx={{
        backgroundColor:
          !blur && checked ? 'rgb(33, 111, 237, 1)' : blur && checked ? '#F2F4F6' : 'white',
        color: !blur && checked ? 'white' : blur && checked ? `${theme.palette.primary.primaryText}` : `${theme.palette.primary.primaryText}`,
        borderRadius: '4px',
        border:
          !blur && checked
            ? '1px solid rgb(33, 111, 237, 0.5)'
            : blur && checked
              ? '1px solid #E6E6E6'
              : '1px solid #E6E6E6',
        width: '48px',
        height: '24px',
        textAlign: 'center',
        py: 0.2,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '13px',
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: '0em'
      }}
    >
      {label}
    </Box>
  )
}

const DayToggleButton = ({ label, checked, onClick, theme }) => {
  const labelToDay = {
    Sun: 'Sunday',
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday'
  }

  return (
    <Tooltip
      title={`${checked ? 'Disable' : 'Enable'} for ${labelToDay[label]}`}
      arrow
      placement='top'
    >
      <Box
        sx={{
          backgroundColor: checked ? 'rgb(33, 111, 237, 1)' : 'white',
          color: checked ? 'white' : `${theme.palette.primary.primaryText}`,
          mr: 1,
          px: 1,
          borderRadius: '4px',
          border: checked ? '1px solid rgb(33, 111, 237, 0.5)' : '1px solid rgba(0,0,0,0.1)',
          cursor: 'pointer',
          width: '48px',
          height: '24px',
          textAlign: 'center',
          py: 0.2,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '13px',
          fontWeight: 500,
          lineHeight: '16px',
          letterSpacing: '0em'
        }}
        onClick={onClick}
      >
        {label}
      </Box>
    </Tooltip>
  )
}

const CampaignScheduleBlock = forwardRef(({ schedule, open, setOpenedSchedule, showDelete, startDate, setGetStats, setInfoMessage, canEdit }, ref) => {
  const theme = useTheme()
  const [toOptions, setToOptions] = useState(timingIntervals)
  const [updateCampaignSchedule] = useUpdateCampaignScheduleMutation()
  const [deleteCampaignSchedule, { isLoading: isDeleteCampaignScheduleLoading }] = useDeleteCampaignScheduleMutation()
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)

  const handleDeleteClose = () => {
    setShowDeleteConfirmation(false)
  }


  const formik = useFormik({
    initialValues: {
      name: schedule.name,
      from: schedule.from,
      to: schedule.to,
      timezone: schedule.timezone,
      sun: schedule.sun,
      mon: schedule.mon,
      tue: schedule.tue,
      wed: schedule.wed,
      thu: schedule.thu,
      fri: schedule.fri,
      sat: schedule.sat
    },
    validationSchema: Yup.object({
      name: Yup.string().max(255).required('Name is required')
    }),
    onSubmit: async (values) => {
      if (!values.from || !values.to) {
        toast.error("Please add both 'From' and 'To' to save schedule.")
        return
      }

      setOpenedSchedule(null)
      values.isDefault = true
      const { message } = await updateCampaignSchedule({ id: schedule._id, data: values }).unwrap()
      toast.success(message)
    }
  })

  const handleDelete = async () => {
    setOpenedSchedule(null)
    const { message } = await deleteCampaignSchedule(schedule._id).unwrap()
    toast.success(message)
  }

  const handleSave = () => {
    formik.handleSubmit()
  }

  useImperativeHandle(ref, () => ({
    handleSave
  }))

  const updateScheduleDefault = async (id) => {
    setGetStats(true)
    setInfoMessage('')
    if (!schedule.from && !schedule.to) {
      toast.error("Add 'From' and 'To' then save the schedule first")
      return
    }
    await updateCampaignSchedule({
      id,
      data: {
        isDefault: true
      }
    }).unwrap()
    setGetStats(false)
  }

  const [isFromSelected, setIsFromSelected] = useState(false)
  const isExist = timezoneArray.find((item) => item.value === formik.values.timezone || 'America/New_York (GMT-05:00)')
  if (!isExist) {
    timezoneArray.push({
      label:
        formik.values.timezone.split(' ')[1] +
        ' ' +
        formik.values.timezone.split(' ')[0].split('/')[1],
      value: formik.values.timezone
    })
  }

  useEffect(() => {
    if (formik.values.from) {
      const fromIndex = timingIntervals.indexOf(formik.values.from)
      const filtered = timingIntervals.slice(fromIndex + 1)
      setToOptions(filtered)
    } else {
      setToOptions(timingIntervals)
    }
  }, [formik.values.from])



  const timezoneValue = timezoneArray.find((item) => item.value === formik.values.timezone) || timezoneArray[40]










  return (
    <>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0px 12px 15px 0px #4B71970D',
          cursor: !open && 'pointer',
          mt: 2,
          '&:hover': {
            backgroundColor: !open && 'rgba(255,255,255,0.5)',
            boxShadow: 2
          },
          flexDirection: 'column'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            width: '100%',
            boxShadow: open && 5,
            py: 1,
            gap: { xs: 1, sm: 2 },
            px: { xs: 1, sm: 2 }
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              minWidth: { xs: 'auto', sm: 'fit-content' },
              flex: { xs: 'none', sm: '0 1 auto' }
            }}
          >
            {schedule.isDefault && (
              <CheckCircleIcon
                sx={{
                  color: '#00AA38 !important',
                  mr: 1,
                  fontSize: '18px',
                  minWidth: '18px',
                  minHeight: '18px',
                  display: 'block'
                }}
              />
            )}

            <Typography
              sx={{
                fontSize: { xs: '12px', sm: '13px' },
                fontWeight: 500,
                color: theme.palette.primary.primaryText,
                lineHeight: '16px',
                letterSpacing: '0em'
              }}
            >
              {schedule.name}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: { xs: 'space-around', sm: 'center' },
              alignItems: 'center',
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              gap: { xs: 1, sm: 1 },
              py: { xs: 0.5, sm: 0 },
              px: { xs: 1, sm: 0 },
              minWidth: { xs: '100%', sm: 'fit-content' }
            }}
          >
            <DayLabel label='Sun' checked={schedule.sun} blur={open} />
            <DayLabel label='Mon' checked={schedule.mon} blur={open} />
            <DayLabel label='Tue' checked={schedule.tue} blur={open} />
            <DayLabel label='Wed' checked={schedule.wed} blur={open} />
            <DayLabel label='Thu' checked={schedule.thu} blur={open} />
            <DayLabel label='Fri' checked={schedule.fri} blur={open} />
            <DayLabel label='Sat' checked={schedule.sat} blur={open} />
          </Box>
          {canEdit && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: { xs: 'space-between', sm: 'flex-end' },
                gap: 1,
                minWidth: { xs: 'auto', sm: 'fit-content' }
              }}
            >
              {!schedule.isDefault
                ? (
                  <Button
                    sx={{
                      color: theme.palette.primary.main,
                      '&:hover': {
                        color: theme.palette.primary.dark
                      },
                      fontSize: { xs: '11px', sm: '12px' },
                      fontWeight: 550,
                      lineHeight: '16px',
                      height: '35px',
                      minWidth: { xs: '80px', sm: '120px' },
                      px: { xs: 1, sm: 2 }
                    }}
                    variant='outlined'
                    size='small'
                    onClick={(e) => {
                      e.stopPropagation()
                      updateScheduleDefault(schedule._id)
                    }}
                  >
                    Make Default
                  </Button>
                  )
                : (
                  <Box sx={{ width: { xs: '80px', sm: '120px' } }} />
                  )}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                {!open && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                      p: 0.5
                    }}
                    onClick={() => setOpenedSchedule(schedule._id)}
                  >
                    <SettingsIcon />
                  </Box>
                )}

                {!schedule?.isDefault && showDelete && (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        p: 0.5
                      }}
                      onClick={(event) => {
                        event.stopPropagation()
                        setShowDeleteConfirmation(true)
                      }}
                    >
                      {isDeleteCampaignScheduleLoading
                        ? (
                          <CircularProgress
                            size={20}
                            sx={{ color: theme.palette.primary.primaryText }}
                          />
                        )
                        : (
                          <DeleteIconBlack />
                        )}
                    </Box>
                    <DeleteDialog
                      onClose={handleDeleteClose}
                      open={showDeleteConfirmation}
                      header='Confirmation'
                      title='Are you sure ?'
                      subtitle='You want to delete this schedule from you campaign.'
                      handleDeleteUser={handleDelete}
                      deleteContent='Delete'
                      cancelContent='Cancel'
                    />
                  </>
                )}
              </Box>
            </Box>
          )}
        </Box>
        {open && (
          <>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                width: '100%',
                p: 3,
                flexDirection: 'column',
                height: open ? 'fit-content' : 0,
                transition: '1s all ease'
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
                <Typography
                  sx={{
                    fontSize: '16px',
                    fontWeight: 700,
                    lineHeight: '20px',
                    letterSpacing: '0px',
                    color: `${theme.palette.primary.primaryText}`
                  }}
                >
                  Configure Schedule:
                </Typography>
              </Box>
              <Grid container columnSpacing={3} sx={{ mt: 2 }} rowSpacing={2}>
                <Grid item xs={12} sm={5}>
                  <TextField
                    name='name'
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    variant='outlined'
                    placeholder='Schedule Name *'
                    sx={{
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
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={7}>
                  <Box
                    sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start' }}
                  >
                    <Typography sx={{ fontSize: '14px', fontWeight: 600, mr: 2 }}>Days:</Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        rowGap: 1
                      }}
                    >
                      <DayToggleButton
                        label='Sun'
                        checked={formik.values.sun}
                        onClick={() => formik.setFieldValue('sun', !formik.values.sun)}
                        theme={theme}
                      />
                      <DayToggleButton
                        label='Mon'
                        checked={formik.values.mon}
                        onClick={() => formik.setFieldValue('mon', !formik.values.mon)}
                        theme={theme}
                      />
                      <DayToggleButton
                        label='Tue'
                        checked={formik.values.tue}
                        onClick={() => formik.setFieldValue('tue', !formik.values.tue)}
                        theme={theme}
                      />
                      <DayToggleButton
                        label='Wed'
                        checked={formik.values.wed}
                        onClick={() => formik.setFieldValue('wed', !formik.values.wed)}
                        theme={theme}
                      />
                      <DayToggleButton
                        label='Thu'
                        checked={formik.values.thu}
                        onClick={() => formik.setFieldValue('thu', !formik.values.thu)}
                        theme={theme}
                      />
                      <DayToggleButton
                        label='Fri'
                        checked={formik.values.fri}
                        onClick={() => formik.setFieldValue('fri', !formik.values.fri)}
                        theme={theme}
                      />
                      <DayToggleButton
                        label='Sat'
                        checked={formik.values.sat}
                        onClick={() => formik.setFieldValue('sat', !formik.values.sat)}
                        theme={theme}
                      />
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={5} sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Autocomplete
                      disablePortal
                      disableClearable
                      id='combo-box-demo'
                      options={timingIntervals}
                      value={formik.values.from}
                      onChange={(_, newValue) => {
                        formik.setFieldValue('from', newValue)
                        setIsFromSelected(true)
                        const fromIndex = timingIntervals.indexOf(newValue)
                        const toIndex = timingIntervals.indexOf(formik.values.to)

                        if (toIndex <= fromIndex) {
                          const nextTo = timingIntervals[fromIndex + 2] || timingIntervals[timingIntervals.length - 1]
                          formik.setFieldValue('to', nextTo)
                        }
                      }}
                      sx={{ width: '100%' }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label='From'
                          variant='outlined'
                          sx={{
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
                            },
                            '& label': {
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '18px',
                              letterSpacing: '0px',
                              color: `${theme.palette.primary.primaryText}`
                            }
                          }}
                          size='small'
                        />
                      )}
                    />
                    <Autocomplete
                      disablePortal
                      disableClearable
                      id='combo-box-to'
                      options={toOptions}
                      value={formik.values.to}
                      onChange={(_, newValue) => {
                        formik.setFieldValue('to', newValue)
                      }}
                      sx={{ width: '100%', ml: 2 }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label='To'
                          variant='outlined'
                          sx={{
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
                            },
                            '& label': {
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '18px',
                              letterSpacing: '0px',
                              color: `${theme.palette.primary.primaryText}`
                            }
                          }}
                          size='small'
                        />
                      )}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={7} sx={{ mt: { xs: 0, sm: 2 } }}>
                  <Autocomplete
                    disablePortal
                    id='combo-box-demo'
                    options={timezoneArray}
                    value={timezoneValue}
                    onChange={(_, newValue) => {
                      formik.setFieldValue('timezone', newValue?.value)
                    }}
                    sx={{ width: '100%' }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label='Timezone'
                        variant='outlined'
                        sx={{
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
                          },
                          '& label': {
                            fontSize: '14px',
                            fontWeight: 700,
                            lineHeight: '18px',
                            letterSpacing: '0px',
                            color: `${theme.palette.primary.primaryText}`
                          }
                        }}
                        size='small'
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>
          </>
        )}
      </Box>
    </>
  )
})

export default CampaignScheduleBlock
