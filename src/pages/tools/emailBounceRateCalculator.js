import React, { useEffect, useState } from 'react'
import { TextField, Button, Box, Typography, CircularProgress, Paper, Link } from '@mui/material'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { Helmet } from 'react-helmet-async'
import { useCheckDomainQuery } from 'src/services/theme-service'

const EmailBounceRateCalculator = () => {
  let currentDomain
  const [results, setResults] = useState('')
  const [whiteLabelData, setWhiteLabelData] = useState(null)
  const theme = whiteLabelData?.theme
  const seoData = whiteLabelData?.seo
  if (typeof window !== 'undefined') {
    currentDomain = window.location.hostname
  }
  const { data: whiteLabelUser } = useCheckDomainQuery({ domain: currentDomain })
  useEffect(() => {
    setWhiteLabelData(whiteLabelUser?.data)
  }, [whiteLabelUser])

  const validationSchema = () => {
    const schema = Yup.object({
      emailsent: Yup.number()
        .typeError('Please enter a valid number')
        .required('Enter Only Numbers')
        .min(1, 'Please enter a number greater than or equal to 1'),

      emailBounce: Yup.number()
        .typeError('Please enter a valid number')
        .required('Enter Only Numbers')
        .min(1, 'Please enter a number greater than or equal to 1')
    })

    return schema
  }

  const handleDataSubmit = async (values, helpers) => {
    try {
      const result = (100 / values.emailsent) * values.emailBounce

      setResults(result.toFixed(2))
    } catch (err) {
      helpers.setErrors({ submit: err.data.error.message })
    }
  }

  const reSetData = () => {
    formik.resetForm()
    setResults('')
  }

  const formik = useFormik({
    initialValues: {
      emailsent: '',
      emailBounce: ''
    },
    validationSchema,
    onSubmit: async (values, helpers) => {
      try {
        await handleDataSubmit(values, helpers, true)
      } catch (err) {
        helpers.setErrors({ submit: err.data.error.message })
      }
    }
  })

  return (
    <Box sx={{ px: { sm: '7%' }, py: { sm: 5 }, p: 4, fontFamily: 'Inter' }}>
      <Helmet>
        <title>Email Bounce Rate Calculator - Analyze Campaign Performance</title>
        <meta name='description' content="Quickly check your campaign or newsletter's bounce rate with our free email bounce rate calculator. Measure your success in seconds!" />
      </Helmet>
      <Typography variant='h5' sx={{ fontWeight: 'bold', color: theme?.colors?.main || 'primary.main' }}>
        Email Bounce Rate Calculator: Instantly Assess Your Campaign's Bounce Rate
      </Typography>

      <Typography color={theme?.colors?.main || 'primary.main'} sx={{ fontSize: '0.8rem' }}>
        Check your campaign or newsletter's email bounce rate in seconds with our free email bounce
        rate calculator.
      </Typography>

      {/* Email Bounce Rate Calculator Form */}
      <form noValidate onSubmit={formik.handleSubmit}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            flexDirection: { xs: 'column', sm: 'row' },
            mt: { xs: '24px', sx: '24px', md: 3, lg: 3, xl: 3 }
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: { sm: 1 },
              flexDirection: { xs: 'column', sm: 'row' },
              mb: { xs: 0, sm: 0 },
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            <TextField
              variant='outlined'
              onChange={formik.handleChange}
              error={!!(formik.touched.emailsent && formik.errors.emailsent)}
              helperText={formik.touched.emailsent && formik.errors.emailsent}
              onBlur={formik.handleBlur}
              name='emailsent'
              placeholder='Number of emails sent'
              value={formik?.values?.emailsent}
              type='number'
              sx={{
                borderColor: 'gray.300',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  width: { md: '21vw', sm: '35vw', xs: 'auto' },
                  maxHeight: '44px',
                  color: theme?.colors?.main || 'primary.main'
                },
                mb: { xs: 0, sm: 0 },
                paddingBottom: { xs: '8px', sm: '11px' },
                paddingRight: { sm: '0px' }
              }}
            />

            <TextField
              variant='outlined'
              onChange={formik.handleChange}
              error={!!(formik.touched.emailBounce && formik.errors.emailBounce)}
              helperText={formik.touched.emailBounce && formik.errors.emailBounce}
              onBlur={formik.handleBlur}
              name='emailBounce'
              placeholder='Number of Emails that Bounced'
              type='number'
              value={formik?.values?.emailBounce}
              sx={{
                borderColor: 'gray.300',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  width: { md: '21vw', sm: '35vw', xs: 'auto' },
                  maxHeight: '44px',
                  color: theme?.colors?.main || 'primary.main'
                },
                mb: { xs: 0, sm: 0 },
                paddingBottom: { xs: '8px', sm: '11px' },
                paddingRight: { sm: '0px' }
              }}
            />
          </Box>

          <Button
            variant='contained'
            color='primary'
            sx={{
              ml: [0, 4],
              px: 4,
              py: 2,
              width: { sm: 'fit-content', xs: '100%' },
              padding: '10px',
              marginLeft: { xs: '7px', sm: '4' },
              marginTop: { xs: 2, sm: 0 },
              maxHeight: '44px',
              cursor:
                formik?.values?.emailsent && formik?.values?.emailBounce
                  ? 'pointer'
                  : 'not-allowed',
              bgcolor: theme?.colors?.main || '#216fed'
            }}
            disabled={!(formik?.values?.emailsent && formik?.values?.emailBounce)}
            type='submit'
          >
            {formik.isSubmitting ? <CircularProgress size={20} color='inherit' /> : <>Calculate</>}
          </Button>
        </Box>
      </form>

      {results !== '' && (
        <Box
          sx={{
            py: { sm: '40px', xs: '20px' },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'start',
            border: '6px solid #ECEDF5',
            padding: { sm: '30px', xs: '15px' },
            marginTop: '32px',
            borderRadius: '8px',
            width: 'fit-content'
          }}
        >
          <Typography variant='h5' component='h3' sx={{ fontWeight: 'bold', marginBottom: '20px' }}>
            Email Bounce Rate Result
          </Typography>
          <Paper
            variant='outlined'
            sx={{
              borderRadius: '8px',
              width: { md: '65%', sm: '100%', xs: '100%' },
              paddingTop: '32px'
            }}
          >
            <Box sx={{ borderBottom: '1px solid', padding: { sm: '32px', xs: '16px' } }}>
              <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
                Your Bounce Rate <span style={{ color: '#D54444' }}>{results}%</span>
              </Typography>
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  my: 2
                }}
              >
                {results < 2
                  ? (
                    <Typography>
                      Your List Seems To be healthy. Please read Google guideline on emails sending here :
                      <Link href='https://support.google.com/a/answer/81126?hl=en'>Email Sending Guideline</Link>
                    </Typography>)
                  : (
                    <Typography>
                      Your email list needs your attention, your bounce rate is higher then usual.
                      {seoData?.title}'s email validation service, you can get this even lower.
                    </Typography>
                    )}
              </Box>
            </Box>
          </Paper>
          <Button
            variant='contained'
            sx={{
              backgroundColor: theme?.colors?.main || '#6E58F1',
              '&:hover': {
                backgroundColor: theme?.colors?.dark || '#7c68f1'
              },
              color: 'white',
              px: 4,
              py: 1.2,
              mt: 4,
              width: { md: '20%', xs: '100%' },
              borderRadius: '8px',
              minHeight: '35px'
            }}
            onClick={reSetData}
          >
            Start Over
          </Button>
        </Box>
      )}
    </Box>
  )
}

export default EmailBounceRateCalculator
