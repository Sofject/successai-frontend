import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  IconButton,
  Link,
  Stack,
  TextField,
  Divider,
  Typography,
  useTheme,
  useMediaQuery,
  InputAdornment,
  Modal
} from '@mui/material'
import { useFormik } from 'formik'
import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import SuccessAiBlueLogo from 'src/assets/succes.ai-blue-logo-solid.svg'
import {
  setAuthToken,
  useForgotPasswordMutation,
  useLoginMutation,
  useRegisterMutation,
  useResendVerifyLinkMutation
} from 'src/services/auth-service.js'
import * as Yup from 'yup'
import toast from 'react-hot-toast'
import { useLazyGetMeQuery, useLazyUpdateGoogleTrackingQuery } from 'src/services/user-service'
import { useLazyGetCurrentPlanQuery } from 'src/services/billing-service'
import { useGoogleLogin } from '@react-oauth/google'
import jwtDecode from 'jwt-decode'
import { FacebookLoginButton } from './FacebookLoginButton'
import { VisibilityOff, Visibility } from '@mui/icons-material'
import axios from 'axios'
import { useMsal } from '@azure/msal-react'
import { loginRequest } from 'src/msalConfig'
import RedirectButton from 'src/components/RedirectButton'
import LoginAnimation from './loginAnimation'
import Turnstile from 'react-turnstile'
import MicrosoftLogo from 'src/assets/auth/microsoft-icon.png'
import GoogleLogo from 'src/assets/auth/google-icon.png'
import { initializeTheme, useLazyGetPartnerDetailsQuery } from 'src/services/theme-service'
import { useDispatch } from 'react-redux'
import { ManageSubUsersStatus } from 'src/config'
import { setWhiteLabelTeamMemberStatus } from '../../store/reducers/whiteLabelTeamMemberStatus'

const LoginPage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [register] = useRegisterMutation()
  const [login] = useLoginMutation()
  const [resendVerifyLink, { isLoading: isResendLinkVerifyLinkLoading }] =
    useResendVerifyLinkMutation()
  const [forgotPassword] = useForgotPasswordMutation()
  const [fetchPartnerDetails, { data: partnerDetails, isSuccess, isLoading: isPartnerLoading }] = useLazyGetPartnerDetailsQuery()
  const [queryParameters] = useSearchParams()
  const encodedPartnerKey = queryParameters.get('ps_partner_key')
  const [, setOpenForgotPasswordDialog] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [captchaOpen, setCaptchaOpen] = useState(false)
  const [captchaToken, setCaptchaToken] = useState('')
  const [captchaTriggered, setCaptchaTriggered] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [getme, { data }] = useLazyGetMeQuery()

  const [getCurrentPlan, { data: planData }] = useLazyGetCurrentPlanQuery()

  const [updateTracking] = useLazyUpdateGoogleTrackingQuery()
  useEffect(() => {
    if (reloadDomOnce === 'true') {
      // Reload the page
      window.location.reload()
      // Remove the item from localStorage
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        window.localStorage.removeItem('reloadDom')
      }
    }
  }, [])

  const { instance } = useMsal()
  const activeAccount = instance.getActiveAccount()
  const handleRedirect = () => {
    instance
      .loginPopup({
        ...loginRequest,
        prompt: 'select_account'
      })
      .catch((error) => {
        instance.clearCache()
        return toast.error(error.message)
      })
  }

  useEffect(() => {
    if (!activeAccount) {
      return
    }
    const decoded = jwtDecode(activeAccount.idToken)
    instance.setActiveAccount(null)
    if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
      window.sessionStorage.clear()
    }
    const userData = {
      email: decoded.preferred_username,
      name: {
        first: decoded.name.split(' ')[0],
        last: decoded.name.split(' ')[1] || ''
      },
      password: decoded.sub,
      googleId: decoded.sub
    }

    handleSocialSignUp(userData, 'microsoft')
  }, [activeAccount])

  useEffect(() => {
    if (data && planData) {
    // Prioritize plan-based redirection for users with active subscriptions
      if (
        data &&
      (planData.subscription?.sendingWarmup?.expiresAt || planData.subscription?.leads?.expiresAt)
      ) {
        updateTracking()
        toast.success('Successfully logged in')

        // Check the plan type and redirect accordingly
        if (planData.subscription?.leads?.expiresAt) {
          navigate('/leadFinder')
        } else if (planData.subscription?.sendingWarmup?.expiresAt) {
          navigate('/campaigns')
        } else {
          navigate(`/accounts?user=generalpaiduser&email_address=${data?.email}&user_id=${data?._id}`)
        }
        return
      }

      // Handle Early Bird users
      if (
        data.isEarlyBirdAccessUser &&
      !data.isEarlyBirdDealRefund &&
      !data?.isTrackedByGoogleAds
      ) {
        updateTracking()
        toast.success('Successfully logged in')
        navigate(`/accounts?user=lifetimepaidUser&email_address=${data?.email}&user_id=${data?._id}`)
        return
      }

      // Handle users tracked by Google Ads
      if (data?.isTrackedByGoogleAds) {
        toast.success('Successfully logged in')
        navigate(`/accounts?email_address=${data?.email}&user_id=${data?._id}`)
        return
      }

      // Handle free users
      if (!data?.isTrackedByGoogleAds) {
        updateTracking()
        navigate(`/accounts?user=freeUser&email_address=${data?.email}&user_id=${data?._id}`)
        toast.success('Successfully logged in')
      }
    } else if (data && data?.appSumoCode) {
      updateTracking()
      toast.success('Successfully logged in')
      navigate(`/accounts?email_address=${data?.email}&user_id=${data?._id}`)
    }
  }, [data, planData, updateTracking])

  useEffect(() => {
    if (isSuccess && partnerDetails) {
      dispatch(initializeTheme({
        theme: { ...partnerDetails.theme, logo: partnerDetails.theme.logo, favicon: partnerDetails.theme.favicon },
        customDomain: partnerDetails.customDomain,
        seo: partnerDetails.seo,
        configs: partnerDetails.configs
      }))
    }
  }, [isSuccess, partnerDetails, dispatch])

  const handleSocialSignUp = async (values, provider) => {
    let stripeCustomerId
    try {
      const result = await register(values)
      if (
        result?.error &&
        result?.error.status === 400 &&
        result?.error?.data?.error?.message === 'Email already exists'
      ) {
        const { email, password } = values
        const reqObj = {
          email,
          password,
          [`is${provider.charAt(0).toUpperCase() + provider.slice(1)}Login`]: true
        }

        const response = await login(reqObj)
        // if
        if (response?.data?.authToken?.message === 'Different provider login') {
          if (typeof window !== 'undefined') {
            const userResponse = window.confirm(
              'Account with this email already exist with some other provider. Do you want to continue with that account?'
            )
            if (userResponse) {
              setAuthToken(response?.data?.authToken?.authToken)
              await getme()
              await getCurrentPlan()
              return
            } else return
          }
        }
        if (response.error) {
          toast.error(response?.error?.data?.error?.message || 'Something went wrong')
          return
        }

        setAuthToken(response?.data?.authToken?.authToken)
        await getme()
        await getCurrentPlan()
        return
      }
      if (result?.error) {
        toast.error(result.error?.data?.error?.message || 'Something went wrong')
        return
      }
      ({ stripeCustomerId } = result?.data)
      setAuthToken(result?.data?.authToken)
      await getme()
      await getCurrentPlan()
      growsumo.data.name = `${values?.name?.first} ${values?.name?.last}`
      growsumo.data.email = values?.email
      growsumo.data.customer_key = values?.email
      growsumo.data.partner_key = atob(encodedPartnerKey)
      growsumo.data.provider_key = stripeCustomerId
      if (stripeCustomerId && encodedPartnerKey) {
        growsumo.createSignup()
      }
      /* eslint-enable no-undef */
    } catch (err) {
      toast.error(err)
    }
  }

  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
      password: Yup.string().max(255).required('Password is required')
    }),
    onSubmit: async (values, helpers) => {
      try {
        if (!captchaToken) {
          return
        }
        values.captchaToken = captchaToken
        const response = await login(values).unwrap()
        if (response?.authToken?.twofaEnabled) {
          navigate('/two-factor-authentication', { state: { responseData: response.authToken } })
        } else {
          setAuthToken(response?.authToken?.authToken)

          if (response?.authToken?.isWhiteLabelUser && response?.authToken?.teamMember) {
            dispatch(setWhiteLabelTeamMemberStatus({
              partnerStatus: 'teamMember',
              permissions: {
                manageSubUsers: response?.authToken?.teamMember?.permissions?.manageSubUsers,
                manageBranding: response?.authToken?.teamMember?.permissions?.manageBranding,
                managePlans: response?.authToken?.teamMember?.permissions?.managePlans,
                manageTeamMembers: response?.authToken?.teamMember?.permissions?.manageTeamMembers
              }
            }))
          } else if (response?.authToken?.isWhiteLabelUser) {
            dispatch(setWhiteLabelTeamMemberStatus({
              partnerStatus: 'owner',
              permissions: {
                manageSubUsers: ManageSubUsersStatus.ALL,
                manageBranding: true,
                managePlans: true,
                manageTeamMembers: true
              }
            }))
          } else {
            dispatch(setWhiteLabelTeamMemberStatus({
              partnerStatus: 'success-ai-user',
              permissions: {
                manageSubUsers: ManageSubUsersStatus.NONE,
                manageBranding: false,
                managePlans: false,
                manageTeamMembers: false
              }
            }))
          }
          await getme()
          await getCurrentPlan()
          if (response?.authToken?.isWhiteLabelUser) {
            await fetchPartnerDetails()
          }
        }
      } catch (err) {
        setIsSubmitting(false)
        helpers.setErrors({ submit: err.data.error.message })
      }
    }
  })

  const formikForgotPassword = useFormik({
    initialValues: {
      email: ''
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('Please enter a valid email address')
        .max(255)
        .required('This field is mandatory.')
    }),
    onSubmit: async (values, helpers) => {
      try {
        const { message } = await forgotPassword(values).unwrap()
        toast.success(message)
        setOpenForgotPasswordDialog(false)
        formikForgotPassword.resetForm()
      } catch (err) {
        helpers.setErrors({ submit: err.data.error.message })
      }
    }
  })

  const handleResendVerifyLinkClick = async () => {
    await resendVerifyLink({ email: formik.values.email }).unwrap()
    navigate('/register/verify-email')
  }

  const handleClickOpenResetPasswordDialog = () => {
    setOpenForgotPasswordDialog(true)
  }

  const theme = useTheme()
  const isMdUp = useMediaQuery((theme) => theme.breakpoints.up('md'))

  let reloadDomOnce
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    reloadDomOnce = window.localStorage.getItem('reloadDom')
  }
  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (response) => {
      try {
        const accessToken = response.access_token
        const userInfoResponse = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })

        const { email, given_name: givenName, family_name: familyName, sub } = userInfoResponse.data
        const userData = {
          email,
          name: {
            first: givenName,
            last: familyName
          },
          password: sub,
          googleId: sub
        }

        handleSocialSignUp(userData, 'google')
      } catch (error) {
        toast.error(error)
      }
    },
    onError: (error) => {
      toast.error(error)
    }
  })

  const handlePreSubmit = async () => {
    setIsSubmitting(true)
    const errors = await formik.validateForm() // Triggers validation manually

    if (Object.keys(errors).length > 0) {
      // If there are validation errors, show them
      formik.setTouched({
        email: true,
        password: true
      })
      return
    }

    // If form is valid, clear previous CAPTCHA, show modal
    setCaptchaToken('')
    setCaptchaOpen(true)
    setCaptchaTriggered(true)
  }

  const handleCloseModal = () => {
    setCaptchaOpen(false)
    setCaptchaToken('')
    setCaptchaTriggered(false)
    setIsSubmitting(false)
  }

  useEffect(() => {
    if (captchaTriggered && captchaToken) {
      setCaptchaOpen(false)
      setCaptchaTriggered(false)
      formik.setFieldValue('captchaToken', captchaToken) // optional
      formik.submitForm() // ✅ triggers formik.onSubmit
    }
  }, [captchaToken, captchaTriggered])

  return (
    <>
      <Box
        sx={{
          width: '100%',
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'flex-start',
          backgroundColor: '#F2F4F6'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            width: isMdUp ? '35%' : '100%',
            paddingBlock: { xs: 0, sm: 0, md: 0, lg: '24px', xl: '24px', xxl: '24px' },
            paddingInline: '5%',
            backgroundColor: theme.palette.background.default
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0px',
              alignItems: 'flex-start',
              justifyContent: 'center',
              maxWidth: '550px',
              width: '100%',
              marginInline: 'auto'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                gap: '16px',
                paddingTop: '0px'
              }}
            >
              <Box>
                <img src={SuccessAiBlueLogo} style={{ height: '36px', width: 'auto' }} />
              </Box>
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                {isResendLinkVerifyLinkLoading
                  ? (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexDirection: 'column',
                        height: 300
                      }}
                    >
                      <CircularProgress />
                      <Typography sx={{ mt: 3, fontSize: '20px', fontWeight: 500, color: theme.palette.primary.main }}>
                        Please wait...
                      </Typography>
                    </Box>
                    )
                  : (
                    <>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                          width: '100%'
                        }}
                      >
                        <Typography
                          sx={{
                            width: '100%',
                            fontSize: { xs: '16px', sm: '16px', md: '16px', lg: '20px', xl: '20px', xxl: '26px' },
                            fontWeight: 600,
                            color: '#101010'
                          }}
                        >
                          Sign In
                        </Typography>
                      </Box>
                      <RedirectButton
                        buttonImage={
                          <img
                            src={GoogleLogo}
                            alt='google logo'
                            style={{ height: '16px', width: '16px' }}
                          />
                        }
                        buttonText='Continue with Google'
                        handleClick={handleGoogleLogin}
                        buttonStyle={{ marginTop: '18px' }}
                      />
                      <RedirectButton
                        buttonImage={
                          <img
                            src={MicrosoftLogo}
                            alt='microsoft logo'
                            style={{ height: '16px', width: '16px' }}
                          />
                        }
                        buttonText='Continue with Microsoft'
                        buttonStyle={{ marginTop: '12px' }}
                        handleClick={handleRedirect}
                      />

                      <FacebookLoginButton
                        handleSocialSignUp={handleSocialSignUp}
                      />

                      {/* <RedirectButton
                  buttonImage={<img src={AppleLogo} alt="apple logo" style={{ height: '16px', width: '16px' }} />}
                  buttonText="Continue with Apple"
                  buttonStyle={{ marginTop: "12px" }}
                  handleClick={() => {}}
                /> */}

                      <Box display='flex' alignItems='center' width='100%' mt={2}>
                        <Divider sx={{ flex: 1, borderColor: '#D7D9E6' }} />
                        <Typography sx={{ mx: 2, color: '#92979C', fontSize: '13px' }}>or</Typography>
                        <Divider sx={{ flex: 1, borderColor: '#D7D9E6' }} />
                      </Box>

                      <form
                        noValidate onSubmit={(e) => {
                          e.preventDefault()
                          handlePreSubmit()
                        }} style={{ width: '100%' }}
                      >
                        <Stack
                          sx={{ alignItems: 'center', justifyContent: 'center', width: '100%' }}
                        >
                          <Typography
                            sx={{
                              width: '100%',
                              textAlign: 'left',
                              fontSize: '14px',
                              fontWeight: 500,
                              lineHeight: '20px',
                              color: '#101010',
                              mt: { xs: '6px', sm: '6px', md: '6px', lg: 2, xl: 2, xxl: 2 }
                            }}
                          >
                            Email
                          </Typography>
                          <TextField
                            error={!!(formik.touched.email && formik.errors.email)}
                            fullWidth
                            helperText={formik.touched.email && formik.errors.email}
                            name='email'
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            type='email'
                            value={formik.values.email}
                            placeholder='Enter email'
                            variant='outlined'
                            sx={{
                              mt: 1,
                              width: '100%',
                              backgroundColor: 'white',
                              '& div': { pl: 0.3 },
                              '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                              '& div input': {
                                py: 1.5,
                                fontSize: '13px',
                                fontWeight: 400,
                                letterSpacing: '0em',
                                '&::placeholder': {
                                  color: 'rgba(40, 40, 123, 0.5)'
                                }
                              }
                            }}
                          />
                          <Typography
                            sx={{
                              width: '100%',
                              textAlign: 'left',
                              fontSize: '14px',
                              fontWeight: 500,
                              lineHeight: '20px',
                              color: '#101010',
                              mt: { xs: '6px', sm: '6px', md: '6px', lg: 2, xl: 2, xxl: 2 }
                            }}
                          >
                            Password
                          </Typography>
                          <TextField
                            error={!!(formik.touched.password && formik.errors.password)}
                            fullWidth
                            helperText={formik.touched.password && formik.errors.password}
                            name='password'
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            type={showPassword ? 'text' : 'password'}
                            value={formik.values.password}
                            placeholder='Enter password'
                            variant='outlined'
                            sx={{
                              mt: 1,
                              width: '100%',
                              backgroundColor: 'white',
                              '& div': { pl: 0.3 },
                              '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                              '& div input': {
                                py: 1.5,
                                fontSize: '13px',
                                fontWeight: 400,
                                letterSpacing: '0em',
                                '&::placeholder': {
                                  color: 'rgba(40, 40, 123, 0.5)'
                                }
                              },
                              '& .MuiFormHelperText-root': { textAlign: 'right', mx: 0 }
                            }}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <IconButton
                                    onClick={() => setShowPassword(!showPassword)}
                                    edge='end'
                                    aria-label='toggle password visibility'
                                  >
                                    {showPassword ? <Visibility /> : <VisibilityOff />}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                          />
                        </Stack>
                        {formik.errors.submit && (
                          <Typography
                            color='error'
                            sx={{ mt: 3, textAlign: 'right' }}
                            variant='body2'
                          >
                            {formik.errors.submit}
                          </Typography>
                        )}
                        {formik.errors.submit === 'Email not verified' && (
                          <Typography
                            sx={{
                              textAlign: 'center',
                              fontWeight: 600,
                              fontSize: 16,
                              cursor: 'pointer'
                            }}
                            onClick={handleResendVerifyLinkClick}
                          >
                            Need another verification link?
                          </Typography>
                        )}
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mt: 2
                          }}
                        >
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Checkbox sx={{ padding: 0 }} />
                            <Typography
                              sx={{
                                color: '#101010',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 500
                              }}
                              onClick={handleClickOpenResetPasswordDialog}
                            >
                              Remember me
                            </Typography>
                          </Box>
                          <Typography
                            sx={{
                              color: '#0071F6',
                              cursor: 'pointer',
                              mt: 1,
                              '&:hover': {
                                color: '#164694'
                              },
                              mr: 0.5,
                              fontSize: '13px',
                              fontWeight: 700,
                              lineHeight: '16px'
                            }}
                            onClick={handleClickOpenResetPasswordDialog}
                          >
                            <Link href='/forget-password' sx={{ textDecoration: 'none' }}>
                              {' '}
                              Forgot password?
                            </Link>
                          </Typography>
                        </Box>
                        <Button
                          fullWidth
                          sx={{
                            mt: 2,
                            py: 2,
                            fontSize: '14px',
                            fontWeight: 700,
                            borderRadius: '14px'
                          }}
                          type='button'
                          variant='contained'
                          onClick={handlePreSubmit}
                          disabled={!formik.isValid || isSubmitting}
                        >
                          {formik.isSubmitting || isPartnerLoading || isSubmitting
                            ? (
                              <CircularProgress size={20} color='inherit' />
                              )
                            : (
                              <>
                                <Typography sx={{ fontWeight: 600, fontSize: '14px' }}>
                                  Sign in to Success.ai
                                </Typography>
                              </>
                              )}
                        </Button>
                        <Box sx={{ mt: 2 }}>
                          <Typography
                            sx={{
                              color: '#101010',
                              fontSize: '14px',
                              fontWeight: 500
                            }}
                          >
                            Don't have an account?
                            <Link
                              href='/register'
                              sx={{
                                textDecoration: 'none',
                                '&:hover': {
                                  color: '#164694'
                                },
                                ml: 0.3,
                                color: '#0071F6',
                                fontWeight: 700
                              }}
                            >
                              Create an account
                            </Link>
                          </Typography>
                        </Box>
                      </form>
                    </>
                    )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignSelf: 'center' }}>
              <Typography
                sx={{
                  color: '#8181B0',
                  fontSize: '13px',
                  fontWeight: 500,
                  lineHeight: '18px',
                  mt:2
                }}
              >
                2025 Success.ai, All right Reserved
              </Typography>
            </Box>
          </Box>
        </Box>
        {isMdUp &&
          (
            <Box
              sx={{
                background: 'linear-gradient(to bottom, #3F4FF8 50%, #01052AE0)',
                color: 'white',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                justifyContent: 'center',
                alignItems: 'center',
                overflow: 'hidden',
                width: '65%',
                paddingBottom: 3
              }}
            >
              <LoginAnimation />
            </Box>
          )}
      </Box>

      <Modal
        open={captchaOpen}
        onClose={handleCloseModal}
        componentsProps={{
          backdrop: {
            sx: {
              backgroundColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Turnstile
          sitekey={process.env.REACT_APP_CLOUDFARE_SITE_KEY}
          onSuccess={(token) => {
            setCaptchaToken(token)
            setCaptchaOpen(false)
            formik.submitForm()
          }}
          onExpire={() => setCaptchaToken('')}
        />
      </Modal>
    </>
  )
}

export default LoginPage
