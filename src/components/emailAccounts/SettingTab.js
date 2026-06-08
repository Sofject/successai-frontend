import { useEffect, useState, useRef } from 'react'
import {
  InfoRounded,
  WarningRounded
} from '@mui/icons-material'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  TextField,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  useMediaQuery,
  Chip
} from '@mui/material'
import { useFormik } from 'formik'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import {
  accountUpdated,
  setAccounts,
  usePauseAccountMutation,
  useResumeAccountMutation,
  useUpdateAccountMutation,
  usePauseWarmupMutation,
  useTestSmtpImapMutation,
  useUpdateBulkAccountsMutation
} from 'src/services/account-service.js'
import { useGetDnsVitalsMutation, useCheckCnameMutation, useCheckSslMutation } from 'src/services/dns-service.js'
import { useDispatch } from 'react-redux'
import { PauseIcon } from 'src/assets/general/PauseIcon.js'
import { PlayIcon } from 'src/assets/general/PlayIcon.js'
import { EDSMeterIcon } from 'src/assets/emailAccounts/emailDrawer/EDSettingsTab/EDSMeterIcon.js'
import { EDSStopwatchIcon } from 'src/assets/emailAccounts/emailDrawer/EDSettingsTab/EDSStopwatchIcon.js'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon.js'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon.js'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'

import PrivacyTipIcon from '@mui/icons-material/PrivacyTip'
import CustomSelect from './CustomSelect.js'
import { useGetMeQuery } from 'src/services/user-service'
import { useUpdateIntercomMutation } from 'src/services/intercom-service'
import 'react-quill/dist/quill.snow.css'
import './Quill.css'
import { useAuth } from 'src/auth/auth.js'
import QuillToolbar, { formats, modules } from '../campaigns/QuillToolbar.js'
import ReactQuill from 'react-quill'
import { handleDrop, handlePaste } from '../campaigns/commonFunctions.js'
import { getFormikChangedValues } from 'src/utils/util.js'


const SettingTab = ({ account, bulkUpdate, accountIds, offset, limit, search }) => {
  const dispatch = useDispatch()
  const theme = useTheme()
  const [checkStatus, setCheckStatus] = useState(false)
  const [isBulkUpdating, setIsBulkUpdating] = useState(false)
  const [accountStatus, setAccountStatus] = useState(account.status)
  const [domainNameError, setDomainNameError] = useState(false)
  const [signature, setSignature] = useState('')

  const [highDailyLimitDialogOpen, setHighDailyLimitDialogOpen] = useState(false)
  const [isHighLimitOkay, setIsHighLimitOkay] = useState(false)
  const [notChecked, setNotChecked] = useState(false)

  const [updateAccount, { isLoading: isAccountUpdating }] = useUpdateAccountMutation()
  const [updateBulkAccounts] = useUpdateBulkAccountsMutation()
  const [pauseAccount] = usePauseAccountMutation()
  const [resumeAccount] = useResumeAccountMutation()
  const [testSmtpImap, { isLoading: isSmtpImapTesting }] = useTestSmtpImapMutation()
  const [, { isLoading: loadingDNS }] = useGetDnsVitalsMutation()
  const { canEdit } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    setAccountStatus(account.status)
  }, [account])

  const [checkSsl] = useCheckSslMutation()
  const [checkCname] = useCheckCnameMutation()

  const [displaySSL, setDisplaySSL] = useState(false)
  const [displayCName, setDisplayCName] = useState(false)

  const [, setCheckCustomDomain] = useState(null)

  const checkCustomTracking = async (hostname) => {
    try {
      const data = await checkCname({ hostname }).unwrap()
      if (data?.status) {
        const cnameValue = data.cname.cname[0]
        if (cnameValue != null) {
          const Cname = data?.cname.status
          setDisplayCName(Cname)
        }
        const ssl = await checkSsl({ hostname }).unwrap()
        const sslResult = ssl.ssl
        setDisplaySSL(sslResult)
      }
      setCheckStatus(false)
    } catch (err) {
      toast.error(err.data.error.message)
      setCheckCustomDomain(err.data.error.message)
      setCheckStatus(false)
      setDisplayCName(false)
      setDisplaySSL(false)
    }
  }

  const handlePause = async () => {
    setAccountStatus('paused')
    const { message, account: updatedAccount } = await pauseAccount(account._id).unwrap()
    dispatch(accountUpdated(updatedAccount))
    toast.success(message)
  }

  // }

  const handleResume = async () => {
    if (isLoading) {
      return
    }

    try {
      setIsLoading(true)
      const { messages } = await handleTestAccountClick()
      if (!messages) {
        throw new Error('Account cannot be resumed')
      }
      const allMessagesSuccessful = messages?.every((message) => message.status_code === 200)
      const has422StatusCode = messages?.some(message => message.status_code === 422)

      if (!has422StatusCode && allMessagesSuccessful) {
        setAccountStatus('connected')
        const { message, account: updatedAccount } = await resumeAccount(account._id).unwrap()
        dispatch(accountUpdated(updatedAccount))
        toast.success(message)
      } else if (has422StatusCode) {
        throw new Error('Account cannot be resumed due to SMTP error.')
      }
    } catch (error) {
      toast.error(error?.message || 'Account cannot be resumed.')
    } finally {
      setIsLoading(false)
    }
  }
  const [warmupStatus, setWarmupStatus] = useState(account.warmup.status)
  const [pauseWarmup] = usePauseWarmupMutation()
  const { data: user } = useGetMeQuery()
  const [updateIntercom] = useUpdateIntercomMutation()

  useEffect(() => {
    setWarmupStatus(account.warmup.status)
  }, [account])

  const handlePauseWarmup = async () => {
    const toastId = toast.loading('Loading...', { duration: Infinity })
    const { message, account: updatedAccount } = await pauseWarmup(account._id).unwrap()
    dispatch(accountUpdated(updatedAccount))
    if (!user.isWhiteLabelUser) {
      await updateIntercom({ user: user._id, attribute: 'warmedup_email_accounts' })
    }
    setWarmupStatus('paused')
    toast.success(message, { id: toastId, duration: 2000 })
  }
  const handlepauseAccountAndPauseWarmup = async () => {
    if (!isLoading) {
      setIsLoading(true)
      await handlePause()
      if (warmupStatus === 'enabled') {
        await handlePauseWarmup()
      }
      setIsLoading(false)
    }
  }

  async function handleTestAccountClick () {
    try {
      const timeoutPromise = delay(60000)
      const testOnly = false
      const testPromise = testSmtpImap({ id: account?._id, testOnly }).unwrap()
      const response = await Promise.race([testPromise, timeoutPromise])

      if (!response?.responses) {
        toast.error('Timeout Please try again ')
        setIsLoading(false)
        return { messages: null }
      }
      const messages = Array.isArray(response?.responses) ? response?.responses : [response?.responses]
      return { messages }
    } catch (error) {
      const message = error?.data?.error?.message || 'An error occurred during the test Please try again'
      toast.error(message)
      return { messages: null }
    }
  }

  async function delay (ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  const formik = useFormik({
    initialValues: {
      name: {
        first: account?.name?.first,
        last: account?.name?.last
      },
      campaign: {
        dailyLimit: account?.campaign?.dailyLimit,
        waitTime: account?.campaign?.waitTime
      },
      replyTo: account?.replyTo,
      signature: account?.signature,
      customDomain: {
        isEnable: account?.customDomain?.isEnable,
        name: account?.customDomain?.name
      },
      warmup: {
        basicSetting: {
          increasePerDay: account?.warmup?.basicSetting?.increasePerDay,
          slowWarmupDisabled: account?.warmup?.basicSetting?.slowWarmupDisabled,
          limitPerDay: account?.warmup?.basicSetting?.limitPerDay,
          replyRate: account?.warmup?.basicSetting?.replyRate,
          alertBlock: account?.warmup?.basicSetting?.alertBlock
        },
        advanceSetting: {
          weekdayOnly: account?.warmup?.advanceSetting?.weekdayOnly,
          readEmulation: account?.warmup?.advanceSetting?.readEmulation,
          customTrackingDomain: account?.warmup?.advanceSetting?.customTrackingDomain,
          openRate: account?.warmup?.advanceSetting?.openRate,
          spamProtectionRate: account?.warmup?.advanceSetting?.spamProtectionRate,
          markImportantRate: account?.warmup?.advanceSetting?.markImportantRate
        }
      }
    },
    validationSchema: Yup.object({
      name: Yup.object({
        first: Yup.string(),
        last: Yup.string()
      }),
      campaign: Yup.object({
        dailyLimit: Yup.number().integer('Must be an integer'),
        waitTime: Yup.number().integer('Must be an integer')
      }),

      replyTo: Yup.string().email().label('Reply to'),

      warmup: Yup.object({
        basicSetting: Yup.object({
          increasePerDay: Yup.number().integer().min(1).max(4),
          limitPerDay: Yup.number().integer().min(1).max(50),
          replyRate: Yup.number().integer().min(1).max(100)
        })
      })
    }),
    onSubmit: async (values) => {
      if (
        account?.campaign?.dailyLimit !== values.campaign.dailyLimit &&
        values.campaign.dailyLimit > 300 &&
        !isHighLimitOkay
      ) {
        setHighDailyLimitDialogOpen(true)
        return
      }
      setHighDailyLimitDialogOpen(false)
      setIsHighLimitOkay(false)
      try {
        if (bulkUpdate) {
          setIsBulkUpdating(true)

          if (!values.customDomain.isEnable) delete values.customDomain.name
          if (values.signature === '<p><br></p>') delete values.signature

          const changedValues = getFormikChangedValues(formik.initialValues, values)

          const { accounts } = await updateBulkAccounts({
            ids: accountIds,
            data: { ...changedValues, signature },
            options: { offset, limit },
            search
          }).unwrap()
          dispatch(setAccounts(accounts))
          setIsBulkUpdating(false)
          toast.success('Accounts Updated!')
        } else {
          if (values.customDomain.isEnable && values.customDomain.name === '') {
            setDomainNameError(true)
          } else {
            const cleanedContent = processQuillContent(signature);
            const { message, account: updatedAccount } = await updateAccount({
              id: account._id,
              data: { ...values, signature: cleanedContent }
            }).unwrap()
            dispatch(accountUpdated(updatedAccount))
            toast.success(message)
            setDomainNameError(false)
          }
        }
      } catch (error) {
        setIsBulkUpdating(false)
        toast.error(error.data?.error?.message ?? 'Something went wrong')
      }
    }
  })

  const processQuillContent = (html) => {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const docSignature = parser.parseFromString(account?.signature || '', 'text/html')
    doc.querySelectorAll('img').forEach((img, index) => {
      const hasWidthInDoc = img.getAttribute('width') || img.style.width
      const signatureImg = docSignature.querySelectorAll('img')[index]

      if (!hasWidthInDoc && signatureImg && signatureImg.getAttribute('width')) {
        img.width = `${signatureImg.getAttribute('width')}`
      }

    });

    return doc.body.innerHTML
  }

  const handleHighDailyLimitDialogClose = () => {
    setHighDailyLimitDialogOpen(false)
  }
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))
  const warning = 'Pausing this email account will render all its activities inactive, including sending and receiving emails, as well as warmups.'

  const quillEditorRef = useRef(null)
  const FILE_SIZE_LIMIT = 4.5 * 1024 * 1024

  useEffect(() => {
    const quill = quillEditorRef?.current?.getEditor()
    const editorContainer = quill?.root

    const handleDocumentDrop = (e) => {
      e.preventDefault()
      e.stopPropagation()
    }

    const handlePasteEvent = (e) => {
      if (e.clipboardData?.files?.length) {
        handlePaste(e, quillEditorRef, FILE_SIZE_LIMIT, toast)
        e.preventDefault()
      }
    }

    const handleDropEvent = (e) => {
      if (e.dataTransfer?.files?.length) {
        handleDrop(e, quillEditorRef, FILE_SIZE_LIMIT, toast)
        e.preventDefault()
      }
    }

    editorContainer?.addEventListener('paste', handlePasteEvent)
    editorContainer?.addEventListener('drop', handleDropEvent)
    document.addEventListener('drop', handleDocumentDrop)
    document.addEventListener('dragover', (e) => e.preventDefault())

    return () => {
      editorContainer?.removeEventListener('paste', handlePasteEvent)
      editorContainer?.removeEventListener('drop', handleDropEvent)
      document.removeEventListener('drop', handleDocumentDrop)
    }
  }, [quillEditorRef, FILE_SIZE_LIMIT, toast])

  return (
    <form noValidate onSubmit={formik.handleSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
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
              lineHeight: '26px',
              color: theme?.palette.primary.primaryText
            }}
          >
            Sender name
          </Typography>
          {account.freeUserOtherAccounts === true
            ? (
              <></>
              )
            : canEdit
              ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {!bulkUpdate &&
                    (accountStatus === 'connected'
                      ? (
                        <Tooltip title={warning} placement='top-end' arrow>
                          <IconButton onClick={handlepauseAccountAndPauseWarmup}>
                            {isLoading
                              ? (
                                <CircularProgress size={24} />
                                )
                              : (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}>
                                  <PauseIcon />
                                </Box>
                                )}
                          </IconButton>
                        </Tooltip>
                        )
                      : (
                        <>
                          {(isSmtpImapTesting || loadingDNS) && isLoading && !isMobile
                            ? (
                              <Chip
                                variant='outlined'
                                color='primary'
                                label='Testing Account. Please wait.'
                              />
                              )
                            : (
                                ''
                              )}
                          <IconButton onClick={handleResume} sx={{ ml: 2 }}>
                            {isLoading
                              ? (
                                <CircularProgress size={24} />
                                )
                              : (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}>
                                  <PlayIcon />
                                </Box>
                                )}
                          </IconButton>
                        </>
                        ))}
                  {!bulkUpdate && (
                    <SaveButton
                      onClick={formik.handleSubmit}
                      isSubmitting={bulkUpdate ? isBulkUpdating : isAccountUpdating}
                      canEdit={canEdit}
                    />
                  )}
                </Box>
                )
              : (
                <></>
                )}
        </Box>

        {isMobile && (isSmtpImapTesting || loadingDNS) && isLoading && (
          <Chip
            variant='outlined'
            color='primary'
            label='Testing Account. Please wait.'
          />
        )}

        {isMobile && accountStatus === 'connected' && (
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
                fontSize: '12px',
                fontWeight: 400,
                lineHeight: '16px',
                color: 'orange'
              }}
            >
              Warning! {warning}.
            </Typography>
          </Box>
        )}
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {/* <Box
            sx={{
              display: "flex",
              justifyContent: "flex-start",
              alignItems: "center",
              width: "100%",
              borderBottom: "1px solid #E4E4E5",
              py: 2,
            }}
          >
            <Face sx={{ color: "rgb(33, 111, 237)", mr: 1 }} />
            <Typography sx={{ fontSize: "16px", fontWeight: 600 }}>Email Sender Name</Typography>
          </Box> */}
          <Grid container spacing={2} sx={{ my: 0.5 }}>
            <Grid item xs={6}>
              <InputLabel
                sx={{
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '20px',
                  color: '#8181B0',
                  mb: 1
                }}
              >
                First Name
              </InputLabel>
              <TextField
                fullWidth
                variant='outlined'
                name='name.first'
                placeholder='First name'
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                value={formik.values.name.first}
                error={!!(formik.touched.name?.first && formik.errors.name?.first)}
                helperText={formik.touched.name?.first && formik.errors.name?.first}
                sx={{
                  width: '100%',
                  height: 48,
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
              />
            </Grid>
            <Grid item xs={6}>
              <InputLabel
                sx={{
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '20px',
                  color: '#8181B0',
                  mb: 1
                }}
              >
                Last Name
              </InputLabel>
              <TextField
                fullWidth
                variant='outlined'
                value={formik.values.name.last}
                name='name.last'
                placeholder='Last name'
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                error={!!(formik.touched.name?.last && formik.errors.name?.last)}
                helperText={formik.touched.name?.last && formik.errors.name?.last}
                sx={{
                  width: '100%',
                  height: 48,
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
              />
            </Grid>
            <Grid
              item
              xs={12}
              sx={{
                py: 1,
                height: '180px'
              }}
            >
              <InputLabel
                sx={{
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '20px',
                  color: '#8181B0',
                  mb: 1
                }}
              >
                Signature
              </InputLabel>
              {/* <Editor
                apiKey={config.TINYMCE_EDITOR_API}
                onEditorChange={(value) => {
                  formik.handleChange("signature")(value);
                  setSignature(value);
                }}
                value={formik.values.signature}
                onInit={(evt, editor) => (editorRef.current = editor)}
                init={{
                  height: "90%",
                  selector: "textarea",
                  placeholder: "Account signature",
                  init_instance_callback: function (editor) {
                    const freeTiny = document.querySelector(".tox .tox-notification--in");
                    if (freeTiny) {
                      freeTiny.style.display = "none";
                    }

                    const statusBarTextContainer = document.querySelector(
                      ".tox .tox-statusbar__text-container"
                    );
                    statusBarTextContainer.style.display = "none";
                    const statusBar = document.querySelector(".tox .tox-statusbar");
                    statusBar.style.border = "none";
                  },
                  file_picker_callback: handleFilePicker,

                  menubar: false,
                  plugins: [
                    "mentions advlist autolink lists link image charmap print preview anchor",
                    "searchreplace visualblocks code fullscreen",
                    "insertdatetime media paste code help wordcount",
                    "autolink",
                    "link",
                    "image","emoticons"
                  ],
                  toolbar:
                    "undo redo | formatselect | " +
                    "bold italic backcolor | link | alignleft aligncenter " +
                    "alignright alignjustify | bullist numlist outdent indent | " +
                    " removeformat | emoticons | image",

                  content_style:
                    "body { font-family:Helvetica,Arial,sans-serif; font-size:14px; color: #8181B0;}",
                  emoticons_append: {
                    custom_mind_explode: {
                      keywords: ["brain", "mind", "explode", "blown"],
                      char: "🤯",
                    },
                  },
                }}
              /> */}
              <QuillToolbar />
              <ReactQuill
                ref={quillEditorRef}
                modules={modules}
                formats={formats}
                theme='snow'
                value={formik.values.signature}
                onChange={(value) => {
                  formik.handleChange('signature')(value)
                  setSignature(value)
                }}
                className='ql-toolbar ql-container'
              />

              {/* <QuillEditor className="ql-toolbar ql-container"
                  modules={{ toolbar: toolbarOptions }}
                  theme="snow"
                  value={formik.values.signature}
                    onChange={(value) => {
                      formik.handleChange("signature")(value);
                      setSignature(value);
                    }}
                /> */}
            </Grid>
          </Grid>
        </Box>
        <Box sx={{ borderRadius: '12px', p: 3, mt: 20, border: '1px solid #E4E4E5' }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  width: '100%',
                  borderBottom: '1px solid #E4E4E5',
                  pb: 2
                }}
              >
                <Typography
                  sx={{
                    fontSize: '16px',
                    fontWeight: 700,
                    lineHeight: '20px',
                    color: theme?.palette.primary.primaryText
                  }}
                >
                  Campaign Settings
                </Typography>
              </Box>
            </Grid>
            <Grid
              item
              xs={12}
              sm={6}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexDirection: { xs: 'column', sm: 'row' },
                rowGap: 1
              }}
            >
              <Box>
                {' '}
                <Typography
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '26px',
                    color: theme?.palette.primary.primaryText
                  }}
                >
                  <Box
                    sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}
                  >
                    <EDSMeterIcon />
                  </Box>
                  Account Daily Limit
                </Typography>
                <Typography
                  sx={{
                    mt: 1.5,
                    fontSize: '13px',
                    fontWeight: 400,
                    lineHeight: '20px',
                    color: '#8181B0'
                  }}
                >
                  Total number of emails allowed per day for the campaign
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center'
                }}
              >
                <TextField
                  type='number'
                  variant='outlined'
                  inputProps={{ min: 0 }}
                  sx={{
                    width: 80,
                    height: { xs: '100%', sm: 80 },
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
                    mr: 1.5
                  }}
                  size='small'
                  fullWidth
                  value={formik.values.campaign.dailyLimit}
                  name='campaign.dailyLimit'
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  error={
                    !!(formik.touched.campaign?.dailyLimit && formik.errors.campaign?.dailyLimit)
                  }
                  helperText={
                    formik.touched.campaign?.dailyLimit && formik.errors.campaign?.dailyLimit
                  }
                />
              </Box>
            </Grid>
            <Grid
              item
              xs={12}
              sm={6}
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                rowGap: 1
              }}
            >
              <Box>
                <Typography
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '26px',
                    color: theme?.palette.primary.primaryText
                  }}
                >
                  <Box
                    sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mr: 1 }}
                  >
                    <EDSStopwatchIcon />
                  </Box>
                  The Minimum Wait Time In Minutes
                </Typography>
                <Typography
                  sx={{
                    mt: 1.5,
                    fontSize: '13px',
                    fontWeight: 400,
                    lineHeight: '20px',
                    color: '#8181B0'
                  }}
                >
                  When used alongside other campaigns
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center'
                }}
              >
                <TextField
                  type='number'
                  variant='outlined'
                  sx={{
                    width: 80,
                    height: { xs: '100%', sm: 80 },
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
                  size='small'
                  value={formik.values.campaign.waitTime}
                  name='campaign.waitTime'
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  error={!!(formik.touched.campaign?.waitTime && formik.errors.campaign?.waitTime)}
                  helperText={formik.touched.campaign?.waitTime && formik.errors.campaign?.waitTime}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '20px',
                  color: '#8181B0',
                  mt: 2,
                  mb: 1
                }}
              >
                Reply to
              </Typography>
              <CustomSelect formik={formik} initialValue={account?.replyTo} />
            </Grid>
          </Grid>
        </Box>
        <Box sx={{ borderRadius: '12px', p: 3, mt: 3, border: '1px solid #E4E4E5' }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  width: '100%',
                  borderBottom: '1px solid #E4E4E5',
                  pb: 2
                }}
              >
                {/* <TrackChanges sx={{ color: "rgb(33, 111, 237)", mr: 1 }} /> */}
                <Typography
                  sx={{
                    fontSize: '16px',
                    fontWeight: 700,
                    lineHeight: '20px',
                    color: theme?.palette.primary.primaryText
                  }}
                >
                  Custom Tracking Domain
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-start',
                  flexDirection: 'column',
                  width: '100%'
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      icon={<OffCheckboxCustomIcon />}
                      checkedIcon={<OnCheckboxCustomIcon />}
                      checked={formik.values.customDomain.isEnable}
                      name='customDomain.isEnable'
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                    />
                  }
                  label='Enable Custom Tracking Domain'
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '13px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: theme?.palette.primary.primaryText,
                      ml: 1
                    }
                  }}
                />
                <Box
                  sx={{
                    display: formik.values.customDomain.isEnable ? 'flex' : 'none',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    flexDirection: 'column',
                    mt: 1,
                    transition: 'all 1s ease-out'
                  }}
                >
                  <Typography
                    sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                  >
                    Add a new CNAME record for your tracking domain or subdomain.
                    <span
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginLeft: 1
                      }}
                    >
                      <Tooltip
                        title={
                          '1. Go to your domain\'s DNS settings' +
                          '\n2.Create a new CNAME record' +
                          '\n3. Enter the following details'
                        }
                        placement='right'
                        arrow
                      >
                        <InfoRounded fontSize='small' />
                      </Tooltip>
                    </span>
                  </Typography>
                  <Box
                    sx={{
                      width: '100%',
                      backgroundColor: 'rgba(0,0,0,0.05)',
                      p: 2,
                      borderRadius: 2,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'flex-start',
                      flexDirection: 'column',
                      mt: 2
                    }}
                  >
                    <Typography>
                      <span style={{ fontWeight: 600, marginRight: 8 }}>Record Type: </span>
                      CNAME
                    </Typography>
                    <Typography sx={{ my: 1 }}>
                      <span style={{ fontWeight: 600, marginRight: 8 }}>Host: </span>track
                    </Typography>
                    <Typography>
                      <span style={{ fontWeight: 600, marginRight: 8 }}>Value: </span>
                      track.succcesstc.com
                      <Button
                        variant='contained'
                        color='inherit'
                        size='small'
                        sx={{ ml: 2 }}
                        onClick={() => {
                          navigator.clipboard.writeText('track.succcesstc.com')
                          toast.success('Copied to clipboard')
                        }}
                      >
                        Copy
                      </Button>
                    </Typography>
                  </Box>
                  <InputLabel sx={{ mb: 1, mt: 3 }}>Your tracking domain or subdomain</InputLabel>

                  <TextField
                    fullWidth
                    variant='outlined'
                    placeholder='track.yourdomain.com'
                    value={formik.values.customDomain.name}
                    name='customDomain.name'
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    error={domainNameError}
                    helperText={domainNameError ? 'Domain name is required' : ''}
                  />
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      mt: 2
                    }}
                  >
                    <Button
                      variant='outlined'
                      color='inherit'
                      onClick={() => {
                        formik.values.customDomain.name && setCheckStatus(true)
                        formik.values.customDomain.name &&
                          checkCustomTracking(formik.values.customDomain.name)
                        !formik.values.customDomain.name &&
                          toast.error('Enter a valid custom domain')
                      }}
                      disabled={checkStatus}
                    >
                      <CircularProgress
                        size={16}
                        sx={{ mr: 1, display: !checkStatus && 'none' }}
                        color='inherit'
                      />
                      Check Status
                    </Button>
                    <Button
                      variant='outlined'
                      color='inherit'
                      sx={{ ml: 1, display: !checkStatus && 'none' }}
                      onClick={() => setCheckStatus(false)}
                    >
                      Cancel
                    </Button>
                  </Box>
                  <Button sx={{ fontSize: '16px', mt: 2 }}>Need help?</Button>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {displayCName
                      ? (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleIcon
                            style={{ color: '#2eca8b', fontSize: '18px', marginRight: '2px' }}
                          />
                          <Typography variant='body1'>CNAME Verified</Typography>
                        </Box>
                        )
                      : formik.values.customDomain.name
                        ? (
                            ''
                          )
                        : (
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PrivacyTipIcon
                              style={{ color: '#D22B2B', fontSize: '18px', marginRight: '2px' }}
                            />
                            <Typography variant='body1'>CNAME not Verified</Typography>
                          </Box>
                          )}
                    {/* ADD conditions for user better experiance   */}
                    {displaySSL
                      ? (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            marginLeft: 2,
                            marginRight: '2px'
                          }}
                        >
                          <VerifiedUserIcon style={{ color: '#2eca8b', fontSize: '18px' }} />
                          <Typography variant='body1'>SSL Verified</Typography>
                        </Box>
                        )
                      : formik.values.customDomain.name
                        ? (
                            ''
                          )
                        : (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              marginLeft: 2,
                              marginRight: '2px'
                            }}
                          >
                            <PrivacyTipIcon style={{ color: '#D22B2B', fontSize: '18px' }} />
                            <Typography variant='body1'>SSL not Verified</Typography>
                          </Box>
                          )}
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <SaveButton
          onClick={formik.handleSubmit}
          isSubmitting={bulkUpdate ? isBulkUpdating : isAccountUpdating}
          canEdit={canEdit}
        />
      </Box>

      <Dialog
        open={highDailyLimitDialogOpen}
        onClose={handleHighDailyLimitDialogClose}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle
          sx={{
            fontSize: '20px',
            fontWeight: 700,
            lineHeight: '28px',
            color: theme?.palette.primary.primaryText,
            p: 4
          }}
        >
          Large daily limit
        </DialogTitle>
        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: 2,
            p: 4
          }}
        >
          <Typography>
            You currently have your daily email limit for this account set to more than 300 emails
            per day.
          </Typography>
          <Typography>
            Sending too many emails from the same email account can not only damage your sender
            reputation, but could also get your account banned by your email service provider
          </Typography>
          <Typography sx={{ color: theme.palette.error.main }}>
            Check with your email service provider before setting a large daily limit, or it could
            lead to them suspending your account.
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 1,
              width: '100%'
            }}
          >
            <Checkbox
              checked={isHighLimitOkay}
              onChange={(e, checked) => {
                setIsHighLimitOkay(checked)
              }}
            />
            <Typography>I understand what I'm doing</Typography>
          </Box>
          <Box
            sx={{
              display: notChecked ? 'flex' : 'none',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 1,
              p: 2,
              backgroundColor: theme.palette.grey[200],
              width: '100%'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: theme.palette.error.main
              }}
            >
              <WarningRounded />
            </Box>
            <Typography>Check "I understand" to continue</Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              if (isHighLimitOkay) {
                setNotChecked(false)
                formik.handleSubmit()
              } else {
                setNotChecked(true)
              }
            }}
            sx={{ color: theme.palette.error.main }}
          >
            Continue
          </Button>
          <Button
            onClick={() => {
              setNotChecked(false)
              setIsHighLimitOkay(false)
              setHighDailyLimitDialogOpen(false)
            }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </form>
  )
}

const SaveButton = ({ onClick, isSubmitting, canEdit }) => {
  return (
    <>
      {canEdit && (
        <Button
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '14px',
            fontWeight: 700,
            lineHeight: '18px',
            py: { xs: 1, sm: 2 },
            px: 3
          }}
          variant='contained'
          type='submit'
          onClick={onClick}
        >
          {isSubmitting
            ? (
              <>
                <CircularProgress color='inherit' size={20} thickness={5} sx={{ mr: 1 }} />
                Saving
              </>
              )
            : (
              <>Save</>
              )}
        </Button>
      )}
    </>
  )
}

export default SettingTab
