import React, { useMemo, useEffect } from 'react'
import {
  Box,
  TextField,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  useTheme,
  Badge
} from '@mui/material'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { planSettingFormFields } from 'src/config'
import { useGetPartnerUsageQuery, useLazyGetPlanUsageByUserQuery } from 'src/services/partnerUser-service'
import { formatNumber } from 'src/utils/util'
import PageLoader from '@utils/PageLoader'
import toast from 'react-hot-toast'

const setDefaultvalues = (sections) => {
  const defaultValues = {
    planName: '',
    buyerIntendData: false,
    advancedFilters: false,
    abTesting: false,
    aiFilters: false,
    mailboxConnection: false,
    customDomainTracking: false,
    globalBlocklist: false,
    emailWarmup: false,
    multiChannelLinkedinOutreach: false,
    unibox: false,
    aiAutoReplies: false,
    zapierIntegration: false,
    hubspotIntegration: false,
    salesforceIntegration: false,
    pipedriveIntegration: false,
    webhookIntegration: false,
    advancedApis: false
  }

  sections.forEach(section => {
    if (section.textFields && Array.isArray(section.textFields)) {
      section.textFields.forEach(field => {
        defaultValues[field.name] = 0
      })
    }
  })
  return defaultValues
}

const FormField = ({ name, placeholder, type = 'number', formik, isDisabled = false }) => {
  const hasError = (formik.touched[name] || formik.submitCount > 0) && formik.errors[name]

  const handleKeyDown = (e) => {
    if (type === 'text') return
    // Allow Backspace, Delete, Tab, Escape, Enter, Arrow keys, and numeric keys
    const allowedKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'Home', 'End'
    ]
    if (allowedKeys.includes(e.key) || (e.ctrlKey && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase()))) {
      return // Allow navigation and clipboard shortcuts
    }

    if (!/^\d$/.test(e.key)) {
      e.preventDefault() // Block non-digit keys
    }
  }

  const handleWheel = (e) => {
    e.target.blur() // Removes focus to stop number field incrementing
  }

  return (
    <TextField
      fullWidth
      type={type}
      variant='outlined'
      name={name}
      placeholder={placeholder}
      value={formik.values[name] ?? ''}
      onBlur={formik.handleBlur}
      onChange={formik.handleChange}
      onKeyDown={handleKeyDown}
      error={hasError}
      helperText={hasError ? formik.errors[name] : ''}
      disabled={isDisabled}
      onWheel={handleWheel} // Prevent scrolling behavior
      sx={{
        '& div': {
          pl: 0.3,
          width: '100%'
        },
        // Remove default borders
        '& .MuiOutlinedInput-notchedOutline': {
          border: 'none'
        },
        // Style for the input element
        '& .MuiInputBase-input': {
          py: 1.3,
          fontSize: 13,
          fontWeight: 400,
          lineHeight: 16,
          letterSpacing: '0em',
          borderRadius: '0.7rem',
          border: (theme) =>
            hasError
              ? `0.1rem solid ${theme.palette.error.main}`
              : '0.1rem solid #E4E4E5',
          '&::placeholder': {
            color: 'rgba(40, 40, 123, 0.5)'
          }
        },
        // Compact helper text with ellipsis for overflow
        '& .MuiFormHelperText-root': {
          ml: 0.3,
          mt: 0.5,
          minHeight: hasError ? '1rem' : '0',
          lineHeight: '1rem',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          transition: 'min-height 0.2s ease'
        }
      }}
    />
  )
}

const generateValidationSchema = (sections) => {
  const schemaFields = {}

  sections.forEach(section => {
    if (section.textFields && Array.isArray(section.textFields)) {
      section.textFields.forEach(field => {
        if (field && field.name) {
          schemaFields[field.name] = Yup.number().typeError(`${field.label} must be a number`).integer(`${field.label} must be an integer`).required(`${field.label} is required`).nullable(false)
        }
      })
    }

    if (section.switches) {
      section.switches.forEach(switchItem => {
        schemaFields[switchItem.name] = Yup.boolean()
      })
    }
  })

  return Yup.object(schemaFields)
}

export const OpenSettingsModal = ({ onClose, open, handleSubmit, planId, userId }) => {
  const theme = useTheme()
  const { data: usage, refetch: refetchPartnerUsage } = useGetPartnerUsageQuery()
  const [refetchPlanUsage, { data: usageData, isLoading }] = useLazyGetPlanUsageByUserQuery()
  const defaultValues = useMemo(() => setDefaultvalues(planSettingFormFields), [usage])
  const isFieldDisabled = (name) => !usage?.[name] || usage?.[name] === 0

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: usageData
      ? {
          ...defaultValues,
          ...Object.fromEntries(
            Object.entries(usageData).filter(
              ([key]) =>
                (key in defaultValues && !isFieldDisabled(key)) || key === '_id' || key === 'planName'
            )
          )
        }
      : defaultValues,
    validationSchema: generateValidationSchema(planSettingFormFields),
    onSubmit: async (values) => {
      const response = await handleSubmit(values)
      refetchPartnerUsage()
      refetchPlanUsage(userId)
      if (response?.error) {
        toast.error(response?.error?.data?.error?.message)
      } else {
        formik.resetForm({ values: { ...defaultValues } })
        toast.success('Usage Updated Successfully.')
      }
    }
  })

  const handleClose = () => {
    formik.resetForm({ values: { ...defaultValues } })
    onClose()
  }

  const handleCancel = () => {
    onClose()
  }

  useEffect(() => {
    if (open) {
      refetchPlanUsage(userId)
    }
  }, [open])

  if (isLoading) return <PageLoader />

  return (
    <>
      <Dialog onClose={handleClose} open={open} maxWidth='lg'>
        <DialogTitle>
          <Typography variant='h3' component='h2' color={theme.palette.primary.primaryText}>
            Plan Settings
          </Typography>
        </DialogTitle>
        <form
          noValidate
          onSubmit={formik.handleSubmit}
        >
          <DialogContent>
            <Box
              maxWidth='md'
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                bgcolor: 'white'
              }}
            >
              {planSettingFormFields.map((section) => (
                <React.Fragment key={section.title}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Grid container spacing={2}>
                      {section.textFields && section.textFields.map((field) => {
                        const currentField = usage?.[field.name]
                        return (
                          <Grid item xs={12} md={4} key={field.name}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 1 }}>
                              <Typography
                                sx={{
                                  fontSize: 16,
                                  fontWeight: 600
                                }}
                                color={currentField ? currentField === 0 && 'textSecondary' : 'textSecondary'}
                              >
                                {field.label}
                              </Typography>
                              <Box display='inline-flex' position='relative'>
                                <Badge
                                  badgeContent={formatNumber(currentField) ?? 0}
                                  color='primary'
                                  max={999}
                                  sx={{
                                    '& .MuiBadge-badge': {
                                      height: 'auto !important',
                                      py: 0.5
                                    },
                                    ml: formatNumber(currentField)?.length > 3 ? 1 : 0
                                  }}
                                  overlap='rectangular'
                                />
                              </Box>
                            </Box>
                            <FormField
                              name={field.name}
                              placeholder='0'
                              formik={formik}
                              isDisabled={isFieldDisabled(field.name)}
                            />
                          </Grid>
                        )
                      })}
                      {section.switches && section.switches.map((switchItem) => (
                        <Grid item xs={12} sm={4} key={switchItem.name}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              width: 'full'
                            }}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                </React.Fragment>
              ))}
              <Grid container sx={{ mt: 3, display: 'flex', justifyContent: 'end', gap: 1 }}>
                <Button
                  type='button'
                  onClick={handleCancel}
                  variant='outlined'
                  sx={{
                    display: 'flex',
                    justifyContent: 'end',
                    alignItems: 'center',
                    fontSize: 15,
                    fontWeight: 700,
                    py: 1,
                    px: 2

                  }}
                > Cancel
                </Button>
                <Button
                  type='submit'
                  variant='contained'
                  sx={{
                    display: 'flex',
                    justifyContent: 'end',
                    alignItems: 'center',
                    fontSize: 15,
                    fontWeight: 700,
                    py: 1,
                    px: 2
                  }}
                > Save
                </Button>
              </Grid>
            </Box>
          </DialogContent>
        </form>
      </Dialog>
    </>
  )
}
