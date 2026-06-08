import React, { useRef, useState, useEffect } from 'react'
import {
  Box,
  Button,
  Typography,
  useTheme,
  CircularProgress,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  TextField,
  DialogActions,
  Slide
} from '@mui/material'

import { Google } from 'src/assets/Google'
import { MicrosoftIcon } from 'src/assets/MicrosoftIcon'
import { EmailProviderIcon } from 'src/assets/EmailProviderIcon'
import ConnectGoogleAccount from './ConnectGoogleAccount'
import ConnectAnyProvider from './ConnectAnyProvider'
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded'
import { config } from 'src/config.js'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useWindowOpener from 'src/hooks/use-window-opener.js'
import {
  useConnectMicrosoftAccountMutation,
  useGetAccountMutation
} from 'src/services/account-service.js'
import toast from 'react-hot-toast'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import { ArrowLeftIconBlue } from 'src/assets/emailAccounts/connect/ArrowLeftIconBlue'
import useUserVerification from 'src/hooks/useUserVerification'
import ConnectMicrosoftAccount from './ConnectMicrosoftAccount'
import { useAuth } from 'src/auth/auth'
import { useDispatch, useSelector } from 'react-redux'
import { paths } from 'src/paths'
import axios from 'axios'
import { useGetMeAndWorkspaceQuery, useGetMeQuery } from 'src/services/user-service'
import { setWorkspace } from 'src/services/workSpace-service'
import { useGetCustomAttributesQuery } from 'src/services/intercom-service'
import { useCheckLinkedInAccountAlreadyExistsMutation, useGetUnipileHostedAuthUrlMutation, useDeleteMultichannelAccountMutation } from 'src/services/multichannel-service'
import { useBillingUsageQuery } from 'src/services/billing-service'
import { useErrorMessage } from 'src/utils/contants'

const Transition = React.forwardRef(function Transition (props, ref) {
  return <Slide direction='up' ref={ref} {...props} />
})

const TransitionStep2 = React.forwardRef(function Transition (props, ref) {
  return <Slide direction='down' ref={ref} {...props} />
})

const Page = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const [searchParams] = useSearchParams()
  const [activeStep, setActiveStep] = useState(0)
  const isCanceled = useRef(false)
  const [activeStepGAcc, setActiveStepGAcc] = useState(0)
  const { data: usage } = useBillingUsageQuery()

  const [checkLinkedInAccountAlreadyExists] = useCheckLinkedInAccountAlreadyExistsMutation()
  const [getUnipileHostedAuthUrl] = useGetUnipileHostedAuthUrlMutation()
  const [deleteLinkedAccount] = useDeleteMultichannelAccountMutation()
  const [connectMicrosoftAccount] = useConnectMicrosoftAccountMutation()
  const googleAccountRef = useRef(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showWhatsappQR, setShowWhatsappQR] = useState(false)
  const [openConnectLinkedInAccountModal, setOpenConnectLinkedInAccountModal] = useState(false)
  const [openRemoveLinkedInAccountModal, setOpenRemoveLinkedInAccountModal] = useState(false)
  const [removeLinkedInAccountId] = useState(null)
  const [linkedInEmail, setLinkedInEmail] = useState('')

  const workspace = useSelector((state) => state.workspace)
  const accounts = useSelector((state) => state.accounts)
  const maxFreeUserAllowed = useState(2)
  const [isLinkedInConnecting, setIsLinkedInConnecting] = useState(false)
  const [provider, setProvider] = useState('')
  const [getAccount] = useGetAccountMutation()
  const reconnect = searchParams.get('reconnect')
  const iframe = searchParams.get('iframe')
  const errorMsg = useErrorMessage()
  const { canEdit } = useAuth()
  const dispatch = useDispatch()
  const clearFields = () => {
    setLinkedInEmail('')
    setIsLinkedInConnecting(false)
    const captchaFrame = document.getElementById('captcha-frame')
    if (captchaFrame) {
      captchaFrame.innerHTML = ''
    }
  }
  const { shouldDisableButton: isDisabledButton, isLoading: isVerificationLoading, isFreeUser } = useUserVerification({ fetchAccountData: true })
  const { data: user } = useGetMeQuery()
  const { refetch } = useGetCustomAttributesQuery(undefined, {
    skip: user?.isWhiteLabelUser
  })
  useEffect(() => {
    if (reconnect) {
      setIsLoading(true)
      const timer = setTimeout(async () => {
        try {
          const { data } = await getAccount({
            search: reconnect
          })
          setProvider(data.account.provider)
          if (data.account.provider.includes('google')) {
            setActiveStep(1)
          } else if (data.account.provider.includes('microsoft')) {
            handleConnectMicrosoftAccount()
          } else if (data.account.provider.includes('custom')) {
            setActiveStep(3)
          }
        } catch (error) {
        } finally {
          setIsLoading(false)
        }
      }, 500)
      return () => {
        clearTimeout(timer)
      }
    }
    return () => { }
  }, [reconnect, getAccount])

  useEffect(() => {
    const shouldRedirect = isFreeUser && accounts.length > maxFreeUserAllowed

    if (shouldRedirect) {
      navigate('/accounts', { replace: true })
      toast.error('You have reached the maximum number of email accounts for your plan. Please upgrade to add more accounts.', { duration: 4000 })
    }
  }, [isFreeUser, accounts.length, navigate])

  const handleCheckLinkedinAccountExists = async (linkedInEmail) => {
    const response = await checkLinkedInAccountAlreadyExists(linkedInEmail)
    return response.data.exists
  }
  const handleConnectLinkedInAccount = async () => {
    setIsLinkedInConnecting(true)
    try {
      const accountExists = await handleCheckLinkedinAccountExists(linkedInEmail)
      if (accountExists) {
        toast.error('Account already exists')
        setOpenConnectLinkedInAccountModal(false)
        clearFields()
        return
      }
      const response = await getUnipileHostedAuthUrl({ provider: 'linkedin', linkedInEmail })
      const { object, url, detail } = response.data
      if (object !== 'HostedAuthUrl') {
        toast.error(detail)
        return
      }
      window.open(url, '_blank')
    } catch (e) {
      toast.error('Error connecting LinkedIn account')
    }
    setIsLinkedInConnecting(false)
    navigate('/accounts')
  }

  const [accountDeleteLoading, setAccountDeleteLoading] = useState(null)

  const handleDeleteLinkedAccount = async () => {
    if (!removeLinkedInAccountId) return
    setAccountDeleteLoading(true)
    try {
      const response = await deleteLinkedAccount(removeLinkedInAccountId).unwrap()
      if (response?.success) {
        toast.success('Account Deleted!')
      } else {
        toast.error(response?.error)
      }
    } catch (e) {
      toast.error('Error deleting account')
    } finally {
      setAccountDeleteLoading(false)
      setOpenConnectLinkedInAccountModal(false)
      clearFields()
    }
  }

  const handleOnMessage = async (event) => {
    if (event?.data?.provider === 'microsoft_oauth') {
      closeWindow()
      const { code } = event.data
      const toastId = toast.loading('Loading...', { duration: Infinity })
      try {
        const reconnect = searchParams.get('reconnect')
        const { message } = await connectMicrosoftAccount({ code, reconnect }).unwrap()
        toast.success(message, { id: toastId, duration: 2000 })
      } catch (error) {
        toast.error(error.data.error.message, { id: toastId, duration: 2000 })
      } finally {
        navigate('/accounts')
      }
    }
  }

  const { openWindow, closeWindow } = useWindowOpener({ onMessage: handleOnMessage })
  const handleConnectMicrosoftAccount = async () => {
    const customParams = {
      workspaceId: workspace?._id,
      iframe: iframe || false,
      isWhitelabelCustomSMTPMail: false
    }
    const state = JSON.stringify(customParams)
    const params = new URLSearchParams({
      client_id: config.MICROSOFT_OAUTH_CLIENT_ID,
      scope: config.MICROSOFT_OAUTH_SCOPE,
      redirect_uri: config.MICROSOFT_OAUTH_REDIRECT_URI,
      response_mode: 'query',
      response_type: 'code',
      prompt: 'login',
      state
    })

    if (reconnect) {
      params.append('login_hint', reconnect)
    }
    if (!user?.isWhiteLabelUser) refetch()
    const url = `${config.MICROSOFT_OAUTH_AUTHORIZATION_URL}?${params.toString()}`
    openWindow(url)
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      iframe && window.localStorage.setItem('iframe', iframe)
    }
    setTimeout(() => {
      iframe ? setActiveStep(0) : navigate('/accounts')
    }, 6000)
  }

  const handleCancelClick = () => {
    isCanceled.current = true

    navigate('/accounts')
  }
  const handleSignIn = () => {
    googleAccountRef?.current?.handleConnectGoogleAccount()
  }

  const [activeStepMAcc, setActiveStepMAcc] = useState(0)
  const handleAddMicrosoftAccounts = () => {
    setActiveStep(2)
  }

  const { data } = useGetMeAndWorkspaceQuery()
  useEffect(() => {
    dispatch(setWorkspace(data?.workspace))
    if (data?.workspace) {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        window.localStorage.setItem('workspace', JSON.stringify(data?.workspace))
      }
    }
  }, [data])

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
            width: '90%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'center'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
              width: '100%',
              flexDirection: 'column'
            }}
          >
            {' '}
            <Typography
              sx={{
                color: `${theme.palette.primary.primaryText}`,
                fontSize: '32px',
                fontWeight: 700,
                lineHeight: '40px',
                letterSpacing: '0px'
              }}
            >
              {reconnect ? 'Reconnect your Account' : 'Connect a New Account'}
            </Typography>
            {!reconnect && activeStep !== 0 && (
              <>
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '20px',
                    color: `${theme.palette.primary.main}`,
                    cursor: 'pointer',
                    mt: 1.5,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                  onClick={() => {
                    if (activeStepGAcc !== 0) {
                      setActiveStepGAcc(0)
                    }

                    setActiveStep(0)
                  }}
                >
                  <Box
                    sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}
                  >
                    <ArrowLeftIconBlue />
                  </Box>
                  Choose a Different Email Provider
                </Typography>
              </>
            )}
          </Box>

          <Box
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            {activeStep === 0
              ? (
                reconnect
                  ? (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '80vh',
                        width: '100%'
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )
                  : (
                    <>
                      <Grid
                        container
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          mt: 3,
                          width: '100%',
                          mb: 3,
                          gap: 3
                        }}
                      >
                        <Grid
                          item
                          xs={12}
                          sm={2.5}
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'flex-start',
                            borderRadius: '12px',

                            cursor: 'pointer',
                            width: { xs: '100%', sm: 'fit-content' },
                            border: '1px solid #CECECE',
                            p: 3,
                            flexDirection: 'column',
                            height: { xs: 'fit-content', sm: '100%' },
                            backgroundColor: '#fff',
                            boxShadow: '0px 12px 15px 0px #4B71970D',
                            opacity: canEdit ? 1 : 0.5
                          }}
                          onClick={() => {
                            navigate(paths.emailAccounts.orderStatus)
                          }}
                        >
                          <LanguageRoundedIcon
                            sx={{
                              background: theme.palette.primary.light,
                              padding: '5px',
                              height: '40px',
                              width: '40px',
                              borderRadius: '100%'
                            }}
                          />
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
                                color: `${theme.palette.primary.primaryText}`,
                                mt: 1.5
                              }}
                            >
                              Done For You
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: '13px',
                                fontWeight: 400,
                                lineHeight: '20px',
                                color: '#8181B0',
                                mt: 1
                              }}
                            >
                              We setup your account with optimized email delivery.Save time and Money.
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid
                          item
                          xs={12}
                          sm={2.5}
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'flex-start',

                            cursor: 'pointer',
                            width: { xs: '100%', sm: 'fit-content' },
                            p: 3,
                            border: `1px solid ${theme.palette.primary.main}`,
                            flexDirection: 'column',
                            height: { xs: 'fit-content', sm: '100%' },
                            backgroundColor: '#fff',
                            borderRadius: '12px',
                            boxShadow: '0px 12px 15px 0px #4B71970D',
                            opacity: canEdit ? 1 : 0.5
                          }}
                          onClick={() => {
                            if (!canEdit || isVerificationLoading) {
                              return
                            }
                            if (isDisabledButton && !iframe) {
                              toast.error(errorMsg)
                              return
                            }
                            setActiveStep(1)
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
                                color: '#28287B',
                                mt: 1.5
                              }}
                            >
                              Google
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: '13px',
                                fontWeight: 400,
                                lineHeight: '20px',
                                color: '#8181B0',
                                mt: 1
                              }}
                            >
                              G-Suite / Gmail
                            </Typography>
                          </Box>
                        </Grid>

                          <Grid
                            item
                            xs={12}
                            sm={2.5}
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'flex-start',
                              cursor: 'pointer',
                              width: { xs: '100%', sm: 'fit-content' },
                              p: 3,
                              border: '1px solid #FF7000',
                              flexDirection: 'column',
                              height: { xs: 'fit-content', sm: '100%' },
                              backgroundColor: '#fff',
                              borderRadius: '12px',
                              boxShadow: '0px 12px 15px 0px #4B71970D',
                              opacity: canEdit ? 1 : 0.5
                            }}
                            onClick={() => {
                              if (!canEdit || isVerificationLoading) {
                                return
                              }
                              if (isDisabledButton && !iframe) {
                                toast.error(errorMsg)
                                return
                              }
                              handleAddMicrosoftAccounts()
                            }}
                          >
                            <MicrosoftIcon />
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
                                  color: theme.palette.primary.primaryText,
                                  mt: 1.5
                                }}
                              >
                                Microsoft
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '13px',
                                  fontWeight: 400,
                                  lineHeight: '20px',
                                  color: '#8181B0',
                                  mt: 1
                                }}
                              >
                                Outlook / Office 365
                              </Typography>
                            </Box>
                          </Grid>

                        <Grid
                          item
                          xs={12}
                          sm={2.5}
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'flex-start',
                            borderRadius: '12px',

                            cursor: 'pointer',
                            width: { xs: '100%', sm: 'fit-content' },
                            border: '1px solid #CECECE',
                            p: 3,
                            flexDirection: 'column',
                            height: { xs: 'fit-content', sm: '100%' },
                            backgroundColor: '#fff',
                            boxShadow: '0px 12px 15px 0px #4B71970D',
                            opacity: canEdit ? 1 : 0.5
                          }}
                          onClick={() => {
                            if (!canEdit || isVerificationLoading) {
                              return
                            }
                            if (isDisabledButton && !iframe) {
                              toast.error(errorMsg)
                              return
                            }
                            setActiveStep(3)
                          }}
                        >
                          <EmailProviderIcon />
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
                                color: `${theme.palette.primary.primaryText}`,
                                mt: 1.5
                              }}
                            >
                              Any Email Provider
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: '13px',
                                fontWeight: 400,
                                lineHeight: '20px',
                                color: '#8181B0',
                                mt: 1
                              }}
                            >
                              IMAP / SMTP
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                      <Grid
                        container
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          mt: 3,
                          width: '100%',
                          mb: 3,
                          gap: 3
                        }}
                      >
                        <Grid
                          item
                          xs={12}
                          sm={2.5}
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'flex-start',
                            borderRadius: '12px',

                            cursor: usage?.linkedinCredits && usage?.linkedinCredits > 0 ? 'pointer' : 'not-allowed',
                            width: { xs: '100%', sm: 'fit-content' },
                            p: 3,
                            flexDirection: 'column',
                            height: { xs: 'fit-content', sm: '100%' },
                            backgroundColor: usage?.linkedinCredits && usage?.linkedinCredits > 0 ? '#fff' : '#D3D3D3',
                            opacity: canEdit ? 1 : 0.5
                            }}
                            onClick={() => {
                              if (!usage?.linkedinCredits || usage?.linkedinCredits <= 0) {
                                toast.error("You don't have any LinkedIn credits left.")
                                return
                              }

                              setOpenConnectLinkedInAccountModal(true)
                            }}
                          >
                            <div
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
                            >
                              <LinkedInIcon sx={{ background: theme.palette.primary.light, padding: '5px', height: '40px', width: '40px', borderRadius: '100%' }} />
                            </div>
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
                                  color: `${theme.palette.primary.primaryText}`,
                                  mt: 1.5
                                }}
                              >
                                Connect with LinkedIn
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '13px',
                                  fontWeight: 400,
                                  lineHeight: '20px',
                                  color: '#8181B0',
                                  mt: 1
                                }}
                              >
                                Connect with your linkedin account and send invitations and messages to your leads.
                              </Typography>
                            </Box>
                          </Grid>
                          {/* <Grid
                        item
                        xs={12}
                        sm={2.5}
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "flex-start",
                          borderRadius: "12px",

                          cursor: "pointer",
                          width: { xs: "100%", sm: "fit-content" },
                          border: "1px solid #CECECE",
                          p: 3,
                          flexDirection: "column",
                          height: { xs: "fit-content", sm: "100%" },
                          backgroundColor: "#fff",
                          boxShadow: "0px 12px 15px 0px #4B71970D",
                          opacity: canEdit ? 1 : 0.5,
                        }}
                        onClick={() => {
                          handleConnectWhatsAppAccount()
                        }}
                      >
                        <WhatsApp sx={{ background: "#E7F0FF", padding: '5px', height: '40px', width: '40px', borderRadius: '100%' }} />
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "14px",
                              fontWeight: 700,
                              lineHeight: "26px",
                              color: "#28287B",
                              mt: 1.5,
                            }}
                          >
                            Connect with WhatsApp
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "13px",
                              fontWeight: 400,
                              lineHeight: "20px",
                              color: "#8181B0",
                              mt: 1,
                            }}
                          >
                            Connect with your WhatsApp account and send invitations and messages to your leads.
                          </Typography>
                        </Box>
                      </Grid> */}
                        <Grid
                          item
                          xs={12}
                          sm={2.5}
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'flex-start',
                            borderRadius: '12px',
                            width: { xs: '100%', sm: 'fit-content' },
                            p: 3,
                            flexDirection: 'column',
                            height: { xs: 'fit-content', sm: '100%' }
                          }}
                        />
                        <Grid
                          item
                          xs={12}
                          sm={2.5}
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'flex-start',
                            borderRadius: '12px',
                            width: { xs: '100%', sm: 'fit-content' },
                            p: 3,
                            flexDirection: 'column',
                            height: { xs: 'fit-content', sm: '100%' }
                          }}
                        />
                      </Grid>
                      <Dialog open={showWhatsappQR}>
                        {/* <DialogTitle>{generatingQR ? "" : "Scan the QR code to connect with your WhatsApp account "}</DialogTitle> */}
                        <DialogContent
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            alignItems: 'center'
                          }}
                        >
                          {/* {generatingQR ? <CircularProgress /> : <div dangerouslySetInnerHTML={{ __html: whatsAppQRstring }} />}
                        {!generatingQR && <div>
                          *Don't click on Done or Cancel the process until the QR code is scanned in your WhatsApp
                        </div>} */}
                          <Typography
                            variant='h4'
                          >
                            This feature is under Development
                          </Typography>
                        </DialogContent>
                        <DialogActions
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center'
                          }}
                        >
                          <Button
                            onClick={() => {
                              setShowWhatsappQR(false)
                            }}
                          >
                            Cancel
                          </Button>
                        </DialogActions>
                        {/* {!generatingQR && <DialogActions sx={
                        {
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }
                      }>
                        <Button onClick={() => { setShowWhatsappQR(false); setWhatsAppQRstring("") }}>Cancel</Button>
                        <Button onClick={() => { handleCheckWhatsAppConnection(); setShowWhatsappQR(false) }}>Done</Button>
                      </DialogActions>} */}
                      </Dialog>
                      <Dialog
                        open={openConnectLinkedInAccountModal}
                        TransitionComponent={TransitionStep2}
                        keepMounted
                        onClose={() => setOpenConnectLinkedInAccountModal(false)}
                        aria-describedby='alert-dialog-slide-description'
                        sx={{ zIndex: '10' }}
                      >
                        <DialogTitle>Connect Your LinkedIn Account</DialogTitle>
                        <DialogContent>
                          <DialogContentText id='alert-dialog-slide-description'>
                            Connect with your linkedin account to send messages and connection requests
                          </DialogContentText>
                          <TextField
                            autoFocus
                            required
                            margin='dense'
                            id='email'
                            name='email'
                            label='LinkedIn Email Address'
                            value={linkedInEmail}
                            type='email'
                            fullWidth
                            variant='standard'
                            onChange={(e) => setLinkedInEmail(e.target.value)}
                          />
                          {/* <TextField
                            autoFocus
                            required
                            margin='dense'
                            id='password'
                            name='password'
                            label='LinkedIn Password'
                            value={linkedInPassword}
                            type='password'
                            fullWidth
                            variant='standard'
                            onChange={(e) => setLinkedInPassword(e.target.value)}
                          /> */}
                            <div id='captcha-frame' />
                          </DialogContent>
                          <DialogActions>
                            <Button
                              onClick={() => {
                                clearFields()
                                setOpenConnectLinkedInAccountModal(false)
                              }}
                            >
                              Cancel
                            </Button>
                            {isLinkedInConnecting
                              ? (
                                <CircularProgress disableShrink size={30} />
                                )
                              : (
                                <Button onClick={() => handleConnectLinkedInAccount()}>Connect</Button>
                                )}
                          </DialogActions>
                        </Dialog>

                        <Dialog
                          open={openRemoveLinkedInAccountModal}
                          TransitionComponent={Transition}
                          keepMounted
                          onClose={() => setOpenRemoveLinkedInAccountModal(false)}
                          aria-describedby='alert-dialog-slide-description'
                          sx={{ zIndex: '10' }}
                        >
                          <DialogTitle>Remove Your LinkedIn Account</DialogTitle>
                          <DialogContent>
                            <DialogContentText id='alert-dialog-slide-description'>
                              Your LinkedIn account is already in use. Do you want to delete the previous account and all its data?
                            </DialogContentText>
                          </DialogContent>
                          <DialogActions>
                            <Button onClick={() => setOpenRemoveLinkedInAccountModal(false)}>
                              No
                            </Button>
                            {accountDeleteLoading
                              ? (
                                <CircularProgress disableShrink size={30} />
                                )
                              : (
                                <Button variant='contained' color='error' onClick={handleDeleteLinkedAccount}>Yes</Button>
                                )}
                          </DialogActions>
                        </Dialog>
                      </>
                      )
                )
              : activeStep === 1
                ? (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '100%',
                        flexDirection: 'column',
                        mt: 3,
                        boxShadow: '0px 12px 15px 0px #4B71970D',
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        p: 3
                      }}
                    >
                      {' '}
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          mb: 3
                        }}
                      >
                        <Google />
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'space-around',
                            ml: 1.5
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '18px',
                              color: `${theme.palette.primary.primaryText}`
                            }}
                          >
                            Connect your Google Account
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '13px',
                              fontWeight: 400,
                              lineHeight: '16px',
                              color: '#8181B0',
                              mt: 1
                            }}
                          >
                            Gmail / G-Suite
                          </Typography>
                        </Box>
                      </Box>
                      <ConnectGoogleAccount
                        iframe={iframe}
                        activeStepGAcc={activeStepGAcc}
                        setActiveStepGAcc={setActiveStepGAcc}
                        setActiveStep={setActiveStep}
                        ref={googleAccountRef}
                      />
                    </Box>
                  </>
                )
                : activeStep === 2
                  ? (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '100%',
                        flexDirection: 'column',
                        mt: 3,
                        boxShadow: '0px 12px 15px 0px #4B71970D',
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        p: 3
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          mb: 3
                        }}
                      >
                        <MicrosoftIcon />
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'space-around',
                            ml: 1.5
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '18px',
                              color: `${theme.palette.primary.primaryText}`
                            }}
                          >
                            Connect your Microsoft Account
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '13px',
                              fontWeight: 400,
                              lineHeight: '16px',
                              color: '#8181B0',
                              mt: 1
                            }}
                          >
                            Outlook / Office 365
                          </Typography>
                        </Box>
                      </Box>
                      <ConnectMicrosoftAccount
                        iframe={iframe}
                        activeStepMAcc={activeStepMAcc}
                        setActiveStepMAcc={setActiveStepMAcc}
                        setActiveStep={setActiveStep}
                      />
                    </Box>
                  )
                  : activeStep === 2
                    ? (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column-reverse', sm: 'row' },
                          justifyContent: 'center',
                          alignItems: 'center',
                          width: '100%',
                          gap: 2,
                          mt: activeStep !== 0 ? 3 : 0
                        }}
                      >
                        {activeStep === 2 && (
                          <Button
                            variant='contained'
                            sx={{
                              fontSize: '14px',
                              px: 4,
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              backgroundColor: theme.palette.primary.main,
                              color: theme.palette.primary.contrastText,
                              border: `1px solid ${theme.palette.primary.main}`,
                              py: 1.5,
                              width: { xs: '100%', sm: 'fit-content' },

                              '&:hover': {
                                boxShadow: 15
                              }
                            }}
                            onClick={() => {
                              setActiveStepMAcc()
                            }}
                          >
                            I confirm that IMAP and Auth-SMTP is enabled
                          </Button>
                        )}
                      </Box>
                    )
                    : activeStep === 2
                      ? (
                        <></>
                      )
                      : activeStep === 3
                        ? (
                          <ConnectAnyProvider
                            isCanceled={isCanceled}
                            iframe={iframe}
                            setActiveStep={setActiveStep}
                          />
                        )
                        : null}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column-reverse', sm: 'row' },
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                gap: 2,
                mt: activeStep !== 0 ? 3 : 0
              }}
            >
              {' '}
              {!isLoading && provider !== 'microsoft_oauth' && !iframe
                ? (
                  <Button
                    variant='outlined'
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: 'white',
                      border: `1px solid ${theme.palette.primary.main}`,
                      py: 1.5,
                      px: 9,
                      width: { xs: '100%', sm: 'fit-content' }
                    }}
                    onClick={handleCancelClick}
                  >
                    Cancel
                  </Button>
                )
                : (
                  ''
                )}
              {(activeStep === 1 || activeStep === 2) && activeStepGAcc === 0 && (
                <Button
                  variant='contained'
                  sx={{
                    fontSize: '14px',
                    px: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    border: `1px solid ${theme.palette.primary.main}`,
                    py: 1.5,
                    width: { xs: '100%', sm: 'fit-content' },

                    '&:hover': {
                      boxShadow: 15
                    }
                  }}
                  onClick={() => {
                    if (activeStep === 1) {
                      setActiveStepGAcc(1)
                    } else if (activeStep === 2) {
                      handleConnectMicrosoftAccount()
                    }
                  }}
                >
                  I confirm that IMAP and Auth-SMTP is enabled
                </Button>
              )}
              {activeStep === 1 && activeStepGAcc === 3 && (
                <Button
                  sx={{
                    fontSize: '14px',
                    px: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    border: `1px solid ${theme.palette.primary.main}`,
                    py: 1.5,
                    width: { xs: '100%', sm: 'fit-content' },
                    '&:hover': {
                      boxShadow: 15
                    }
                  }}
                  onClick={handleSignIn}
                  variant='contained'
                >
                  Sign In
                </Button>
              )}
              {activeStep === 1 && activeStepGAcc === 4 && (
                <Button
                  sx={{
                    fontSize: '14px',
                    px: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    border: `1px solid ${theme.palette.primary.main}`,
                    py: 1.5,
                    width: { xs: '100%', sm: 'fit-content' },
                    '&:hover': {
                      boxShadow: 15
                    }
                  }}
                  variant='contained'
                  onClick={() => setActiveStepGAcc(5)}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  )
}

export default Page
