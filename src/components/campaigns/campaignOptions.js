import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid,
  Tab,
  Tabs,
  TextField,
  Typography,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  FormControl,
  FormHelperText,
  Autocomplete,
  Chip,
  InputAdornment,
  useMediaQuery,
  alpha,
  Select,
  MenuItem,
  IconButton,
  Divider
} from '@mui/material'
import { RocketLaunch, SaveAltOutlined, WarningRounded } from '@mui/icons-material'
import CloseIcon from '@mui/icons-material/Close'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { toast } from 'react-hot-toast'
import CustomCheckbox from '../CustomCheckbox'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { SaveIconBlue } from 'src/assets/general/SaveIcon'
import { useDispatch, useSelector } from 'react-redux'
import React, { useCallback, useEffect, useState } from 'react'
import { FireIcon } from 'src/assets/general/FireIcon'
import ListItemText from '@mui/material/ListItemText'
import {
  useGetAccountsMutation,
  accountsAdded,
  setAccounts
} from 'src/services/account-service.js'
import { useGetAllMultichannelAccountsMutation, setAccounts as setMultichannelAccounts } from 'src/services/multichannel-service'
import {
  useUpdateConfigurationsMutation,
  useCampaignLaunchMutation,
  useGetCampaignQuery,
  useGetSingleCampaignMutation,
  useGetCampaignsQuery
} from 'src/services/campaign-service.js'
import * as Yup from 'yup'
import { useFormik } from 'formik'
import { useNavigate } from 'react-router-dom'
import { useUpdateIntercomMutation } from 'src/services/intercom-service'
import { useGetMeQuery } from 'src/services/user-service'
import { AiOutlineClose } from 'react-icons/ai'
import { FaTags } from 'react-icons/fa'
import { debounce } from 'lodash'
import { STEP_TYPES } from 'src/utils/constant.js'
import { isEmailStepExist } from '@utils/linkedinConnector'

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

const tabData = [
  { label: 'Accounts' },
  { label: 'Reply Stops' },
  { label: 'Tracking' },
  { label: 'Limit' },
  { label: 'Optimized Sending', sx: { minWidth: '165px' } }
]

const CampaignOptions = ({ campaign, canEdit }) => {
  const navigate = useNavigate()
  const theme = useTheme()

  const [valueTabs, setValueTabs] = React.useState(0)
  const [emails, setEmails] = useState([])
  const [linkedins, setLinkedins] = useState([])
  const [options, setOptions] = useState(campaign.options)
  const [getData, setGetData] = useState(false)

  const [getSingleCampaign] = useGetSingleCampaignMutation()
  const fetchData = async () => {
    try {
      const campaignData = await getSingleCampaign(campaign._id)
      const optionsData = campaignData?.data?.options
      setOptions(optionsData)
      setEmails(optionsData?.emailAccounts)
      setLinkedins(optionsData?.linkedinAccounts)
      formik.setValues({
        ...formik.values,
        emailAccounts: optionsData?.emailAccounts || [],
        linkedinAccounts: optionsData?.linkedinAccounts || [],
      })
    } catch (error) {
      toast.error(error?.data?.error?.message || 'Error fetching campaign data')
    }
  }

  useEffect(() => {
    fetchData()
  }, [getData])

  const dispatch = useDispatch()
  const [workspaceId, setWorkspaceId] = useState()
  const workspace = useSelector((state) => state.workspace)
  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])
  const { data: allCampaigns } = useGetCampaignsQuery({
    unibox: true,
    option: true,
    workspaceId
  })

  const checkIfEmailAccountAlreadyInUse = (email) => {
    const isInUse = allCampaigns?.updatedEmail?.some((campaign) => {
      const emailAccounts = campaign.options?.emailAccounts || []
      return emailAccounts.includes(email)
    })
    return isInUse
  }

  const checkIfLinkedinAccountAlreadyInUse = (email) => {
    const isInUse = allCampaigns?.updatedEmail?.some((campaign) => {
      const linkedinAccounts = campaign.options?.linkedinAccounts || []
      return linkedinAccounts.includes(email)
    })
    return isInUse
  }

  const emailAccounts = []
  const linkedinAccountsArr = []
  const accounts = useSelector((state) => state.accounts)
  const linkedinAccounts = useSelector((state) => state.linkedin_accounts)
  accounts?.forEach((element) => {
    emailAccounts.push(element.email)
  })
  linkedinAccounts?.forEach((element) => {
    linkedinAccountsArr.push(element.email)
  })

  const listOption = []
  const linkedinListOption = []
  const tagToEmailsMap = {}
  const addedTags = new Set()

  accounts.forEach((account) => {
    const email = account.email
    const accountTags = account.tags
    listOption.push({ type: 'email', key: email })
    if (accountTags) {
      accountTags.forEach((tag) => {
        if (!addedTags.has(tag.label)) {
          listOption.push({ type: 'tag', key: tag.label })
          addedTags.add(tag.label)
        }
        if (!tagToEmailsMap[tag.label]) {
          tagToEmailsMap[tag.label] = []
        }
        tagToEmailsMap[tag.label].push(email)
      })
    }
  })

  linkedinAccounts.forEach((account) => {
    const email = account.account_obj.email
    linkedinListOption.push({ type: 'linkedin', key: `${email} (LinkedIn)` })
  })

  const sortedListOption = listOption?.sort((a, b) => {
    if (a.type === 'tag' && b.type !== 'tag') return -1
    if (a.type !== 'tag' && b.type === 'tag') return 1
    return 0
  })

  useEffect(() => {
    if (options?.emailAccounts?.length) {
      setEmails(options?.emailAccounts)
    }
    if (options?.linkedinAccounts?.length) {
      setLinkedins(options?.linkedinAccounts)
    }
  }, [options])

  const handleFieldSelectionAndValidation = (event, node) => {
    const newValues = node
    const currentEmail = event?.target?.innerText

    setEmails(newValues)
    const objectFound = accounts.find((obj) => obj?.email === currentEmail)
    if (objectFound?.status === 'reconnect') {
      if (!newValues.includes(currentEmail)) {
        formik.setFieldValue('emailAccounts', newValues)
      } else {
        toast.error('This account is on reconnect, please reconnect it to use it in the campaign')
      }
    } else {
      formik.setFieldValue('emailAccounts', newValues)

      if (objectFound?.status === 'paused' && newValues.includes(currentEmail)) {
        toast.error('This account is inactive, please active it to use it in the campaign')
      }
    }
  }

  function hasLinkedinSubject (campaign) {
    const linkedinTypes = []

    campaign?.sequences?.forEach(sequence => {
      sequence?.variants?.forEach(variant => {
        if (variant?.type) {
          // Check if it's a LinkedIn type
          if (variant.type === STEP_TYPES.LINKEDIN_INVITE ||
            variant.type === STEP_TYPES.LINKEDIN_MESSAGE ||
            variant.type === STEP_TYPES.LINKEDIN_INMAIL) {
            linkedinTypes.push(variant.type)
          } 
        }else{
           const targetSubjects = ['LINKEDIN INVITE', 'LINKEDIN MESSAGE']
            if (targetSubjects.includes(variant?.subject)) {
              linkedinTypes.push(variant.subject)
            }
        }
      })
    })

    // Return unique types
    return [...new Set(linkedinTypes)].length > 0
  }

  function hasOnlyLinkedinSequenceSteps (campaign) {
    return campaign?.sequences?.every(sequence =>
      sequence?.variants?.every(variant =>
        variant?.type === STEP_TYPES.LINKEDIN_INVITE ||
        variant?.type === STEP_TYPES.LINKEDIN_MESSAGE ||
        variant?.type === STEP_TYPES.LINKEDIN_INMAIL ||
        variant?.subject.includes('LINKEDIN')
      )
    )
  }

  const handleLinkedinFieldSelectionAndValidation = (event, node) => {
    const newValues = node
    const currentEmail = event?.target?.innerText

    setLinkedins(newValues)
    const objectFound = linkedinAccounts.find((obj) => obj?.account_obj?.email === currentEmail?.replace(' (LinkedIn)', ''))
    if (objectFound?.account_status !== 'OK') {
      if (!newValues.includes(currentEmail)) {
        formik.setFieldValue('linkedinAccounts', newValues)
      } else {
        toast.error('This account is inactive, please active it to use it in the campaign')
      }
    } else {
      formik.setFieldValue('linkedinAccounts', newValues)
    }
  }

  const [getAccounts, { isLoading: isAccountsLoading }] = useGetAccountsMutation()
  const [getMultichannelAccounts, { isLoading: isMultichannelLoading }] = useGetAllMultichannelAccountsMutation()

  const { refetch: refetchCampaign, data: currentCampagin } = useGetCampaignQuery(campaign._id)
  const isLinkedinSequencePresent = hasLinkedinSubject(currentCampagin)
  const isOnlyLinkedinSequencePresent = hasOnlyLinkedinSequenceSteps(currentCampagin)
  // Search, filter and pagination
  const [isLoadingMoreAccounts, setIsLoadingMoreAccounts] = useState(false)
  const [search] = useState('')
  const [filter] = useState(null)
  const [total, setTotal] = useState(0)
  const [launch, setLaunch] = useState(false)
  const offset = accounts.length
  const limit = 15
  const [updateIntercom] = useUpdateIntercomMutation()
  const { data: user } = useGetMeQuery()

  // max leads limit dialog
  const [highdailyMaxLimitDialogOpen, setHighdailyMaxLimitDialogOpen] = useState(false)
  const [isHighLimitOkay, setIsHighLimitOkay] = useState(false)
  const [notChecked, setNotChecked] = useState(false)

  const highdailyMaxLimitDialogClose = () => {
    setHighdailyMaxLimitDialogOpen(false)
  }

  const debouncedFetch = useCallback(
    debounce(async (search, filter, workspaceId, dispatch, setTotal, getAccounts, getMultichannelAccounts) => {
      const { docs, total } = await getAccounts({
        search,
        filter: filter?.value,
        unibox: true,
        option: true,
        workspaceId
      }).unwrap();

      dispatch(setAccounts(docs));
      setTotal(total);

      const { accounts: linkedinDocs } = await getMultichannelAccounts({
        search,
        filter: 'LINKEDIN',
        limit: 1000
      }).unwrap();

      dispatch(setMultichannelAccounts(linkedinDocs));
    }, 500), // 500ms debounce delay
    []
  );

  useEffect(() => {
    debouncedFetch(search, filter, workspaceId, dispatch, setTotal, getAccounts, getMultichannelAccounts);
    return () => debouncedFetch.cancel(); // Cleanup function
  }, [search, filter, limit, getAccounts, dispatch, workspaceId]);

  useEffect(() => {
    const handler = async () => {
      if (isLoadingMoreAccounts) return
      const { scrollHeight, scrollTop, clientHeight } = document.documentElement

      if (scrollHeight - scrollTop === clientHeight && offset < total) {
        setIsLoadingMoreAccounts(true)
        const { docs, total } = await getAccounts({
          search,
          filter: filter?.value,
          offset,
          limit,
          workspaceId
        }).unwrap()
        dispatch(accountsAdded(docs))
        setTotal(total)
        setIsLoadingMoreAccounts(false)
      }
    }

    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [
    isLoadingMoreAccounts,
    search,
    filter,
    total,
    offset,
    limit,
    getAccounts,
    dispatch,
    workspaceId
  ])

  const [UpdateConfigurations] = useUpdateConfigurationsMutation()
  const [initialValuesFormik] = useState({
    emailAccounts: options?.emailAccounts,
    linkedinAccounts: options?.linkedinAccounts,
    skipLinkedinStep: options?.skipLinkedinStep,
    dailyMaxLimit: options?.dailyMaxLimit,
    dailyConnectionLimit: options?.dailyConnectionLimit,
    dailyMessageLimit: options?.dailyMessageLimit,
    dailyInMailLimit: options?.dailyInMailLimit,
    emailDelay: options?.emailDelay,
    randomDelay: options?.randomDelay,
    prioritizeLeads: options?.prioritizeLeads,
    skipStep: options?.skipStep,
    stopOnReply: options?.stopOnReply,
    stopOnMultichannelReply: options?.stopOnMultichannelReply,
    stopOnAutoReply: options?.stopOnAutoReply,
    trackOpen: options?.trackOpen,
    trackClickedLink: options?.trackClickedLink,
    textOnly: options?.textOnly,
    winningMetric: options?.winningMetric,
    // --- Send LinkedIn Message After Invitation Accepted Limit ---
    messageScheduleTime: options?.messageScheduleTime ?? 3,
    sendMessageImmediately: options?.sendMessageImmediately ?? false
  })

  const formik = useFormik({
    initialValues: initialValuesFormik,
    validationSchema: Yup.object({
      dailyMaxLimit: Yup.string()
        ?.matches(/^[0-9]+$/, 'Please enter numerical digits only')
        .required('Daily Max Limit is required'),
      dailyConnectionLimit: Yup.number()
        .typeError('Please enter numerical digits only')
        .max(20, 'Daily Connection Limit must be less than 21')
        .min(1, 'Value must be at least 1'),
      dailyMessageLimit: Yup.number()
        .typeError('Please enter numerical digits only')
        .required('Daily Message Limit is required')
        .min(1, 'Value must be at least 1')
        .max(1000, 'Daily Message Limit must be less than 1000'),
      dailyInMailLimit: Yup.number()
        .typeError('Please enter numerical digits only')
        .required('Daily InMail Limit is required')
        .min(1, 'Value must be at least 1')
        .max(1000, 'Daily InMail Limit must be less than 1000'),
      emailDelay: Yup.number()
        .typeError('Please enter numerical digits only')
        .min(3, 'Value must be at least 3')
        .max(1000, 'Value must be at most 1000')
        .required('Time gap is required'),
      randomDelay: Yup.number()
        .typeError('Please enter numerical digits only')
        .min(0, 'Value must be at least 0')
        .max(1000, 'Value must be at most 1000')
        .required('Random time is required')
        .test('is-integer', 'Please enter a whole number.', (value) => Number.isInteger(value)),
      messageScheduleTime: Yup.number()
        .when('sendMessageImmediately', {
          is: true,
          then: (schema) =>
            schema
              .typeError('Please enter a valid number')
              .min(3, 'Value must be at least 3')
              .max(1440, 'Value must be at most 1440')
              .required('Time gap is required'),
          otherwise: (schema) => schema.notRequired()
        }),
      sendMessageImmediately: Yup.boolean()
    }),
    onSubmit: async (values) => {
      try {
        if (values?.emailAccounts?.length === 0 && !isOnlyLinkedinSequencePresent) {
          toast.error('At least one email account is required')
          return
        }
        if (values?.linkedinAccounts?.length === 0 && isLinkedinSequencePresent) {
          toast.error('At least one linkedin account is required')
          return
        }

        if (values?.emailAccounts?.length > 0 && isOnlyLinkedinSequencePresent) {
          toast.error('Email accounts are not required for this campaign')
          return
        }

        if (values?.linkedinAccounts?.length === 0 && isLinkedinSequencePresent) {
          toast.error('At least one linkedin account is required')
          return
        }

        if (values?.linkedinAccounts?.length > 0 && !isLinkedinSequencePresent) {
          toast.error('Linkedin accounts are not required for this campaign')
          return
        }

        if (values?.emailAccounts?.length > 0 && isOnlyLinkedinSequencePresent) {
          toast.error('Email accounts are not required for this campaign')
          return
        }

        if (values?.linkedinAccounts?.length === 0 && isLinkedinSequencePresent) {
          toast.error('At least one linkedin account is required')
          return
        }

        if (values?.linkedinAccounts?.length > 0 && !isLinkedinSequencePresent) {
          toast.error('Linkedin accounts are not required for this campaign')
          return
        }

        if (values.messageScheduleTime <= 3 && values.sendMessageImmediately) {
          formik.setFieldValue('messageScheduleTime', 3)
        }

        if (values.dailyMaxLimit === '') {
          formik.setFieldValue('dailyMaxLimit', '20')
        }
        if (values.dailyConnectionLimit === '') {
          formik.setFieldValue('dailyConnectionLimit', '10')
        }
        if (values.dailyInMailLimit === '') {
          formik.setFieldValue('dailyInMailLimit', '10')
        }
        if (values.dailyMessageLimit === '') {
          formik.setFieldValue('dailyMessageLimit', '10')
        }
        if (values.emailDelay === '') {
          formik.setFieldValue('emailDelay', 3)
        }
        if (
          values?.dailyMaxLimit > values?.emailAccounts.length * 50 &&
          !isHighLimitOkay &&
          !isOnlyLinkedinSequencePresent
        ) {
          setHighdailyMaxLimitDialogOpen(true)
          return
        }

        setGetData(true)
        setHighdailyMaxLimitDialogOpen(false)
        setIsHighLimitOkay(false)
        const { message } = await UpdateConfigurations({
          campaignID: campaign._id,
          options: values
        }).unwrap()
        toast.success(message)
        setGetData(false)
        await refetchCampaign()
      } catch (err) {
        toast.error(err.data.error.message)
      }
    }
  })

  const roundedValue = Math.ceil(formik?.values?.dailyMaxLimit / 50)
  const inactiveAccounts = formik?.values?.emailAccounts?.filter((email) => {
    const foundObject = accounts?.find((obj) => obj.email === email)
    return foundObject?.status === 'paused' || foundObject?.status === 'reconnect'
  })

  const inactiveLinkedinAccounts = formik?.values?.linkedinAccounts?.filter((email) => {
    const foundObject = linkedinAccounts?.find((obj) => obj.account_obj.email === email.replace(' (LinkedIn)', ''))
    return foundObject?.account_status !== 'OK'
  })

  const [campaignLaunch, { isLoading: isSendingCampaign }] = useCampaignLaunchMutation()
  const [prioritizeLeads] = useState(false)

  const launchCampaign = async (formik) => {
    try {
      setLaunch(true)
      if (formik.values.emailAccounts.length < 1 && !isOnlyLinkedinSequencePresent) {
        toast.error('Please Add email account and save campaign first')
        return
      }

      if (formik.values.linkedinAccounts.length < 1 && isLinkedinSequencePresent) {
        toast.error('Please Add linkedin account and save campaign first')
        return
      }

      if (formik.values.dailyMaxLimit < 1) {
        toast.error('Daily limit must be greater than 1')
        return
      }
      if (formik.values.dailyConnectionLimit < 1) {
        toast.error('Daily Connection Limit must be greater than 1')
        return
      }
      if (formik.values.dailyMessageLimit < 1) {
        toast.error('Daily Message Limit must be greater than 1')
        return
      }
      if (formik.values.dailyInMailLimit < 1) {
        toast.error('Daily InMail Limit must be greater than 1')
        return
      }
      if (formik.values.messageScheduleTime < 3 && formik.values.sendMessageImmediately) {
        toast.error('Message Schedule Time must be greater than 3')
        return
      }

      const selectedAccountsObject = []

      formik.values.emailAccounts.forEach((emailOrTag) => {
        if (tagToEmailsMap[emailOrTag]) {
          tagToEmailsMap[emailOrTag].forEach((email) => {
            const account = accounts?.find((obj) => obj.email === email)
            if (account) {
              selectedAccountsObject.push(account)
            }
          })
        } else {
          const account = accounts?.find((obj) => obj.email === emailOrTag)
          if (account) {
            selectedAccountsObject.push(account)
          }
        }
      })

      const selectedLinkedinAccountsObject = []
      formik.values.linkedinAccounts.forEach((email) => {
        const account = linkedinAccounts?.find((obj) => obj.account_obj.email === email.replace(' (LinkedIn)', ''))
        if (account) {
          selectedLinkedinAccountsObject.push(account)
        }
      })

      const isAllAccountsPaused = selectedAccountsObject.every((acc) => acc.status === 'paused')
      if (isAllAccountsPaused && !isOnlyLinkedinSequencePresent) {
        toast.error(
          'All selected accounts are inactive, please activate them to use in the campaign'
        )
        return
      }
      const isAllLinkedinAccountsPaused = selectedLinkedinAccountsObject.every((acc) => acc.account_status !== 'OK')
      if (isAllLinkedinAccountsPaused && isLinkedinSequencePresent) {
        toast.error(
          'All selected linkedin accounts are inactive, please activate them to use in the campaign'
        )
        return
      }
      const { message } = await campaignLaunch({ id: campaign._id }).unwrap()
      await refetchCampaign()
      toast.success(message)
      if (!user.isWhiteLabelUser) {
        await updateIntercom({ user: user._id, attribute: 'campaigns_launched', options: formik.values })
      }
      window.Intercom('trackEvent', 'Campaign launched')
      navigate('/campaigns')
    } catch (err) {
      toast.error(err?.data?.error?.message)
    }
  }

  const isAnySelectedAccountPaused = (array) => {
    const selectedAccountPaused = array.map((email) => {
      const foundObject = accounts?.find((obj) => obj.email === email)
      return foundObject?.status === 'paused' || foundObject?.status === 'reconnect'
    })
    return selectedAccountPaused.includes(true)
  }

  const isAnySelectedLinkedinAccountPaused = (array) => {
    const selectedAccountPaused = array.map((email) => {
      const foundObject = linkedinAccounts?.find((obj) => obj.account_obj.email === email.replace(' (LinkedIn)', ''))
      return foundObject?.account_status !== 'OK'
    })
    return selectedAccountPaused.includes(true)
  }

  const isSelectedAccountPausedByEmail = (email) => {
    const foundObject = accounts?.find((obj) => obj.email === email)
    return foundObject?.status === 'paused' || foundObject?.status === 'reconnect'
  }

  const isSelectedLinkedinAccountPausedByEmail = (email) => {
    const foundObject = linkedinAccounts?.find((obj) => obj.account_obj.email === email.replace(' (LinkedIn)', ''))
    return foundObject?.account_status !== 'OK'
  }

  const handleCloseEmail = (email) => {
    const index = emails.indexOf(email)
    if (index !== -1) {
      const newEmails = [...emails]
      newEmails.splice(index, 1)
      formik.setFieldValue('emailAccounts', newEmails)
      setEmails(newEmails)
    }
  }

  const handleCloseLinkedin = (email) => {
    const index = linkedins.indexOf(email)
    if (index !== -1) {
      const newLinkedins = [...linkedins]
      newLinkedins.splice(index, 1)
      formik.setFieldValue('linkedinAccounts', newLinkedins)
      setLinkedins(newLinkedins)
    }
  }

  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))
  const isTab = useMediaQuery((theme) => theme.breakpoints.down('md'))

  const inputStyles = {
    width: '100%',
    backgroundColor: 'white',
    '& div': { pl: 0.3 },
    '& div fieldset': {
      borderRadius: '8px',
      border: '1px solid #E4E4E5'
    },
    '& div input': {
      py: 1.3,
      fontSize: '13px',
      fontWeight: 500,
      lineHeight: '16px',
      '&::placeholder': {
        color: 'rgba(40, 40, 123, 0.5)'
      },
      '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
        '-webkit-appearance': 'none',
        margin: 0
      },
      '&[type=number]': {
        '-moz-appearance': 'textfield'
      }
    }
  }
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          flexDirection: 'column'
        }}
      >
        {' '}
        <form noValidate onSubmit={formik.handleSubmit} style={{ width: '100%' }}>
          {' '}
          <Box
            sx={{
              boxShadow: '0px 12px 15px 0px #4B71970D',
              borderRadius: '12px',
              backgroundColor: 'white',
              width: '100%',
              p: 3
            }}
          >
            <Tabs
              value={valueTabs}
              onChange={(e, value) => setValueTabs(value)}
              aria-label='basic tabs example'
              variant='fullWidth'
              TabIndicatorProps={{
                style: { display: 'none' }
              }}
              sx={{
                backgroundColor: '#F2F4F6',
                width: '100%',
                borderRadius: '8px',

                border: '1px solid #F2F4F7',
                '& .MuiTabs-flexContainer': {
                  overflowX: 'auto',
                  '&::-webkit-scrollbar': {
                    display: 'none'
                  }
                },
                '& .MuiTab-root': {
                  m: '5px',
                  p: 0,
                  minHeight: '38px',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '0em',

                  borderRadius: '5px'
                },
                '& .MuiTab-root.Mui-selected': {
                  backgroundColor: theme.palette.primary.contrastText,
                  borderRadius: '8px',
                  boxShadow: '0px 1px 2px 0px #1018280F'
                }
              }}
            >
              {tabData.map((tab, index) => (
                <Tab key={index} label={tab?.label} sx={tab?.sx} />
              ))}
            </Tabs>
            <Box sx={{ mt: 3 }}>
              {valueTabs === 0
                ? (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 4
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            fontSize: '14px',
                            fontWeight: 700,
                            lineHeight: '20px',
                            letterSpacing: '0em',
                            color: `${theme.palette.primary.primaryText}`
                          }}
                        >
                          Accounts To Use
                        </Typography>{' '}
                        <Typography
                          sx={{
                            fontSize: '13px',
                            fontWeight: 500,
                            lineHeight: '22px',
                            letterSpacing: '0em',
                            color: '#8181B0'
                          }}
                        >
                          Select One Or More Accounts To Send Emails From
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          width: '100%'
                        }}
                      >
                        <FormControl
                          sx={{ width: '100%' }}
                          error={!!(formik.touched.emailAccounts && formik.errors.emailAccounts)}
                        >
                          <Autocomplete
                            multiple
                            disableCloseOnSelect
                            id='email-accounts-autocomplete'
                            options={sortedListOption}
                            getOptionLabel={(option) => option?.key}
                            value={formik?.values?.emailAccounts?.map((val) => {
                              return sortedListOption.find(
                                (option) =>
                                  option?.key?.replace(/\s/g, '').toLowerCase() ===
                                  val?.replace(/\s/g, '').toLowerCase()
                              )
                            }).filter(Boolean)}
                            onChange={(event, value) => {
                              const selectedKeys = value.map((v) => v?.key)
                              handleFieldSelectionAndValidation()
                              const selectedEmailsSet = new Set()
                              const selectedTags = new Set()

                              selectedKeys.forEach((key) => {
                                if (tagToEmailsMap[key]) {
                                  tagToEmailsMap[key].forEach((email) => {
                                    selectedEmailsSet.add(email)
                                    handleFieldSelectionAndValidation()
                                  })
                                  selectedTags.add(key)
                                } else {
                                  selectedEmailsSet.add(key)
                                }
                              })

                              formik?.values?.emailAccounts?.forEach((val) => {
                                const existingOption = sortedListOption.find(
                                  (option) =>
                                    option?.key?.replace(/\s/g, '').toLowerCase() ===
                                    val?.replace(/\s/g, '').toLowerCase()
                                )
                                if (
                                  existingOption &&
                                  tagToEmailsMap[existingOption.key] &&
                                  !selectedTags.has(existingOption.key)
                                ) {
                                  tagToEmailsMap[existingOption?.key].forEach((email) => {
                                    const emailIsStillCovered = [...selectedTags].some((tag) =>
                                      tagToEmailsMap[tag]?.includes(email)
                                    )

                                    if (!emailIsStillCovered) selectedEmailsSet.delete(email)
                                  })
                                  selectedEmailsSet.delete(existingOption.key)
                                }
                              })

                              const emailArray = Array.from(selectedEmailsSet).filter(Boolean)
                              const tagArray = Array.from(selectedTags).filter(Boolean)

                              handleFieldSelectionAndValidation(event, emailArray)
                              formik.setFieldValue('emailAccounts', [
                                ...new Set([...emailArray, ...tagArray])
                              ])
                              handleCloseEmail()
                            }}
                            onBlur={formik.handleBlur('emailAccounts')}
                            loading={isAccountsLoading}
                            loadingText={
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center'
                                }}
                              >
                                <CircularProgress size={20} sx={{ mr: 1 }} />
                                <Typography sx={{ color: `${theme.palette.primary.main}` }}>Loading...</Typography>
                              </Box>
                            }
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                variant='outlined'
                                label='Search and select emails'
                              />
                            )}
                            renderOption={(props, option, { selected }) => {
                              const selectedAccountPaused = isSelectedAccountPausedByEmail(
                                option?.key
                              )
                              const isChecked =
                                selected ||
                                formik?.values?.emailAccounts?.includes(option?.key)
                              return (
                                <Box sx={{ display: 'flex', alignItems: 'center' }} {...props}>
                                  <Checkbox checked={isChecked} icon={<OffCheckboxCustomIcon />} checkedIcon={<OnCheckboxCustomIcon />} />
                                  {option?.type === 'tag' && (
                                    <FaTags style={{ marginRight: '6px' }} fontSize='small' />
                                  )}
                                  <ListItemText primary={option?.key} />
                                  {checkIfEmailAccountAlreadyInUse(option?.key) ? '(Already in Use)' : null}
                                  {selectedAccountPaused ? '(Inactive)' : null}
                                </Box>
                              )
                            }}
                            renderValue={(selected) => {
                              const selectedAccountPaused = isAnySelectedAccountPaused(selected)
                              return (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  <Typography
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column'
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        gap: 1,
                                        marginBottom: 1,
                                        flexWrap: 'wrap'
                                      }}
                                    />
                                    {selectedAccountPaused
                                      ? (
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                          <ErrorOutlineIcon
                                            sx={{ fontSize: '1rem', color: 'red', marginRight: 1 }}
                                          />
                                          <p
                                            style={{ margin: '0', fontSize: '.8rem', fontWeight: 500 }}
                                          >
                                            Account not active
                                          </p>
                                        </Box>
                                      )
                                      : null}
                                  </Typography>
                                </Box>
                              )
                            }}
                            renderTags={() => null}
                            IconComponent={ExpandMoreIcon}
                          />

                          {formik.touched.emailAccounts && formik.errors.emailAccounts && (
                            <FormHelperText
                              sx={{ margin: 0, position: 'absolute', bottom: '-24px' }}
                              error
                            >
                              {formik.errors.emailAccounts}
                            </FormHelperText>
                          )}
                        </FormControl>
                        {/* x inactive accounts */}
                        {inactiveAccounts.length > 0 && (
                          <p style={{ fontSize: '.8rem', color: 'red', marginTop: '.5rem' }}>
                            {inactiveAccounts.length} inactive
                          </p>
                        )}
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 4,
                        mt: 3,
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            fontSize: '14px',
                            fontWeight: 700,
                            lineHeight: '20px',
                            letterSpacing: '0em',
                            color: `${theme.palette.primary.primaryText}`
                          }}
                        >
                          Linkedin Accounts To Use
                        </Typography>{' '}
                        <Typography
                          sx={{
                            fontSize: '13px',
                            fontWeight: 500,
                            lineHeight: '22px',
                            letterSpacing: '0em',
                            color: '#8181B0'
                          }}
                        >
                          Select One Or More Accounts To Send Linkedin Connection Requests or Messages From
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          width: '100%'
                        }}
                      >
                        <FormControl
                          sx={{ width: '100%' }}
                          error={!!(formik.touched.linkedinAccounts && formik.errors.linkedinAccounts)}
                        >
                          <Autocomplete
                            multiple
                            disableCloseOnSelect
                            id='linkedin-accounts-autocomplete'
                            options={linkedinListOption}
                            getOptionLabel={(option) => option?.key}
                            value={formik?.values?.linkedinAccounts?.map((val) => {
                              return linkedinListOption.find(
                                (option) =>
                                  option?.key?.replace(/\s/g, '').toLowerCase() ===
                                  val?.replace(/\s/g, '').toLowerCase() && option?.type === 'linkedin'
                              )
                            })}
                            onChange={(event, value) => {
                              const selectedKeys = value.filter((v) => v?.type === 'linkedin').map((v) => v?.key)
                              handleLinkedinFieldSelectionAndValidation(event, selectedKeys)
                              const selectedEmailsSet = new Set()

                              selectedKeys.forEach((key) => {
                                selectedEmailsSet.add(key)
                              })


                              const emailArray = Array.from(selectedEmailsSet).filter(Boolean)

                              handleLinkedinFieldSelectionAndValidation(event, emailArray)
                              formik.setFieldValue('linkedinAccounts', [
                                ...new Set([...emailArray])
                              ])
                              handleCloseLinkedin()
                            }}
                            onBlur={formik.handleBlur('linkedinAccounts')}
                            loading={isMultichannelLoading}
                            loadingText={
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center'
                                }}
                              >
                                <CircularProgress size={20} sx={{ mr: 1 }} />
                                <Typography sx={{ color: `${theme.palette.primary.main}` }}>Loading...</Typography>
                              </Box>
                            }
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                variant='outlined'
                                label='Search and select accounts'
                              />
                            )}
                            renderOption={(props, option, { selected }) => {
                              const selectedAccountPaused = isSelectedLinkedinAccountPausedByEmail(
                                option?.key
                              )
                              const isChecked =
                                selected ||
                                formik?.values?.linkedinAccounts?.includes(option?.key)
                              return (
                                <Box sx={{ display: 'flex', alignItems: 'center' }} {...props}>
                                  <Checkbox checked={isChecked} icon={<OffCheckboxCustomIcon />} checkedIcon={<OnCheckboxCustomIcon />} />
                                  {option?.type === 'tag' && (
                                    <FaTags style={{ marginRight: '6px' }} fontSize='small' />
                                  )}
                                  <ListItemText primary={option?.key} />
                                  {checkIfLinkedinAccountAlreadyInUse(option?.key) ? '(Already in Use)' : null}
                                  {selectedAccountPaused ? '(Inactive)' : null}
                                </Box>
                              )
                            }}
                            renderValue={(selected) => {
                              const selectedAccountPaused = isAnySelectedLinkedinAccountPaused(selected)
                              return (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  <Typography
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column'
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        gap: 1,
                                        marginBottom: 1,
                                        flexWrap: 'wrap'
                                      }}
                                    />
                                    {selectedAccountPaused
                                      ? (
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                          <ErrorOutlineIcon
                                            sx={{ fontSize: '1rem', color: 'red', marginRight: 1 }}
                                          />
                                          <p
                                            style={{ margin: '0', fontSize: '.8rem', fontWeight: 500 }}
                                          >
                                            Account not active
                                          </p>
                                        </Box>
                                      )
                                      : null}
                                  </Typography>
                                </Box>
                              )
                            }}
                            renderTags={() => null}
                            IconComponent={ExpandMoreIcon}
                          />

                          {formik.touched.linkedinAccounts && formik.errors.linkedinAccounts && (
                            <FormHelperText
                              sx={{ margin: 0, position: 'absolute', bottom: '-24px' }}
                              error
                            >
                              {formik.errors.linkedinAccounts}
                            </FormHelperText>
                          )}
                        </FormControl>
                        {/* x inactive accounts */}
                        {inactiveLinkedinAccounts?.length > 0 && (
                          <p style={{ fontSize: '.8rem', color: 'red', marginTop: '.5rem' }}>
                            {inactiveLinkedinAccounts.length} inactive
                          </p>
                        )}
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        mt: 3,
                        width: '100%',
                        alignItems: 'center'
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            fontSize: '14px',
                            fontWeight: 700,
                            lineHeight: '20px',
                            letterSpacing: '0em',
                            color: `${theme.palette.primary.primaryText}`
                          }}
                        >
                          Skip the Linkedin Step
                        </Typography>{' '}
                        <Typography
                          sx={{
                            fontSize: '13px',
                            fontWeight: 500,
                            lineHeight: '22px',
                            letterSpacing: '0em',
                            color: '#8181B0'
                          }}
                        >
                          and continue on next step if the limits are reached
                        </Typography>
                      </Box>{' '}
                      <CustomCheckbox
                        value={formik.values.skipLinkedinStep}
                        onChange={(_, newValue) => {
                          formik.setFieldValue('skipLinkedinStep', newValue)
                        }}
                        checked={formik.values.skipLinkedinStep}
                      />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 1,
                        pt: 3,
                        justifyContent: 'start',
                        alignItems: 'center'
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 700,
                          lineHeight: '20px',
                          letterSpacing: '0em',
                          color: `${theme.palette.primary.primaryText}`
                        }}
                      >
                        Total Selected Accounts :
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 600,
                          lineHeight: '22px',
                          letterSpacing: '0em',
                          color: '#8181B0'
                        }}
                      >
                        {
                          emails?.filter((email) => email?.includes('@'))?.length +
                          linkedins?.length || 0
                        }
                      </Typography>
                    </Box>

                    <Grid
                      container
                      spacing={2}
                      sx={{ maxHeight: '410px', overflow: 'auto', mt: '8px', ...scrollBarStyle }}
                    >
                      {emails
                        ?.filter((email) => email?.includes('@'))
                        .map((email, index) => {
                          const isInactive = inactiveAccounts.includes(email)
                          return (
                            <Grid item key={index} sx={{ display: 'flex', mb: 1 }}>
                              <Chip
                                label={email}
                                onDelete={() => handleCloseEmail(email)}
                                deleteIcon={
                                  <AiOutlineClose
                                    style={{
                                      cursor: 'pointer',
                                      fontSize: '14px'
                                    }}
                                  />
                                }
                                sx={{
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  lineHeight: '16.38px',
                                  height: '40px',
                                  px: 2,
                                  color: isInactive ? 'red' : theme.palette.primary.main,
                                  backgroundColor: isInactive
                                    ? 'lightgray'
                                    : alpha(theme.palette.primary.main, 0.1),
                                  '& .MuiChip-deleteIcon': {
                                    color: isInactive ? 'red' : theme.palette.primary.main,
                                    backgroundColor: 'transparent',
                                    '&:hover': {
                                      backgroundColor: 'transparent'
                                    }
                                  },
                                  '&:hover': {
                                    backgroundColor: isInactive
                                      ? 'lightgray'
                                      : alpha(theme.palette.primary.main, 0.2)
                                  }
                                }}
                              />
                            </Grid>
                          )
                        })}
                      {linkedins
                        ?.filter((email) => email?.includes('@'))
                        .map((email, index) => {
                          const isInactive = inactiveLinkedinAccounts.includes(email)
                          return (
                            <Grid item key={index} sx={{ display: 'flex', mb: 1 }}>
                              <Chip
                                label={email}
                                onDelete={() => handleCloseLinkedin(email)}
                                deleteIcon={
                                  <AiOutlineClose
                                    style={{
                                      cursor: 'pointer',
                                      fontSize: '14px'
                                    }}
                                  />
                                }
                                sx={{
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  lineHeight: '16.38px',
                                  height: '40px',
                                  px: 2,
                                  color: isInactive ? 'red' : theme.palette.primary.main,
                                  backgroundColor: isInactive
                                    ? 'lightgray'
                                    : alpha(theme.palette.primary.main, 0.1),
                                  '& .MuiChip-deleteIcon': {
                                    color: isInactive ? 'red' : theme.palette.primary.main,
                                    backgroundColor: 'transparent',
                                    '&:hover': {
                                      backgroundColor: 'transparent'
                                    }
                                  },
                                  '&:hover': {
                                    backgroundColor: isInactive
                                      ? 'lightgray'
                                      : alpha(theme.palette.primary.main, 0.2)
                                  }
                                }}
                              />
                            </Grid>
                          )
                        })}

                    </Grid>

                  </>
                )
                : valueTabs === 1
                  ? (
                    <>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          width: '100%'
                        }}
                      >
                        <Box>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '20px',
                              letterSpacing: '0em',
                              color: `${theme.palette.primary.primaryText}`
                            }}
                          >
                            Stop Emails To A Lead After They Reply.
                          </Typography>{' '}
                          <Typography
                            sx={{
                              fontSize: '13px',
                              fontWeight: 500,
                              lineHeight: '22px',
                              letterSpacing: '0em',
                              color: '#8181B0'
                            }}
                          >
                            Don't Email A Lead Once They've Responded.
                          </Typography>
                        </Box>{' '}
                        <CustomCheckbox
                          value={formik.values.stopOnReply}
                          onChange={(_, newValue) => {
                            formik.setFieldValue('stopOnReply', newValue)
                          }}
                          checked={formik.values.stopOnReply}
                        />
                      </Box>

                      <FormGroup sx={{ width: '100%', justifyContent: 'flex-start', mt: 1 }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              value={formik.values.stopOnAutoReply}
                              onChange={(_, newValue) => {
                                formik.setFieldValue('stopOnAutoReply', newValue)
                              }}
                              checked={formik.values.stopOnAutoReply}
                              icon={<OffCheckboxCustomIcon />}
                              checkedIcon={<OnCheckboxCustomIcon />}
                            />
                          }
                          label='Pause on Auto-Reply'
                          sx={{
                            '& span': {
                              fontSize: '13px',
                              fontWeight: 500,
                              lineHeight: '16px',
                              letterSpacing: '0em',
                              color: `${theme.palette.primary.primaryText}`,
                              mb: 2
                            }
                          }}
                        />
                      </FormGroup>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          width: '100%'
                        }}
                      >
                        <Box>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '20px',
                              letterSpacing: '0em',
                              color: `${theme.palette.primary.primaryText}`
                            }}
                          >
                            Stop LinkedIn Messages To A Lead After They Reply.
                          </Typography>{' '}
                          <Typography
                            sx={{
                              fontSize: '13px',
                              fontWeight: 500,
                              lineHeight: '22px',
                              letterSpacing: '0em',
                              color: '#8181B0'
                            }}
                          >
                            Don't LinkedIn Messages A Lead Once They've Responded.
                          </Typography>
                        </Box>{' '}
                        <CustomCheckbox
                          value={formik.values.stopOnMultichannelReply}
                          onChange={(_, newValue) => {
                            formik.setFieldValue('stopOnMultichannelReply', newValue)
                          }}
                          checked={formik.values.stopOnMultichannelReply}
                        />
                      </Box>
                    </>
                  )
                  : valueTabs === 2
                    ? (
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
                              fontSize: '14px',
                              fontWeight: 700,
                              lineHeight: '20px',
                              letterSpacing: '0em',
                              color: `${theme.palette.primary.primaryText}`
                            }}
                          >
                            Tracking
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            justifyContent: 'flex-start',
                            alignItems: { xs: 'flex-start', sm: 'center' },
                            width: '100%',
                            mt: 1
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: { xs: 'space-between', sm: 'center' },
                              alignItems: 'center',
                              width: { xs: '100%', sm: 'fit-content' },
                              mr: { xs: 0, sm: 3 }
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: '13px',
                                fontWeight: 500,
                                lineHeight: '22px',
                                letterSpacing: '0em',
                                color: '#8181B0',
                                mr: 1.5
                              }}
                            >
                              Track Opened Emails
                            </Typography>
                            <CustomCheckbox
                              disabled={formik.values.textOnly}
                              value={formik.values.trackOpen}
                              onChange={(_, newValue) => {
                                formik.setFieldValue('trackOpen', newValue)
                              }}
                              checked={!formik.values.textOnly && formik.values.trackOpen}
                            />
                          </Box>
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: { xs: 'space-between', sm: 'center' },
                              alignItems: 'center',
                              width: { xs: '100%', sm: 'fit-content' }
                            }}
                          >
                            {' '}
                            <Typography
                              sx={{
                                fontSize: '13px',
                                fontWeight: 500,
                                lineHeight: '22px',
                                letterSpacing: '0em',
                                color: '#8181B0',
                                mr: 1.5
                              }}
                            >
                              Track Clicked Links
                            </Typography>
                            <CustomCheckbox
                              value={formik.values.trackClickedLink}
                              onChange={(_, newValue) => {
                                formik.setFieldValue('trackClickedLink', newValue)
                              }}
                              checked={formik.values.trackClickedLink}
                              handle
                            />
                          </Box>
                        </Box>
                      </>
                    )
                    : valueTabs === 3
                      ? (
                        <>
                          {' '}
                          <Box>
                            <Typography
                              sx={{
                                marginTop: 2,
                                fontSize: '18px',
                                fontWeight: 700,
                                lineHeight: '20px',
                                color: `${theme.palette.primary.primaryText}`
                              }}
                            >
                              Email
                            </Typography>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', md: 'row' },
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                                mt: 2,
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, width: '100%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    lineHeight: '20px',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Daily Max Emails Sent Limit
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0',
                                    mt: 0.5
                                  }}
                                >
                                  Maximum daily emails total number for this campaign.
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                  alignItems: 'center',
                                  width: '100%',
                                  flexGrow: 1
                                }}
                              >
                                <TextField
                                  variant='outlined'
                                  name='dailyMaxLimit'
                                  value={formik.values.dailyMaxLimit}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  error={formik.touched.dailyMaxLimit && Boolean(formik.errors.dailyMaxLimit)}
                                  helperText={formik.touched.dailyMaxLimit && formik.errors.dailyMaxLimit}
                                  sx={{
                                    backgroundColor: 'white',
                                    width: { xs: '100%', md: '48%' },
                                    '& div': { pl: 0.3 },
                                    '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                                    '& div input': {
                                      py: 1.3,
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '16px',
                                      letterSpacing: '0em',
                                      '&::placeholder': {
                                        color: 'rgba(40, 40, 123, 0.5)'
                                      }
                                    }
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', md: 'row' },
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                                mt: 2,
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, width: '100%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    lineHeight: '20px',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Time Gap Between Emails
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0',
                                    mt: 0.5
                                  }}
                                >
                                  Time gap between emails for this campaign in minutes.
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: { xs: 'space-between', md: 'flex-end' },
                                  alignItems: 'center',
                                  width: '100%',
                                  gap: '1rem'
                                }}
                              >
                                <Box sx={{ width: '50%' }}>
                                  <Typography
                                    sx={{
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '22px',
                                      color: '#8181B0'
                                    }}
                                  >
                                    Minimum time
                                  </Typography>
                                  <TextField
                                    variant='outlined'
                                    name='emailDelay'
                                    type='number'
                                    value={formik.values.emailDelay}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    error={formik.touched.emailDelay && Boolean(formik.errors.emailDelay)}
                                    helperText={formik.touched.emailDelay && formik.errors.emailDelay}
                                    InputProps={{
                                      inputProps: { min: 3, max: 1000 },
                                      endAdornment: (
                                        <InputAdornment position='end'>
                                          <span style={{ fontSize: '0.75rem' }}>minutes</span>
                                        </InputAdornment>
                                      )
                                    }}
                                    sx={inputStyles}
                                  />
                                </Box>
                                <Box sx={{ width: '50%' }}>
                                  <Typography
                                    sx={{
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '22px',
                                      color: '#8181B0'
                                    }}
                                  >
                                    Random additional time
                                  </Typography>
                                  <TextField
                                    variant='outlined'
                                    name='randomDelay'
                                    type='number'
                                    value={formik.values.randomDelay}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    error={formik.touched.randomDelay && Boolean(formik.errors.randomDelay)}
                                    helperText={formik.touched.randomDelay && formik.errors.randomDelay}
                                    InputProps={{
                                      inputProps: { min: 0, max: 1000 },
                                      endAdornment: (
                                        <InputAdornment position='end'>
                                          <span style={{ fontSize: '0.75rem' }}>minutes</span>
                                        </InputAdornment>
                                      )
                                    }}
                                    sx={inputStyles}
                                  />
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                          <Divider sx={{ my: 3, borderColor: '#E4E4E5' }} />
                          <Box>
                            <Typography
                              sx={{
                                marginTop: 2,
                                fontSize: '18px',
                                fontWeight: 700,
                                lineHeight: '20px',
                                color: `${theme.palette.primary.primaryText}`
                              }}
                            >
                              LinkedIn
                            </Typography>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', md: 'row' },
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                                mt: 2,
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, width: '100%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    lineHeight: '20px',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Make Connection Request Send Limit
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0',
                                    mt: 0.5
                                  }}
                                >
                                  Maximum daily Connection Requests Limit.
                                </Typography>
                              </Box>

                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                  alignItems: 'center',
                                  width: '100%',
                                  flexGrow: 1
                                }}
                              >
                                <TextField
                                  variant='outlined'
                                  name='dailyConnectionLimit'
                                  value={formik.values.dailyConnectionLimit}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  error={formik.touched.dailyConnectionLimit && Boolean(formik.errors.dailyConnectionLimit)}
                                  helperText={formik.touched.dailyConnectionLimit && formik.errors.dailyConnectionLimit}
                                  inputProps={{ min: 3, max: 1440 }}
                                  sx={{
                                    backgroundColor: 'white',
                                    width: { xs: '100%', md: '48%' },
                                    '& div': { pl: 0.3 },
                                    '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                                    '& div input': {
                                      py: 1.3,
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '16px',
                                      letterSpacing: '0em',
                                      '&::placeholder': {
                                        color: 'rgba(40, 40, 123, 0.5)'
                                      }
                                    }
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', md: 'row' },
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                                mt: 2,
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, width: '100%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    lineHeight: '20px',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  LinkedIn message send limit
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0',
                                    mt: 0.5
                                  }}
                                >
                                  Maximum daily LinkedIn Messages Limit.
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                  alignItems: 'center',
                                  width: '100%',
                                  flexGrow: 1
                                }}
                              >
                                <TextField
                                  variant='outlined'
                                  name='dailyMessageLimit'
                                  value={formik.values.dailyMessageLimit}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  error={formik.touched.dailyMessageLimit && Boolean(formik.errors.dailyMessageLimit)}
                                  helperText={formik.touched.dailyMessageLimit && formik.errors.dailyMessageLimit}
                                  sx={{
                                    backgroundColor: 'white',
                                    width: { xs: '100%', md: '48%' },
                                    '& div': { pl: 0.3 },
                                    '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                                    '& div input': {
                                      py: 1.3,
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '16px',
                                      letterSpacing: '0em',
                                      '&::placeholder': {
                                        color: 'rgba(40, 40, 123, 0.5)'
                                      }
                                    }
                                  }}
                                />
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', md: 'row' },
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                                mt: 2,
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, width: '100%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    lineHeight: '20px',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  LinkedIn InMail send limit
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0',
                                    mt: 0.5
                                  }}
                                >
                                  Maximum daily LinkedIn InMail Limit.
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                  alignItems: 'center',
                                  width: '100%',
                                  flexGrow: 1
                                }}
                              >
                                <TextField
                                  variant='outlined'
                                  name='dailyInMailLimit'
                                  value={formik.values.dailyInMailLimit}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  error={formik.touched.dailyInMailLimit && Boolean(formik.errors.dailyInMailLimit)}
                                  helperText={formik.touched.dailyInMailLimit && formik.errors.dailyInMailLimit}
                                  sx={{
                                    backgroundColor: 'white',
                                    width: { xs: '100%', md: '48%' },
                                    '& div': { pl: 0.3 },
                                    '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                                    '& div input': {
                                      py: 1.3,
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '16px',
                                      letterSpacing: '0em',
                                      '&::placeholder': {
                                        color: 'rgba(40, 40, 123, 0.5)'
                                      }
                                    }
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', md: 'row' },
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                                mt: 2,
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, width: '100%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    lineHeight: '20px',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Send Immediately LinkedIn Message After Invitation Accepted
                                </Typography>
                                {/* <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0',
                                    mt: 0.5
                                  }}
                                >
                                  Enable this option to send a single LinkedIn message right after your connection request is accepted. <br />
                                  You can also set a time gap (in minutes) before the message is sent.
                                </Typography> */}
                                {/* <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={formik.values.sendMessageImmediately}
                                      onChange={(_, checked) => formik.setFieldValue('sendMessageImmediately', checked)}
                                      icon={<OffCheckboxCustomIcon />}
                                      checkedIcon={<OnCheckboxCustomIcon />}
                                    />
                                  }
                                                                    label={`Enable this option to send a single LinkedIn message right after your connection request is accepted. <br />
                                  You can also set a time gap (in minutes) before the message is sent.`}

                                /> */}
                                <FormControlLabel
                                  sx={{
                                    alignItems: 'flex-start',
                                    '& .MuiFormControlLabel-label': { mt: 0.2 }
                                  }}
                                  control={
                                    <Checkbox
                                      checked={formik.values.sendMessageImmediately}
                                      onChange={(_, checked) =>
                                        formik.setFieldValue('sendMessageImmediately', checked)}
                                      icon={<OffCheckboxCustomIcon />}
                                      checkedIcon={<OnCheckboxCustomIcon />}
                                    />
                                  }
                                  label={
                                    <Typography
                                      sx={{
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        lineHeight: '22px',
                                        color: '#8181B0',
                                        mt: 0.5
                                      }}
                                    >
                                      Enable this option to send a <strong>immediately</strong>  single LinkedIn message right after your
                                      connection request is accepted.  <br /> You can also set a time gap (in minutes)
                                      before the <strong>immediately</strong>  message is sent.
                                    </Typography>
                                  }
                                  labelPlacement='end'
                                />
                              </Box>
                              <Box sx={{ width: '50%' }}>
                                <Typography
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    color: '#8181B0'
                                  }}
                                >
                                  Time gap after acceptance (minutes)
                                </Typography>
                                <TextField
                                  variant='outlined'
                                  name='messageScheduleTime'
                                  type='number'
                                  value={formik.values.messageScheduleTime}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  disabled={!formik.values.sendMessageImmediately}
                                  error={formik.touched.messageScheduleTime && Boolean(formik.errors.messageScheduleTime)}
                                  helperText={formik.touched.messageScheduleTime && formik.errors.messageScheduleTime}
                                  sx={{
                                    backgroundColor: 'white',
                                    width: { xs: '100%', md: '100%' },
                                    '& div': { pl: 0.3 },
                                    '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
                                    '& div input': {
                                      py: 1.3,
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      lineHeight: '16px',
                                      letterSpacing: '0em',
                                      '&::placeholder': {
                                        color: 'rgba(40, 40, 123, 0.5)'
                                      }
                                    }
                                  }}
                                />
                              </Box>
                            </Box>

                          </Box>
                        </>
                      )
                      : valueTabs === 4
                        ? (
                          <>
                            {' '}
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
                                  fontSize: '14px',
                                  fontWeight: 700,
                                  lineHeight: '20px',
                                  letterSpacing: '0em',
                                  color: `${theme.palette.primary.primaryText}`
                                }}
                              >
                                Optimized Sending
                              </Typography>
                            </Box>
                            <FormGroup sx={{ width: '100%', justifyContent: 'flex-start', mt: 2 }}>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    disabled={formik.values.trackOpen}
                                    value={formik.values.textOnly}
                                    onChange={(_, newValue) => {
                                      formik.setFieldValue('textOnly', newValue)
                                    }}
                                    checked={!formik.values.trackOpen && formik.values.textOnly}
                                    icon={<OffCheckboxCustomIcon />}
                                    checkedIcon={<OnCheckboxCustomIcon />}
                                  />
                                }
                                label='Send as plain text, no HTML.'
                                sx={{
                                  '& span': {
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0'
                                  }
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  lineHeight: '22px',
                                  letterSpacing: '0em',
                                  color: '#8181B0'
                                }}
                              >
                                {formik.values.trackOpen
                                  ? 'Disable "Track Opened Emails" in Tracking to enable "Optimized Sending"'
                                  : 'Enabling "Optimized Sending" will disable "Track Opened Emails" in Tracking'}
                              </Typography>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    value={formik.values.prioritizeLeads}
                                    checked={formik.values.prioritizeLeads}
                                    onChange={(_, newValue) => {
                                      formik.setFieldValue('prioritizeLeads', newValue)
                                    }}
                                    icon={<OffCheckboxCustomIcon />}
                                    checkedIcon={<OnCheckboxCustomIcon />}
                                  />
                                }
                                label='Prioritize the contacted leads'
                                sx={{
                                  '& span': {
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0'
                                  }
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  lineHeight: '22px',
                                  letterSpacing: '0em',
                                  color: '#8181B0'
                                }}
                              >
                                {prioritizeLeads
                                  ? 'You have prioritized the contacted leads.'
                                  : 'Prioritizing the contacted leads can improve response rates.'}
                              </Typography>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    value={formik.values.skipStep}
                                    checked={formik.values.skipStep}
                                    onChange={(_, newValue) => {
                                      if (!isEmailStepExist(campaign?.sequences) && newValue) {
                                        toast.error('No email step found after LinkedIn connection step in the sequence.')
                                        return
                                      }
                                      formik.setFieldValue('skipStep', newValue)
                                    }}
                                    icon={<OffCheckboxCustomIcon />}
                                    checkedIcon={<OnCheckboxCustomIcon />}
                                  />
                                }
                                label='Skip LinkedIn Steps'
                                sx={{
                                  '& span': {
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: '22px',
                                    letterSpacing: '0em',
                                    color: '#8181B0'
                                  }
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  lineHeight: '22px',
                                  letterSpacing: '0em',
                                  color: '#8181B0'
                                }}
                              >
                                Skip LinkedIn message steps if the invitation is not accepted, <br />
                                and automatically continue to the next Email sequence step.
                                {/* Skip LinkedIn Message Steps if Invitation Not Accepted <br />
                                and Continue to Next Sequence Step. */}
                              </Typography>
                              <Box
                                sx={{
                                  display: 'flex',
                                  mt: 2,
                                  width: '100%',
                                  justifyContent: 'space-between',
                                  flexDirection: isMobile ? 'column' : 'row'
                                }}
                              >
                                <Box sx={{ width: isMobile ? '100%' : isTab ? '45%' : '40%' }}>
                                  <Typography
                                    sx={{
                                      fontSize: '14px',
                                      fontWeight: 700,
                                      lineHeight: '20px',
                                      letterSpacing: '0em',
                                      mb: 1,
                                      color: `${theme.palette.primary.primaryText}`
                                    }}
                                  >
                                    Auto optimize A/Z testing
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: '12px',
                                      fontWeight: 500,
                                      lineHeight: '18px',
                                      letterSpacing: '0em',
                                      mb: 2,
                                      color: '#8181B0'
                                    }}
                                  >
                                    When using A/Z testing, the {theme?.companyName} algorithm will automatically select the best performing variant after a certain number of emails have been sent.
                                  </Typography>
                                </Box>
                                <Box sx={{ width: isMobile ? '100%' : isTab ? '45%' : '40%' }}>
                                  <Typography
                                    sx={{
                                      fontSize: '14px',
                                      fontWeight: 500,
                                      lineHeight: '15px',
                                      letterSpacing: '0em',
                                      mb: 1,
                                      color: `${theme.palette.primary.primaryText}`
                                    }}
                                  >
                                    Choose Winning Metric
                                  </Typography>
                                  <Select
                                    value={formik.values.winningMetric || ''}
                                    onChange={(e) => formik.setFieldValue('winningMetric', e.target.value)}
                                    displayEmpty
                                    sx={{
                                      width: '100%',
                                      fontSize: '14px',
                                      color: '#373737',
                                      borderColor: '#D9D9D9',
                                      '& .MuiSelect-select': {
                                        padding: '10px'
                                      }
                                    }}
                                    inputProps={{
                                      'aria-label': 'Choose winning metric'
                                    }}
                                    endAdornment={
                                      formik.values.winningMetric && (
                                        <InputAdornment position='end'>
                                          <IconButton
                                            onClick={() => formik.setFieldValue('winningMetric', '')}
                                            edge='end'
                                            sx={{
                                              mr: 1
                                            }}
                                          >
                                            <CloseIcon />
                                          </IconButton>
                                        </InputAdornment>
                                      )
                                    }
                                  >
                                    <MenuItem value='' disabled>
                                      Select...
                                    </MenuItem>
                                    <MenuItem value='reply'>Reply Rate</MenuItem>
                                    <MenuItem value='click'>Click Rate</MenuItem>
                                    <MenuItem value='open'>Open Rate</MenuItem>
                                  </Select>
                                </Box>
                              </Box>
                            </FormGroup>
                          </>
                        )
                        : null}
            </Box>
          </Box>
          {canEdit && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                mt: 0,
                py: 3
              }}
            >
              <Button
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  '&:hover': {
                    boxShadow: 10
                  },
                  textAlign: 'left',
                  fontSize: { xs: '12px', md: '14px' },
                  fontWeight: 600,
                  letterSpacing: '0em',
                  color: `${theme.palette.primary.main}`,
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  px: 1.5,
                  py: 1.5,
                  border: `1px solid ${theme.palette.primary.main}`,
                  height: '42px'
                }}
                variant='outlined'
                type='submit'
              >
                {formik.isSubmitting && !launch
                  ? (
                    <CircularProgress size={20} color='inherit' />
                  )
                  : (
                    <>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          mr: 1
                        }}
                      >
                        <SaveIconBlue />
                      </Box>
                      Save
                    </>
                  )}
              </Button>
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
                  letterSpacing: '0em',
                  color: 'white',
                  backgroundColor: `${theme.palette.primary.main}`,
                  borderRadius: '8px',
                  px: 1.5,
                  py: 1.5,
                  ml: 3,
                  height: '42px'
                }}
                variant='contained'
                onClick={() => launchCampaign(formik)}
              >
                {isSendingCampaign
                  ? (
                    <CircularProgress size={20} color='inherit' />
                  )
                  : (
                    <>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          mr: 1
                        }}
                      >
                        <FireIcon />
                      </Box>
                      Launch
                    </>
                  )}
              </Button>
            </Box>
          )}
        </form>
      </Box>

      {/* Old design */}
      <Box
        sx={{
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          borderBottom: '1px solid rgba(0,0,0,0.2)',
          pb: 7,
          mt: 20,
          display: 'none'
        }}
      >
        <Grid container spacing={2}>
          <Grid item xs={6}>
            {' '}
            <Box
              sx={{
                boxShadow: '0px 0px 12px -1px rgba(0, 0, 0, 0.25)',
                borderRadius: 1,
                p: 3,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'white',
                mt: 2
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
                {/* <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgb(33, 111, 237)",
                    borderRadius: "20px",
                    p: 1,
                  }}
                >
                  <StopCircleOutlined sx={{ color: "white" }} />
                </Box> */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    flexDirection: 'column'
                  }}
                >
                  {' '}
                  <Typography
                    sx={{
                      fontSize: '14px',
                      fontWeight: 700,
                      lineHeight: '20px',
                      letterSpacing: '0em',
                      color: `${theme.palette.primary.primaryText}`
                    }}
                  >
                    Stop sending emails on reply
                  </Typography>{' '}
                  <Typography
                    sx={{
                      fontSize: '13px',
                      fontWeight: 500,
                      lineHeight: '22px',
                      letterSpacing: '0em',
                      color: '#8181B0'
                    }}
                  >
                    Stop sending emails to a lead if a response has been received
                  </Typography>
                </Box>{' '}
                <CustomCheckbox checked />
              </Box>

              <FormGroup sx={{ width: '100%', justifyContent: 'flex-start', mt: 1 }}>
                <FormControlLabel
                  control={<Checkbox defaultChecked />}
                  label='Stop on auto reply'
                  sx={{ '& span': { fontSize: '13px' } }}
                />
              </FormGroup>
            </Box>
            <Box
              sx={{
                boxShadow: '0px 0px 12px -1px rgba(0, 0, 0, 0.25)',
                borderRadius: 1,
                p: 3,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'white',
                mt: 2
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                {/* <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgb(33, 111, 237)",
                    borderRadius: "20px",
                    p: 1,
                  }}
                >
                  <PublishOutlined sx={{ color: "white" }} />
                </Box> */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    flexDirection: 'column'
                  }}
                >
                  {' '}
                  <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>Limit</Typography>{' '}
                  <Typography
                    sx={{
                      fontSize: '14px',
                      textAlign: 'left',
                      width: '100%',
                      color: 'rgba(0,0,0,0.4)'
                    }}
                  >
                    Max number of emails to send per day for this campaign
                  </Typography>
                </Box>{' '}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center'
                  }}
                >
                  {' '}
                  <TextField
                    defaultValue={20}
                    variant='outlined'
                    size='small'
                    sx={{ width: '100px' }}
                  />
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box
              sx={{
                boxShadow: '0px 0px 12px -1px rgba(0, 0, 0, 0.25)',
                borderRadius: 1,
                p: 3,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'white',
                mt: 2
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                {/* <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgb(33, 111, 237)",
                    borderRadius: "20px",
                    p: 1,
                  }}
                >
                  <ShareLocationOutlined sx={{ color: "white" }} />
                </Box> */}

                <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>Tracking</Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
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
                  {' '}
                  <Typography
                    sx={{
                      my: 1,
                      fontSize: '14px',
                      textAlign: 'left',
                      width: '100%',
                      color: 'rgba(0,0,0,0.4)'
                    }}
                  >
                    Track email opens
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      alignItems: 'center',
                      width: '100%'
                    }}
                  >
                    <CustomCheckbox checked />
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    flexDirection: 'column'
                  }}
                >
                  {' '}
                  <Typography
                    sx={{
                      my: 1,
                      fontSize: '14px',
                      textAlign: 'left',
                      width: '100%',
                      color: 'rgba(0,0,0,0.4)'
                    }}
                  >
                    Track link clicks
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      alignItems: 'center',
                      width: '100%'
                    }}
                  >
                    <CustomCheckbox checked={false} />
                  </Box>
                </Box>
              </Box>
            </Box>
            <Dialog
              open={highdailyMaxLimitDialogOpen}
              onClose={highdailyMaxLimitDialogClose}
              maxWidth='xs'
              fullWidth
            >
              <DialogTitle
                sx={{
                  fontSize: '20px',
                  fontWeight: 700,
                  lineHeight: '28px',
                  color: `${theme.palette.primary.primaryText}`,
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
                <Typography sx={{ color: theme.palette.error.main }}>
                  In campaigns if your daily limit is more than {formik?.values?.dailyMaxLimit} ,
                  you should use atleast {roundedValue} sender accounts, instead of using{' '}
                  {formik?.values?.emailAccounts?.filter((email) => email?.includes('@'))?.length || 0}, sending that many emails from{' '}
                  {formik?.values?.emailAccounts?.filter((email) => email?.includes('@'))?.length || 0} accounts can get your email ID
                  blacklisted.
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
                    setHighdailyMaxLimitDialogOpen(false)
                  }}
                >
                  Cancel
                </Button>
              </DialogActions>
            </Dialog>
            <Box
              sx={{
                boxShadow: '0px 0px 12px -1px rgba(0, 0, 0, 0.25)',
                borderRadius: 1,
                p: 3,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'white',
                mt: 2
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                {/* <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgb(33, 111, 237)",
                    borderRadius: "20px",
                    p: 1,
                  }}
                >
                  <PsychologyOutlined sx={{ color: "white" }} />
                </Box> */}

                <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>
                  Delivery Optimization
                </Typography>
              </Box>
              <FormGroup sx={{ width: '100%', justifyContent: 'flex-start', mt: 2 }}>
                <FormControlLabel
                  control={<Checkbox defaultChecked />}
                  label='Send emails as text-only (no HTML)'
                  sx={{ '& span': { fontSize: '13px', fontWeight: 500 } }}
                />
              </FormGroup>
            </Box>{' '}
          </Grid>
        </Grid>
      </Box>
      <Box
        sx={{
          display: 'none',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          mt: 3
        }}
      >
        <Button
          sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '14px' }}
          variant='outlined'
        >
          <SaveAltOutlined sx={{ mr: 1 }} />
          Save
        </Button>
        <Button
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '14px',
            ml: 2
          }}
          variant='contained'
        >
          <RocketLaunch sx={{ mr: 1 }} />
          Launch
        </Button>
      </Box>
    </>
  )
}

export default CampaignOptions
