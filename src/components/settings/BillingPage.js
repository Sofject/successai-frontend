import React, { useEffect, useState, useCallback } from 'react'
import {
  Box,
  Tabs,
  Tab,
  Card,
  Typography,
  Button,
  Table,
  TableContainer,
  TableBody,
  TableRow,
  TableCell,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  SvgIcon,
  Tooltip,
  IconButton
} from '@mui/material'
import PropTypes from 'prop-types'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { LEADS_SECTION, OUTREACH_SECTION } from './BilingPageData'
import { useTheme } from '@mui/material/styles'
import { GrowthIcon, InfinityIcon, LightningSvg } from './settingsImages/SvgPlanIcons'
import { config, planNames, allowedPrice, yearlyPriceIds } from 'src/config'
import {
  useGetCurrentPlanQuery,
  useUpdateFreePlanMutation,
  useUpdateFreeTrialPlanMutation,

  useUpdatePlanMutation
} from 'src/services/billing-service.js'
import { toast } from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'
import useUserVerification from 'src/hooks/useUserVerification'
import CloseIcon from '@mui/icons-material/Close'
import { Logo } from 'src/components/logo'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined'
import { CheckCircleIcon } from 'src/assets/general/CheckCircleIcon'
import {
  useDeleteWorkSpaceMutation,
  useGetWorkSpacesMutation,
  useUpdateWorkSpaceStatusMutation,
  setWorkspace
} from 'src/services/workSpace-service'
import RemoveWorkSpaceDialog from './RemoveWorkspaceDialog'
import { ArrowDropDown } from '@mui/icons-material'
import PopoverMenu from './PopoverMenu'
import { useUpdateUserNameMutation } from 'src/services/user-service'
import moment from 'moment'

const PLAN_DETAILS = {
  LEADS: {
    MONTHLY: {
      STARTER: { price: '$49', priceId: config.LEAD_MONTHLY_STARTER },
      GROWTH: { price: '$99', priceId: config.LEAD_MONTHLY_GROWTH },
      INFINITY: { price: '$199', priceId: config.LEAD_MONTHLY_INFINITY }
    },
    YEARLY: {
      STARTER: { price: '$49', priceId: config.LEAD_YEARLY_STARTER },
      GROWTH: { price: '$99', priceId: config.LEAD_YEARLY_GROWTH },
      INFINITY: { price: '$199', priceId: config.LEAD_YEARLY_INFINITY }
    },
    FEATURES: {
      STARTER: [
        'Unlimited Contacts(Lookups,Uploads)',
        '2,000 Contact Credits',
        'Zapier Integration'
      ],
      GROWTH: [
        'Unlimited Contacts(Lookups,Uploads)',
        '5,000 Contact Credits',
        'API, Webhook and Advance Filters'
      ],
      INFINITY: [
        'Unlimited Contacts(Lookups,Uploads)',
        '15,000 Contact Credits',
        'API, Webhook and Advance Filters'
      ]
    }
  },
  OUTREACH: {
    MONTHLY: {
      STARTER: { price: '$39', priceId: config.OUTREACH_MONTHLY_STARTER },
      GROWTH: { price: '$99', priceId: config.OUTREACH_MONTHLY_GROWTH },
      INFINITY: { price: '$199', priceId: config.OUTREACH_MONTHLY_INFINITY }
    },
    YEARLY: {
      STARTER: { price: '$39', priceId: config.OUTREACH_YEARLY_STARTER },
      GROWTH: { price: '$99', priceId: config.OUTREACH_YEARLY_GROWTH },
      INFINITY: { price: '$199', priceId: config.OUTREACH_YEARLY_INFINITY }
    },
    FEATURES: {
      STARTER: [
        'Unlimited Email Sending',
        '5 Connected Email Accounts',
        '1,000 AI Writer Credits'
      ],
      GROWTH: [
        'Unlimited Email Sending',
        '20 Connected Email Accounts',
        '3,000 AI Writer Credits'
      ],
      INFINITY: [
        'Unlimited Email Sending',
        '100 Connected Email Accounts',
        '10,000 AI Writer Credits'
      ]
    }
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
      style={{ width: '100%' }}
    >
      {value === index && (
        <Box sx={{}}>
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

export function BilingPage ({ tab, fromCreateWorkspace, mode, workspaceID, setTab, canEdit }) {
  const [value, setValue] = useState(0)
  const theme = useTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [billingMonthly, setBillingMonthly] = useState(false)
  const { data: fetchedCurrentPlan, refetch: refetchCurrentPlan } = useGetCurrentPlanQuery()
  const [currentPlan, setCurrentPlan] = useState(fetchedCurrentPlan)
  const [updatePlan] = useUpdatePlanMutation()
  const [updateFreePlan] = useUpdateFreePlanMutation()
  const { appSumoPlanNames } = useUserVerification()
  const [updateFreeTrialPlan] = useUpdateFreeTrialPlanMutation()
  const [updateWorkSpaceStatus] = useUpdateWorkSpaceStatusMutation()
  const [workspaceId, setWorkspaceId] = useState()
  const [openModal, setOpenModal] = useState(false)
  const [planToUpdate, setPlanToUpdate] = useState(null)
  const workspace = useSelector((state) => state.workspace)
  const [anchorEl1, setAnchorEl1] = useState(null)
  const [timelineButtons, setTimeLineButtons] = useState([])
  const [timeline, setTimeline] = useState(null)
  const [openRemoveWorkspaceDialog, setOpenRemoveWorkspaceDialog] = useState(false)
  const [deleteWorkSpace, { isLoading: isDeletingWorkspace }] = useDeleteWorkSpaceMutation()
  const [getWorkSpaces] = useGetWorkSpacesMutation()
  const [activeWorkspace, setActiveWorkspace] = useState({})
  const [viewMode, setViewMode] = useState('LEADS')
  const [expandedAccordion, setExpandedAccordion] = useState('Lead Finder') // Default open accordion
  
  const getPlanId = useCallback((planType, billingType) => {
    const isLeadsView = viewMode === 'LEADS'
    return billingType === 'MONTHLY'
      ? (isLeadsView ? config[`LEAD_MONTHLY_${planType}`] : config[`OUTREACH_MONTHLY_${planType}`])
      : (isLeadsView ? config[`LEAD_YEARLY_${planType}`] : config[`OUTREACH_YEARLY_${planType}`])
  }, [viewMode])

  const isCurrentSendingWarmupPlan = (priceId) => {
    if (viewMode === 'LEADS') {
      return currentPlan?.subscription?.leads?.planId === priceId
    } else {
      return currentPlan?.subscription?.sendingWarmup?.planId === priceId
    }
  }

  const handleReload = () => {
    navigate(0)
  }

  const handleUpdatePlanClick = async (priceId) => {
    if (!priceId) {
      toast.error('This plan is currently not available')
      return
    }
    if (isCurrentSendingWarmupPlan(priceId)) return
    setPlanToUpdate(priceId)

    // Get the actual price ID from the plan's planId function
    const actualPriceId = (() => {
      if (viewMode === 'LEADS') {
        return billingMonthly
          ? PLAN_DETAILS.LEADS.MONTHLY[getPlanLevel(priceId)].priceId
          : PLAN_DETAILS.LEADS.YEARLY[getPlanLevel(priceId)].priceId
      } else {
        return billingMonthly
          ? PLAN_DETAILS.OUTREACH.MONTHLY[getPlanLevel(priceId)].priceId
          : PLAN_DETAILS.OUTREACH.YEARLY[getPlanLevel(priceId)].priceId
      }
    })()

    navigate('/customize_plan', {
      state: {
        price_id: actualPriceId, // Use the actual price ID
        package: billingMonthly,
        type: viewMode,
        workspace: workspaceId || workspaceID
      }
    })
  }

  const getPlanLevel = (priceId) => {
    const levels = ['STARTER', 'GROWTH', 'INFINITY']
    for (const level of levels) {
      if (PLAN_DETAILS.LEADS.MONTHLY[level].priceId === priceId ||
        PLAN_DETAILS.LEADS.YEARLY[level].priceId === priceId ||
        PLAN_DETAILS.OUTREACH.MONTHLY[level].priceId === priceId ||
        PLAN_DETAILS.OUTREACH.YEARLY[level].priceId === priceId) {
        return level
      }
    }
    return 'STARTER' // default fallback
  }

  const handleUpdateFreePlan = () => {
    updateFreePlan({ workspaceId })
      .then((response) => {
        toast.success(response?.data?.data?.message)
        refetchCurrentPlan()
        navigate('/settingsUpdated')
      })
      .catch((error) => {
      })
  }

  const handleChange = (event, newValue) => {
    setValue(newValue)
    if (newValue === 0) {
      setBillingMonthly(false)
    } else {
      setBillingMonthly(true)
    }
  }
  const url = new URL(window.location.href)
  const params = new URLSearchParams(new URL(url).search)
  const priceIdUrl = params.get('priceID')
  const priceId = priceIdUrl && allowedPrice.includes(priceIdUrl) ? priceIdUrl : null

  useEffect(() => {
    if (fromCreateWorkspace) {
      setCurrentPlan({})
    } else {
      setCurrentPlan(fetchedCurrentPlan)
    }

    setWorkspaceId(workspace?._id)

    if (priceId && yearlyPriceIds.includes(priceId)) {
      setValue(1)
      setBillingMonthly(false)
    }
  }, [fromCreateWorkspace, fetchedCurrentPlan, workspace, priceId, yearlyPriceIds])

  // Add useCallback to the imports at the top
  const isPlanDisabled = useCallback((planIndex, isYearly) => {
    // Get current plan details
    const currentLeadsPlan = currentPlan?.subscription?.leads
    const currentOutreachPlan = currentPlan?.subscription?.sendingWarmup

    // Get current plan type and level
    const currentPlanType = viewMode === 'LEADS' ? currentLeadsPlan?.planType : currentOutreachPlan?.planType
    const currentPlanId = viewMode === 'LEADS' ? currentLeadsPlan?.planId : currentOutreachPlan?.planId

    // If no current plan, all plans should be available
    if (!currentPlanType || !currentPlanId) return false

    // If current plan is yearly, disable all monthly plans
    if (currentPlanType === 'yearly' && !isYearly) {
      return true
    }

    const currentPlanLevel = getPlanLevel(currentPlanId)
    const planLevels = ['STARTER', 'GROWTH', 'INFINITY']
    const currentLevelIndex = planLevels.indexOf(currentPlanLevel)

    // If trying to access a lower tier plan, disable it
    if (planIndex < currentLevelIndex) {
      return true
    }

    return false
  }, [currentPlan, viewMode, getPlanLevel])

  // Then define heroPlans array
  const heroPlans = [
    {
      title: (
        <>
          <Box
            sx={{
              display: 'inline-flex',
              mr: 1,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <SvgIcon
              component={LightningSvg}
              stroke={selectedPlan === 0 ? '#ffffff' : theme.palette.primary.main}
            />
          </Box>
          {viewMode === 'OUTREACH' ? 'Starter Reach' : 'Starter Lead'}
        </>
      ),
      price: PLAN_DETAILS[viewMode][billingMonthly ? 'MONTHLY' : 'YEARLY'].STARTER.price,
      discountPrice: billingMonthly ? null : (viewMode === 'OUTREACH' ? '$29' : '$37'),
      description: billingMonthly ? 'Billed monthly' : 'Billed Yearly',
      planId: (section, billingMonthly) => {
        if (section.title === 'Lead Finder') {
          return billingMonthly ? config.LEAD_MONTHLY_STARTER : config.LEAD_YEARLY_STARTER
        }
        return billingMonthly ? config.OUTREACH_MONTHLY_STARTER : config.OUTREACH_YEARLY_STARTER
      },
      isCurrentPlan: isCurrentSendingWarmupPlan(
        getPlanId('STARTER', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      features: PLAN_DETAILS[viewMode].FEATURES.STARTER,
      handleUpdatePlanClick,
      buttonLabel: isCurrentSendingWarmupPlan(
        getPlanId('STARTER', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
        ? 'Your current plan'
        : isPlanDisabled(0, !billingMonthly)
          ? 'Not applicable'
          : 'Choose plan',
      highlighted: isCurrentSendingWarmupPlan(
        getPlanId('STARTER', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      text: ' Included',
      disable: isPlanDisabled(0, !billingMonthly) || !canEdit,
      planType: config.YEARLY_STARTER_WARMUP_7_DAY_FREE_TRIAL_PRICE_ID,
      planTypeName: 'starter_trial_seven_days',
      freeTrialdisbaled:
        currentPlan?.subscription?.sendingWarmup?.planId ===
        config.YEARLY_STARTER_WARMUP_7_DAY_FREE_TRIAL_PRICE_ID,
      freeTrialButtonLabel:
        currentPlan?.subscription?.sendingWarmup?.planId ===
          config.YEARLY_STARTER_WARMUP_7_DAY_FREE_TRIAL_PRICE_ID
          ? 'Current Plan'
          : '7 days free trial'
    },
    {
      title: (
        <>
          <Box
            sx={{ display: 'inline-flex', mr: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <SvgIcon
              component={GrowthIcon}
              stroke={selectedPlan === 1 ? '#ffffff' : theme.palette.primary.main}
            />
          </Box>
          {viewMode === 'OUTREACH' ? 'Growth Reach' : 'Growth Lead'}
        </>
      ),
      price: PLAN_DETAILS[viewMode][billingMonthly ? 'MONTHLY' : 'YEARLY'].GROWTH.price,
      discountPrice: billingMonthly ? null : '$74',
      description: billingMonthly ? 'Billed monthly' : 'Billed Yearly',
      planId: (section, billingMonthly) => {
        if (section.title === 'Lead Finder') {
          return billingMonthly ? config.LEAD_MONTHLY_GROWTH : config.LEAD_YEARLY_GROWTH
        }
        return billingMonthly ? config.OUTREACH_MONTHLY_GROWTH : config.OUTREACH_YEARLY_GROWTH
      },
      isCurrentPlan: isCurrentSendingWarmupPlan(
        getPlanId('GROWTH', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      features: PLAN_DETAILS[viewMode].FEATURES.GROWTH,
      buttonLabel: isCurrentSendingWarmupPlan(
        getPlanId('GROWTH', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
        ? 'Your current plan'
        : isPlanDisabled(1, !billingMonthly)
          ? 'Not applicable'
          : 'Choose plan',
      highlighted: isCurrentSendingWarmupPlan(
        getPlanId('GROWTH', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      text: ' Everything in',
      sortText: 'Starter',
      disable: isPlanDisabled(1, !billingMonthly) || !canEdit,
      planType: config.YEARLY_GROWTH_WARMUP_7_DAY_FREE_TRIAL_PRICE_ID,
      planTypeName: 'growth_trial_seven_days',
      freeTrialdisbaled:
        currentPlan?.subscription?.sendingWarmup?.planId ===
        config.YEARLY_GROWTH_WARMUP_7_DAY_FREE_TRIAL_PRICE_ID,
      freeTrialButtonLabel:
        currentPlan?.subscription?.sendingWarmup?.planId ===
          config.YEARLY_GROWTH_WARMUP_7_DAY_FREE_TRIAL_PRICE_ID
          ? 'Current Plan'
          : '7 days free trial'
    },
    {
      title: (
        <>
          <Box
            sx={{ display: 'inline-flex', mr: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <SvgIcon
              component={InfinityIcon}
              stroke={selectedPlan === 2 ? '#ffffff' : theme.palette.primary.main}
            />
          </Box>
          {viewMode === 'OUTREACH' ? 'Infinity Reach' : 'Infinity Lead'}
        </>
      ),
      extraIcon: true,
      price: PLAN_DETAILS[viewMode][billingMonthly ? 'MONTHLY' : 'YEARLY'].INFINITY.price,
      discountPrice: billingMonthly ? null : '$149',
      description: billingMonthly ? 'Billed monthly' : 'Billed Yearly',
      features: PLAN_DETAILS[viewMode].FEATURES.INFINITY,
      planId: (section, billingMonthly) => {
        if (section.title === 'Lead Finder') {
          return billingMonthly ? config.LEAD_MONTHLY_INFINITY : config.LEAD_YEARLY_INFINITY
        }
        return billingMonthly ? config.OUTREACH_MONTHLY_INFINITY : config.OUTREACH_YEARLY_INFINITY
      },
      isCurrentPlan: isCurrentSendingWarmupPlan(
        getPlanId('INFINITY', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      buttonLabel: isCurrentSendingWarmupPlan(
        getPlanId('INFINITY', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
        ? 'Your current plan'
        : isPlanDisabled(2, !billingMonthly)
          ? 'Not applicable'
          : 'Choose plan',
      highlighted: isCurrentSendingWarmupPlan(
        getPlanId('INFINITY', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      chip: (
        <Chip
          label='Best Value'
          color='primary'
          size='small'
          sx={{
            position: 'absolute',
            top: -30,
            left: '50%',
            transform: 'translateX(-50%) rotate(-5deg)',
            backgroundColor: `${theme.palette.primary.main}`,
            color: '#FFFFFF',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
            paddingX: 3,
            paddingY: 3,
            borderRadius: '6px',
            zIndex: 1000,
            fontWeight: 700,
            fontSize: '18px',
            border: '2.5px solid #FFFFFF'
          }}
        />
      ),
      text: ' Everything in ',
      sortText: 'Growth',
      disable: isPlanDisabled(2, !billingMonthly) || !canEdit
    }
  ]
  const filteredHeroPlans = heroPlans
  const plans = [
    {
      name: (
        <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
          <Box sx={{ display: 'inline-flex', mr: 1, alignItems: 'center', width: 15, height: 15 }}>
            <SvgIcon component={LightningSvg} stroke={theme.palette.primary.main} />
          </Box>
          <Box>{viewMode === 'OUTREACH' ? 'Starter Reach' : 'Starter Lead'}</Box>
        </Box>
      ),
      price: PLAN_DETAILS[viewMode][billingMonthly ? 'MONTHLY' : 'YEARLY'].STARTER.price,
      discountPrice: billingMonthly ? null : (viewMode === 'OUTREACH' ? '$29' : '$37'),
      features: ['Unlimited', '1,200', '1,200', '✔', '✖', '✔'],
      planId: (section, billingMonthly) => {
        if (section.title === 'Lead Finder') {
          return billingMonthly ? config.LEAD_MONTHLY_STARTER : config.LEAD_YEARLY_STARTER
        }
        return billingMonthly ? config.OUTREACH_MONTHLY_STARTER : config.OUTREACH_YEARLY_STARTER
      },
      isCurrentPlan: isCurrentSendingWarmupPlan(
        getPlanId('STARTER', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      description: billingMonthly ? 'billed monthly' : 'billed Yearly',
      handleUpdatePlanClick,
      buttonLabel: isCurrentSendingWarmupPlan(
        getPlanId('STARTER', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
        ? 'Your current plan'
        : isPlanDisabled(0, !billingMonthly)
          ? 'Not applicable'
          : 'Choose plan',
      highlighted: isCurrentSendingWarmupPlan(
        getPlanId('STARTER', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
    },
    {
      name: (
        <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
          <Box sx={{ display: 'inline-flex', mr: 1, alignItems: 'center', width: 15, height: 15 }}>
            <SvgIcon component={GrowthIcon} stroke={theme.palette.primary.main} />
          </Box>
          <Box>{viewMode === 'OUTREACH' ? 'Growth Reach' : 'Growth Lead'}</Box>
        </Box>
      ),
      price: '$99',
      discountPrice: billingMonthly ? null : '$74',
      features: ['Unlimited', '5,000', '5,000', '✔', '✔', '✔'],
      planId: (section, billingMonthly) => {
        if (section.title === 'Lead Finder') {
          return billingMonthly ? config.LEAD_MONTHLY_GROWTH : config.LEAD_YEARLY_GROWTH
        }
        return billingMonthly ? config.OUTREACH_MONTHLY_GROWTH : config.OUTREACH_YEARLY_GROWTH
      },
      isCurrentPlan: isCurrentSendingWarmupPlan(
        getPlanId('GROWTH', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      description: billingMonthly ? 'billed monthly' : 'billed Yearly',
      handleUpdatePlanClick,
      buttonLabel: isCurrentSendingWarmupPlan(
        getPlanId('GROWTH', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
        ? 'Your current plan'
        : isPlanDisabled(1, !billingMonthly)
          ? 'Not applicable'
          : 'Choose plan',
      highlighted: isCurrentSendingWarmupPlan(
        getPlanId('GROWTH', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
    },
    {
      name: (
        <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
          <Box sx={{ display: 'inline-flex', mr: 1, alignItems: 'center', width: 15, height: 15 }}>
            <SvgIcon component={InfinityIcon} stroke={theme.palette.primary.contrastText} />
          </Box>
          <Box>{viewMode === 'OUTREACH' ? 'Infinity Reach' : 'Infinity Lead'}</Box>
        </Box>
      ),
      price: '$199',
      discountPrice: billingMonthly ? null : '$149',
      features: ['Unlimited', 'Unlimited', 'Unlimited', '✔', '✔', '✔'],
      bestValue: true,
      planId: (section, billingMonthly) => {
        if (section.title === 'Lead Finder') {
          return billingMonthly ? config.LEAD_MONTHLY_INFINITY : config.LEAD_YEARLY_INFINITY
        }
        return billingMonthly ? config.OUTREACH_MONTHLY_INFINITY : config.OUTREACH_YEARLY_INFINITY
      },
      isCurrentPlan: isCurrentSendingWarmupPlan(
        getPlanId('INFINITY', billingMonthly ? 'MONTHLY' : 'YEARLY')
      ),
      description: billingMonthly ? 'billed monthly' : 'billed Yearly',
      buttonLabel: isCurrentSendingWarmupPlan(
        getPlanId('INFINITY', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
        ? 'Your current plan'
        : isPlanDisabled(2, !billingMonthly)
          ? 'Not applicable'
          : 'Choose plan',
      highlighted: isCurrentSendingWarmupPlan(
        getPlanId('INFINITY', billingMonthly ? 'MONTHLY' : 'YEARLY')
      )
    }
  ]

  // 3. Add new handleConfirmPlanUpdate function
  const handleConfirmPlanUpdate = async () => {
    const priceId = planToUpdate
    let planName = null
    const matchedPlanName = planNames[priceId]
    if (matchedPlanName) {
      planName = matchedPlanName.toLowerCase().split(' ')[1]
    }
    const toastId = toast.loading('Updating...', { duration: Infinity })
    try {
      const session = await updatePlan({
        priceId,
        workspaceId: workspaceId || workspaceID,
        planName
      }).unwrap()
      if (session.url) {
        window.location.href = session.url
      } else if (session.errorMsg) {
        toast.error(session.errorMsg, { id: toastId, duration: 5000 })
        if (session.errorMsg.includes('No attached default payment method')) {
          setTab(1)
        }
      } else {
        toast.success('Plan Updated', { id: toastId, duration: 2000 })
        await refetchCurrentPlan()
      }
      setOpenModal(false)
    } catch (error) {
      toast.error('An unexpected error occurr during update', { id: toastId, duration: 5000 })
    }
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    })
  }
  const addDays = (days) => {
    const currentDate = new Date()
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + days)
    return newDate
  }

  const currentDate = new Date()
  const datePlus4 = addDays(4)
  const datePlus7 = addDays(7)

  const [openfreeTrialModal, setOpenfreeTrialModal] = useState(false)
  const [valuePlan, setValuePlan] = useState(null)
  const [trialValuePlan, setTrialValuePlan] = useState(null) // Store the selected plan type

  const handleCloseModal = () => {
    setOpenfreeTrialModal(false)
    setTrialValuePlan(null) // Reset the selected plan type
    setValuePlan(null)
  }
  const [updateUserName] = useUpdateUserNameMutation()
  const user = useSelector((state) => state.user)
  const [open, setOpen] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [companyName, setCompanyName] = useState('')

  const handleClose = () => {
    setOpen(false)
  }

  const handleSubmit = () => {
    const isExceedingLength = (value) => value && value.length > 15

    if ([firstName, lastName, companyName].some(isExceedingLength)) {
      toast.error('First name, last name, and company name cannot exceed 15 characters.')
      return
    }

    const emptyFields = [
      !firstName?.trim() && 'First name',
      !lastName?.trim() && 'Last name',
      !companyName?.trim() && 'Company name'
    ].filter(Boolean)

    if (emptyFields.length > 0) {
      toast.error(`${emptyFields.join(', ')} cannot be empty.`)
      return
    }

    const userId = user?._id
    updateUserName({ firstName, lastName, companyName, userId }).then((response) => {
      toast.success('User updated successfully')
      handleClose()
    })
  }

  const handleUpdateFreeTrialPlan = async () => {
    if (!selectedPlan) return // Safety check

    try {
      const session = await updateFreeTrialPlan({
        workspaceId,
        planType: trialValuePlan,
        value: valuePlan
      })

      if (session?.data?.data?.url) {
        window.location.href = session.data.data.url
        return
      }

      await refetchCurrentPlan()
      navigate('/onboardinghub')
      handleReload()
      handleCloseModal() // Close the modal after success
    } catch (error) {
      handleCloseModal()
    }
  }

  const handleClick1 = (event) => {
    setAnchorEl1(event.currentTarget)
  }

  const handleClose1 = () => {
    setAnchorEl1(null)
  }

  const handleWorkspaceChange = async (newTimeline) => {
    const { data } = await updateWorkSpaceStatus({ workspaceId: newTimeline?._id })
    const updatedWorkspace = data?.updatedWorkspace
    const currentPlan = data?.currentPlan
    refetchCurrentPlan()
    if (currentPlan || updatedWorkspace?.appSumoCode) {
      navigate('/accounts')
    } else {
      navigate('/workSpace/billing', { state: { fromCreateWorkspace: true }, replace: true })
    }
    setTimeline(updatedWorkspace?.data?.workSpace)
    dispatch(setWorkspace(updatedWorkspace?.data?.workSpace))
  }

  const handleRemoveWorkspaceClick = async () => {
    const { workSpace } = await deleteWorkSpace(timeline._id).unwrap()
    setTimeline(workSpace.defaultWorkspace)
    dispatch(setWorkspace(workSpace.defaultWorkspace))
    setOpenRemoveWorkspaceDialog(false)
    navigate('/accounts')
    refetchCurrentPlan()
  }

  const navigateToCreateWorkspace = () => {
    navigate('/new/workSpace/create', { state: { from: location.pathname } })
  }

  useEffect(() => {
    if (fromCreateWorkspace) {
      const timer = setTimeout(async () => {
        const docs = await getWorkSpaces().unwrap()
        setTimeLineButtons(docs?.uniqueWorkspaces)
        setActiveWorkspace(docs?.currentWorkspace)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [getWorkSpaces])

  useEffect(() => {
    if (activeWorkspace?._id) {
      dispatch(setWorkspace(activeWorkspace))
      setTimeline(activeWorkspace)
      window?.localStorage.setItem('workspace', JSON.stringify(activeWorkspace))
    }
  }, [timelineButtons])

  const getUserPlan = (user) => {
    const plan = user?.EarlyBirdPlan?.replace('EarlyBird', '') ?? ''
    return `You Are Currently On ${plan} Plan.`
  }
  const getFilteredSections = (LEADS_SECTION, viewMode) => {
    const leadModeTitles = new Set(['Credits', 'Integrations', 'Lead Finder', 'Support & Knowledge'])

    return LEADS_SECTION.filter(({ title }) => {
      if (viewMode === 'LEADS') {
        return leadModeTitles.has(title)
      }
      return title !== 'OUTREACH'
    })
  }

  // Free Trial Countdown State
  const [freeTrialCountdown, setFreeTrialCountdown] = useState(null)

  const isOnFreeTrial =
    !!currentPlan?.freeTrialExpiresAt &&
    moment(currentPlan?.freeTrialExpiresAt).isAfter(moment())

  useEffect(() => {
    if (!isOnFreeTrial) {
      setFreeTrialCountdown(null)
      return
    }

    const updateCountdown = () => {
      const now = moment()
      const expires = moment(currentPlan.freeTrialExpiresAt)
      const duration = moment.duration(expires.diff(now))

      if (duration.asMilliseconds() <= 0) {
        setFreeTrialCountdown(null)
        return
      }

      setFreeTrialCountdown({
        days: Math.floor(duration.asDays()),
        hours: duration.hours(),
        minutes: duration.minutes(),
        seconds: duration.seconds()
      })
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)
    return () => clearInterval(interval)
  }, [currentPlan?.freeTrialExpiresAt, isOnFreeTrial])

  // Only show if days < 7
  const showFreeTrialBadge =
    !fromCreateWorkspace &&
    isOnFreeTrial &&
    freeTrialCountdown &&
    freeTrialCountdown.days < 7 &&
    freeTrialCountdown.days >= 0 &&
    // Check if both subscriptions are null
    currentPlan?.subscription?.sendingWarmup === null &&
    currentPlan?.subscription?.leads === null

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedAccordion(isExpanded ? panel : false)
  }

  // Add this useEffect after the existing useEffects
  useEffect(() => {
    const sections = viewMode === 'OUTREACH' ? OUTREACH_SECTION : LEADS_SECTION
    const firstSection = getFilteredSections(sections, viewMode)[0]
    if (firstSection) {
      setExpandedAccordion(firstSection.title)
    } else {
      setExpandedAccordion(false) // Fallback if no sections are available
    }
  }, [viewMode])

  const sections = viewMode === 'OUTREACH' ? OUTREACH_SECTION : LEADS_SECTION

  return (
    <>
      {/* Free Trial Countdown Badge - ONLY AT THE TOP */}
      {showFreeTrialBadge && (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'transparent',
            pt: 2
          }}
        >
          <Box
            sx={{
              backgroundColor: '#FFF3CD',
              color: '#856404',
              border: '1px solid #FFEEBA',
              borderRadius: '20px',
              px: 3,
              py: 1,
              fontWeight: 600,
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              boxShadow: 1
            }}
          >
            <span role='img' aria-label='clock'>⏰</span>
            Your free trial ends in&nbsp;
            <span style={{ fontWeight: 700, color: '#d48806' }}>
              {freeTrialCountdown.days}d&nbsp;
              {String(freeTrialCountdown.hours).padStart(2, '0')}h&nbsp;
              {String(freeTrialCountdown.minutes).padStart(2, '0')}m&nbsp;
              {String(freeTrialCountdown.seconds).padStart(2, '0')}s
            </span>
          </Box>
        </Box>
      )}
      {fromCreateWorkspace && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', width: '100%', maxWidth: '800px' }}>
            <Button
              sx={{
                backgroundColor: '#007bff',
                color: 'white',
                textTransform: 'none',
                fontSize: '16px',
                fontWeight: 'bold',
                width: '40%',
                mb: 1,
                mt: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                '&:hover': {
                  backgroundColor: '#007bff'
                }
              }}
              onClick={handleClick1}
            >
              {timeline?.name}
              <ArrowDropDown sx={{ fontSize: '32px', ml: 2 }} />
            </Button>

            <PopoverMenu
              anchorEl={anchorEl1}
              handleClose={handleClose1}
              timelineButtons={timelineButtons}
              setTimeline={handleWorkspaceChange}
              navigateToCreateWorkspace={navigateToCreateWorkspace}
              timeline={timeline}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '800px' }}>
            <Typography sx={{ mb: 1, fontWeight: 'bold', fontSize: '32px' }}>
              Let&apos;s get your new workspace ready
            </Typography>
            <Typography sx={{ color: '#6B7280', fontSize: '20px', mb: 3 }}>
              Upgrade to one of our plans to continue.
            </Typography>
          </Box>
        </Box>
      )}
      <Box sx={{
        width: '100%',
        overflow: 'hidden',
        px: { xs: 1, sm: 2, md: 3, lg: 4 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}
      >
        <Box sx={{ textAlign: 'center', alignItems: 'center', mb: 2 }}>
          <Typography
            variant='h6'
            sx={{
              fontWeight: 'bold',
              fontSize: { xs: '16px', sm: '20px' }
            }}
          >
            {viewMode === 'OUTREACH' ? 'OUTREACH PACKAGES' : 'LEAD FINDER PACKAGES'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', marginBottom: 3, mt: 2 }}>
          <Tabs
            value={viewMode}
            onChange={(e, newValue) => setViewMode(newValue)}
            textColor='black'
            indicatorColor='primary'
            sx={{
              display: 'flex',
              justifyContent: 'center',
              background: '#E1E3EC',
              border: '1ps solid #D7D9E6',
              borderRadius: '8px',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '8px'
              },
              '& .Mui-selected': {
                backgroundColor: '#ffffff',
                color: `${theme.palette.primary.main}`,
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
              },
              '& .MuiTabs-indicator': {
                display: 'none'
              }
            }}
          >
            <Tab
              sx={{ my: '5px', mx: '5px', px: 6, py: '4px', fontSize: '14px', fontWeight: 600 }}
              value='LEADS'
              label='LEAD FINDER'
            />
            <Tab
              sx={{ my: '5px', mx: '5px', px: 6, py: '4px', fontSize: '14px', fontWeight: 600 }}
              value='OUTREACH'
              label='OUTREACH'
            />
          </Tabs>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, mb: 3 }}>
          <Tabs
            value={value}
            onChange={handleChange}
            sx={{
              borderBottom: '1px solid #8882',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '16px',
                minWidth: 100,
                color: '#bbb',
                mx: 2,
                pb: 1,
                '&:hover': {
                  backgroundColor: 'transparent'
                }
              },
              '& .Mui-selected': {
                color: '#2196f3',
                borderBottom: '3px solid #2196f3'
              },
              '& .MuiTabs-indicator': {
                display: 'none'
              }
            }}
          >
            <Tab label='Yearly' />
            <Tab label='Monthly' />
          </Tabs>
        </Box>

        {!fromCreateWorkspace &&
          workspace?.assignedPlan &&
          workspace?.assignedPlan.length > 0 &&
          !workspace?.isAppSumoRefund && (
            <Box
              sx={{
                fontSize: '14px',
                fontWeight: 700,
                lineHeight: '26px',
                color: `${theme.palette.primary.primaryText}`,
                ml: 1.5,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0px 12px 15px 0px #4B71970D',
                borderRadius: '12px',
                backgroundColor: 'white',
                width: '100%',
                p: { xs: 1, sm: 2, md: 3 }
              }}
            >
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '26px',
                  color: '#28287B',
                  ml: 1.5
                }}
              >
                You Are Currently On App Sumo <i> {appSumoPlanNames[workspace?.assignedPlan]} </i>{' '}
                Plan.
              </Typography>
            </Box>
        )}
        {!fromCreateWorkspace &&
          workspace?.isEarlyBirdAccessUser &&
          workspace?.EarlyBirdPlan.length > 0 &&
          !workspace?.isEarlyBirdDealRefund && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0px 12px 15px 0px #4B71970D',
                borderRadius: '12px',
                backgroundColor: 'white',
                width: '100%',
                p: { xs: 1, sm: 2, md: 3 },
                marginBottom: '20px'
              }}
            >
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '26px',
                  color: `${theme.palette.primary.primaryText}`,
                  ml: 1.5
                }}
              >
                {getUserPlan(workspace)}
              </Typography>
            </Box>
        )}

        {/* Pricing Cards */}

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'center',
            alignItems: { xs: 'center', md: 'stretch' },
            gap: { xs: 3, sm: 3, md: 4 },
            width: '100%',
            maxWidth: '1200px',
            mx: 'auto'
          }}
        >
          {filteredHeroPlans?.map((plan, index) => (
            <Box
              key={index}
              sx={{
                flex: { xs: 'none', md: '1' },
                maxWidth: { xs: '400px', md: 'none' },
                width: { xs: '100%', md: 'auto' },
                position: 'relative'
              }}
            >
              {plan.chip && plan.chip}
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  cursor:
                    plan.buttonLabel === 'Not applicable' || plan.buttonLabel === 'Your current plan'
                      ? 'not-allowed'
                      : 'pointer',
                  boxShadow: selectedPlan === index ? '0 4px 15px rgba(0, 112, 243, 0.5)' : '0 2px 10px rgba(0,0,0,0.1)',
                  border: selectedPlan === index ? '2px solid #3F4FF8' : '1px solid #e0e0e0',
                  borderRadius: 2,
                  textAlign: 'center',
                  padding: { xs: 2, sm: 2.5, md: 3 },
                  position: 'relative',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-start',
                  mx: 'auto',
                  opacity: plan.buttonLabel === 'Not applicable' || plan.buttonLabel === 'Your current plan' ? 0.7 : 1,
                  '& > *': {
                    mb: 2
                  }
                }}
                onClick={() => {
                  if (plan.buttonLabel !== 'Not applicable' && plan.buttonLabel !== 'Your current plan') {
                    setSelectedPlan(index)
                  }
                }}
              >
                <Box
                  sx={{
                    background: selectedPlan === index ? `${theme.palette.primary.main}` : '#E7F0FF',
                    py: 4,
                    borderRadius: '6px'
                  }}
                >
                  <Typography
                    variant='h6'
                    sx={{
                      fontWeight: 700,
                      fontSize: { xs: '24px', sm: '18px', md: '20px', lg: '24px', xl: '24px' },

                      color:
                        selectedPlan === index
                          ? `${theme.palette.primary.contrastText}`
                          : plan.highlighted
                            ? '#101010'
                            : '#101010'
                    }}
                  >
                    {plan.title}
                    {plan?.extraIcon && (
                      <>
                        <Box
                          sx={{
                            position: 'absolute',
                            top: { xs: 28, md: '8px', lg: 28 },
                            left: { xs: 45, md: '22px', lg: 49 },
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <SvgIcon
                            component={InfinityIcon}
                            stroke={selectedPlan === 2 ? '#ffffff' : theme.palette.primary.main}
                            width='36'
                            height='40'
                          />
                        </Box>
                        <Box
                          sx={{
                            position: 'absolute',
                            top: { xs: 141, sm: 182, md: 125, lg: 145, xl: 157 },
                            right: { xs: 60, sm: 60, md: 23, lg: 29, xl: 65 },
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <SvgIcon
                            component={InfinityIcon}
                            stroke={selectedPlan === 2 ? '#ffffff' : theme.palette.primary.main}
                            width='22'
                            height='22'
                          />
                        </Box>
                      </>
                    )}
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'baseline'
                    }}
                  >
                    {plan.discountPrice && (
                      <Typography
                        sx={{
                          fontSize: { xs: '24px', sm: '18px', md: '20px', lg: '24px', xl: '24px' },
                          fontWeight: 400,
                          color: selectedPlan === index ? '#FFFFFF' : '#8181B0',
                          textDecoration: 'line-through',
                          marginRight: 1
                        }}
                      >
                        {plan.price}
                      </Typography>
                    )}
                    <Typography
                      sx={{
                        fontSize: { xs: '36px', sm: '20px', md: '27px', lg: '36px', xl: '36px' },
                        fontWeight: 700,
                        color:
                          selectedPlan === index ? `${theme.palette.primary.contrastText}` : `${theme.palette.primary.main}`,
                        marginRight: 1
                      }}
                    >
                      {plan.discountPrice || plan.price}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '14px',
                        fontWeight: 600,
                        color: selectedPlan === index ? `${theme.palette.primary.contrastText}` : '#8181B0'
                      }}
                    >
                      /month
                    </Typography>
                  </Box>
                </Box>
                <Box
                  sx={{
                    mt: 2 // Add a small margin top instead
                  }}
                >
                  <Typography
                    sx={{
                      textAlign: 'start',
                      paddingX: { XS: 2, sm: 0, md: 0, lg: 2, xl: 2 },
                      fontWeight: 600,
                      fontSize: '14px'
                    }}
                  >
                    {plan.text} &nbsp;
                    {plan.sortText && (
                      <span
                        style={{
                          color: `${theme.palette.primary.main}`,
                          backgroundColor: '#E7F0FF',
                          padding: '6px',
                          borderRadius: '4px',
                          fontWeight: 600,
                          fontSize: '14px',
                          marginLeft: '8px'
                        }}
                      >
                        {plan.sortText} &nbsp;
                      </span>
                    )}
                  </Typography>

                  {plan.features.map((feature, idx) => (
                    <Typography
                      key={idx}
                      sx={{
                        fontSize: { xs: 12, sm: 13, md: 13, lg: 15 },
                        color: 'black',
                        display: 'flex',
                        alignItems: 'center',
                        textAlign: 'start',

                        marginY: 0.5,
                        paddingX: { XS: 2, sm: 0, md: 0, lg: 2, xl: 2 }
                      }}
                    >
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          backgroundColor: '#4caf50',
                          color: `${theme.palette.primary.contrastText}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 14,
                          marginRight: 1,
                          flexShrink: 0
                        }}
                      >
                        ✔
                      </Box>

                      {feature}
                    </Typography>
                  ))}
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: '100%',
                    mt: 'auto' // Add this to push the button to the bottom
                  }}
                >
                  <Button
                    fullWidth
                    disabled={plan.buttonLabel === 'Not applicable' || plan.buttonLabel === 'Your current plan'}
                    variant={!plan.highlighted ? 'contained' : 'outlined'}
                    sx={{
                      marginTop: plan.buttonLabel === 'Your current plan' ? 2 : 2,
                      backgroundColor:
                        plan.buttonLabel === 'Not applicable'
                          ? '#F2F4F6' // Grey background for not applicable
                          : !plan.highlighted
                              ? `${theme.palette.primary.main}`
                              : '#F2F4F6',
                      border:
                        plan.buttonLabel === 'Not applicable'
                          ? '1px solid #D7D9E6' // Grey border for not applicable
                          : !plan.highlighted
                              ? `1px solid ${theme.palette.primary.main}`
                              : '1px solid #D7D9E6',
                      color:
                        plan.buttonLabel === 'Not applicable'
                          ? '#92979C' // Grey text for not applicable
                          : !plan.highlighted
                              ? `${theme.palette.primary.contrastText}`
                              : '#92979C',
                      fontWeight: 'bold',
                      py: 1.5,
                      cursor:
                        plan.buttonLabel === 'Not applicable' || plan.buttonLabel === 'Your current plan'
                          ? 'not-allowed'
                          : 'pointer',
                      '&:hover': {
                        backgroundColor:
                          plan.buttonLabel === 'Not applicable'
                            ? '#F2F4F6' // Keep grey on hover for not applicable
                            : !plan.highlighted
                                ? `${theme.palette.primary.main}`
                                : '#F2F4F6'
                      }
                    }}
                    onClick={() => {
                      if (plan.buttonLabel !== 'Not applicable' && plan.buttonLabel !== 'Your current plan') {
                        const actualPriceId = plan.planId(LEADS_SECTION[index], billingMonthly)
                        if (plan.price === '$0') {
                          handleUpdateFreePlan()
                        } else if (actualPriceId) {
                          handleUpdatePlanClick(actualPriceId)
                        }
                      }
                    }}
                  >
                    {plan.buttonLabel}
                  </Button>
                </Box>
              </Card>
            </Box>
          ))}
        </Box>
        <Dialog open={openModal} onClose={() => setOpenModal(false)}>
          <DialogTitle>Confirm Plan Change</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to change your plan? This will update your billing immediately.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenModal(false)} color='primary'>
              Cancel
            </Button>
            <Button onClick={handleConfirmPlanUpdate} color='primary' variant='contained'>
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
        {/* free trial dialog  */}
        <Dialog open={openfreeTrialModal} onClose={handleCloseModal}>
          <DialogContent
            sx={{
              maxWidth: '525px'
            }}
          >
            <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
              <Button variant='ghost' size='icon' onClick={handleCloseModal}>
                <CloseIcon sx={{ width: 16, height: 16 }} />
              </Button>
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center'
              }}
            >
              <Logo sx={{ color: '#103776' }} logoTextColor='#103776' />

              <Box
                sx={{
                  width: '32px',
                  height: '32px',
                  backgroundColor: 'blue.600',
                  borderRadius: '50%'
                }}
              />
            </Box>
            <DialogTitle
              sx={{
                textAlign: 'center',
                fontSize: '1.25rem',
                fontWeight: 600
              }}
            >
              Confirm your 7-day free trial
            </DialogTitle>

            <Box
              sx={{
                position: 'relative',
                mt: 6
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  borderRadius: '10px',
                  left: 0,
                  right: 0,
                  height: '45px',
                  background: 'linear-gradient(to right, #d4efdf, #fcf3cf, #f5b7b1)'
                }}
              />
              <Box
                sx={{
                  top: '10px',
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}
              >
                {[
                  {
                    icon: <LockOutlinedIcon sx={{ fontSize: '24px', color: '#1ab54d' }} />,
                    label: 'Trial Start',
                    date: formatDate(currentDate)
                  },
                  {
                    icon: (
                      <NotificationsNoneOutlinedIcon sx={{ fontSize: '24px', color: '#b0790e' }} />
                    ),
                    label: 'Reminder',
                    date: formatDate(datePlus4)
                  },
                  {
                    icon: <CalendarMonthOutlinedIcon sx={{ fontSize: '24px', color: '#fe5d59' }} />,
                    label: 'Trial End',
                    date: formatDate(datePlus7)
                  }
                ].map((item, index) => (
                  <Box key={index} sx={{ textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>{item.icon}</Box>
                    <Box sx={{ fontSize: '0.875rem', fontWeight: 700 }}>{item.label}</Box>
                    <Box
                      sx={{
                        fontSize: '0.645rem',
                        color: 'text.secondary'
                      }}
                    >
                      {item.date}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={{ spaceY: 6 }}>
              <Box
                sx={{
                  textAlign: 'center',
                  fontSize: '0.875rem',
                  color: 'text.secondary',
                  top: '10px'
                }}
              >
                Pay nothing today and get free access to Infinity plan features for the next seven
                days.
              </Box>

              <Box sx={{ spaceY: 2, marginTop: '20px', marginBottom: '20px' }}>
                {['No credit card required', 'Cancel anytime'].map((text, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '20px',
                        width: '20px',
                        borderRadius: '50%',
                        backgroundColor: 'green.100'
                      }}
                    >
                      <Box
                        sx={{
                          height: '8px',
                          width: '8px',
                          borderRadius: '50%',
                          backgroundColor: 'green.600'
                        }}
                      />
                    </Box>
                    <CheckCircleIcon color='#03aa3a' sx={{ fontSize: '24px' }} />
                    <Box sx={{ fontSize: '0.855rem', fontWeight: 700 }}>{text}</Box>
                  </Box>
                ))}
              </Box>

              <Button
                sx={{
                  width: '100%',
                  backgroundColor: '#3f50f8',
                  '&:hover': {
                    backgroundColor: '#3f50f8'
                  },
                  color: '#FFFFFF'
                }}
                onClick={handleUpdateFreeTrialPlan}
              >
                Confirm 7-Day Free Trial
              </Button>
            </Box>
          </DialogContent>
        </Dialog>
        {/* Plan Comparison Table */}
        {!fromCreateWorkspace && mode !== 'trial' && (
          <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            gap: 2,
            mt: 3,
            mb: 2
          }}
          >
            <Divider
              sx={{
                borderColor: '#D7D9E6',
                flex: 1,
                '&::before, &::after': { borderColor: '#D7D9E6' }
              }}
            />
            <Button
              sx={{
                paddingY: 2,
                paddingX: 4,
                border: '1px solid #E4E4E5',
                borderRadius: '12px',
                background: '#FFFFFF',
                color: '#101010',
                textTransform: 'none',
                display: 'flex',
                justifyContent: 'center',
                margin: 'auto'
              }}
            >
              View Plan Comparison
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              />
            </Button>
            <Divider
              sx={{
                borderColor: '#D7D9E6',
                flex: 1,
                '&::before, &::after': { borderColor: '#D7D9E6' }
              }}
            />
          </Box>
        )}
        {!fromCreateWorkspace &&
          mode !== 'trial' &&
          sections.map((section, index) => (
            <Accordion
              key={section.title}
              sx={{
                marginBottom: 2,
                width: '100%'
              }}
              expanded={expandedAccordion === section.title}
              onChange={handleAccordionChange(section.title)}
            >
              {/* Accordion Summary */}
              <AccordionSummary
                expandIcon={
                  <Box
                    sx={{
                      border: '1px solid #ddd',
                      borderRadius: '20%',
                      padding: '2px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <ExpandMoreIcon />
                  </Box>
                }
                sx={{
                  display: 'flex',
                  flexDirection: 'row-reverse',
                  alignItems: 'center'
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: '20px', marginLeft: 2 }}>
                  {section.title}
                </Typography>
              </AccordionSummary>

              {/* Accordion Details */}
              <AccordionDetails>
                <Box
                  sx={{
                    overflowX: 'auto',
                    '&::-webkit-scrollbar': {
                      height: '4px'
                    },
                    '&::-webkit-scrollbar-track': {
                      background: '#f1f1f1'
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: '#888',
                      borderRadius: '4px'
                    }
                  }}
                >
                  <Box sx={{ minWidth: '900px' }}>
                    <Chip
                      label='Best Value'
                      color='primary'
                      size='small'
                      sx={{
                        position: 'absolute',
                        top: { xs: '75%', sm: '50%', md: 30 },
                        right: { xs: '30%', sm: '10%', md: '4%', lg: '5%' },
                        transform: 'rotate(-5deg)',
                        backgroundColor: `${theme.palette.primary.main}`,
                        color: '#FFFFFF',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                        paddingX: { md: 2.5, lg: 3, sm: 3, xs: 3 },
                        paddingY: { md: 2.5, lg: 3, sm: 3, xs: 3 },
                        borderRadius: '6px',
                        zIndex: 1000,
                        fontWeight: 700,
                        fontSize: '18px',
                        border: '2.5px solid #FFFFFF'
                      }}
                    />
                    <TableContainer
                      component={Paper}
                      elevation={0}
                      sx={{
                        border: '1px solid #D7D9E6',
                        '& .MuiTableCell-root': {
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          minWidth: '150px'
                        }
                      }}
                    >
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell />
                            {plans.map((plan, planIndex) => (
                              <TableCell
                                key={planIndex}
                                align='center'
                                sx={{
                                  backgroundColor: plan.bestValue
                                    ? `${theme.palette.primary.main}`
                                    : '#E7F0FF',
                                  borderBottom: 'none',
                                  borderLeft:
                                    planIndex === 0 ? '1px solid #e0e0e0' : '1px solid #e0e0e0',
                                  position: 'relative',
                                  padding: '16px',
                                  margin: '0 8px'
                                }}
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 1,
                                    alignItems: 'center'
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      color: plan.bestValue
                                        ? `${theme.palette.primary.contrastText}`
                                        : `${theme.palette.primary.main}`,
                                      fontSize: '23px',
                                      fontWeight: 700
                                    }}
                                  >
                                    {plan.name}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: plan.bestValue
                                        ? `${theme.palette.primary.contrastText}`
                                        : `${theme.palette.primary.main}`,
                                      fontSize: '23px',
                                      fontWeight: 700
                                    }}
                                  >
                                    {plan.discountPrice && (
                                      <Typography
                                        component='span'
                                        sx={{
                                          fontSize: '14px',
                                          fontWeight: 400,
                                          color: plan.bestValue
                                            ? `${theme.palette.primary.contrastText}`
                                            : '#8181B0',
                                          textDecoration: 'line-through',
                                          marginRight: 1
                                        }}
                                      >
                                        {plan.price}
                                      </Typography>
                                    )}
                                    {plan.discountPrice || plan.price}
                                    <span
                                      style={{
                                        color: plan.bestValue
                                          ? `${theme.palette.primary.contrastText}`
                                          : '#8181B0',
                                        fontSize: '14px',
                                        fontWeight: 600
                                      }}
                                    >
                                      /month
                                    </span>
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: plan.bestValue
                                        ? `${theme.palette.primary.contrastText}`
                                        : '#8181B0',
                                      fontSize: '13px',
                                      fontWeight: 500
                                    }}
                                  >
                                    {plan.description}
                                  </Typography>
                                </Box>
                              </TableCell>
                            ))}
                          </TableRow>

                          {section.Points &&
                            section.Points.map((feature, featureIndex) => (
                              <TableRow key={`${featureIndex}`}>
                                <TableCell
                                  sx={{
                                    fontWeight: 'bold',
                                    backgroundColor: '#fff',
                                    width: '30%',
                                    borderBottom: '1px solid #e0e0e0'
                                  }}
                                >
                                  {feature}
                                  {feature === 'Contact Credits' || feature === 'Advance Filters'
                                    ? (
                                      <Tooltip
                                        title={
                                          <Box sx={{ p: 1 }}>
                                            {feature === 'Contact Credits'
                                              ? (
                                                <>
                                                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                                                    You can use Contact Credits for:
                                                  </Typography>
                                                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                                                    <li>Saving leads from Lead Finder</li>
                                                    <li>Enriching existing leads</li>
                                                  </ul>
                                                </>
                                                )
                                              : (
                                                <>
                                                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                                                    Advanced filters are:
                                                  </Typography>
                                                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                                                    <li>Funding</li>
                                                    <li>Technology</li>
                                                  </ul>
                                                </>
                                                )}
                                          </Box>
                                        }
                                        arrow
                                        placement='top'
                                      >
                                        <IconButton size='small' sx={{ ml: 1, p: 0 }}>
                                          <Box
                                            sx={{
                                              width: 16,
                                              height: 16,
                                              borderRadius: '50%',
                                              backgroundColor: '#000',
                                              color: '#fff',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              fontSize: '12px',
                                              fontWeight: 'bold'
                                            }}
                                          >
                                            i
                                          </Box>
                                        </IconButton>
                                      </Tooltip>
                                      )
                                    : (
                                        feature === 'Workspaces' ||
                                      feature === 'Team Functionality' ||
                                      feature === 'AI Writer Credits' ||
                                      feature === 'Included User Brought Emails'
                                      )
                                        ? (
                                          <span
                                            style={{
                                              fontWeight: 450,
                                              fontSize: '17px',
                                              color: 'black',
                                              position: 'relative',
                                              top: '-4px',
                                              marginLeft: '5px'
                                            }}
                                          >
                                            +
                                          </span>
                                          )
                                        : null}
                                </TableCell>
                                {plans.map((plan, planIndex) => (
                                  <TableCell
                                    key={planIndex}
                                    align='center'
                                    sx={{
                                      backgroundColor: '#fff',
                                      borderBottom:
                                        featureIndex === section.Points.length - 1
                                          ? 'none'
                                          : '1px solid #e0e0e0'
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}
                                    >
                                      {(() => {
                                        const featureValue =
                                          section.featuresValue[planIndex]?.[featureIndex] || 'N/A'
                                        if (featureValue === '✔') {
                                          return (
                                            <Chip
                                              size='small'
                                              label='✔'
                                              sx={{
                                                borderRadius: '50%',
                                                color: `${theme.palette.primary.contrastText}`,
                                                bgcolor: '#00AA38',
                                                fontSize: '12px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                              }}
                                            />
                                          )
                                        } else if (featureValue === '✖') {
                                          return (
                                            <Chip
                                              label='✖'
                                              sx={{
                                                borderRadius: '50%',
                                                fontSize: '14px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                              }}
                                            />
                                          )
                                        } else if (featureValue === 'Unlimited') {
                                          return (
                                            <Box
                                              sx={{
                                                padding: '4px 8px',
                                                border: '1px solid #E7F0FF',
                                                borderRadius: '8px',
                                                backgroundColor: '#E7F0FF',
                                                fontWeight: 600,
                                                fontSize: '13px',
                                                textAlign: 'center',
                                                color: `${theme.palette.primary.main}`
                                              }}
                                            >
                                              <Typography
                                                variant='body2'
                                                sx={{
                                                  display: 'flex',
                                                  gap: 0.25,
                                                  alignItems: 'flex-start'
                                                }}
                                              >
                                                {featureValue}
                                                <span
                                                  style={{
                                                    fontWeight: 350,
                                                    fontSize: '14px',
                                                    color: 'black',
                                                    position: 'relative',
                                                    top: '-4px'
                                                  }}
                                                >
                                                  *
                                                </span>
                                              </Typography>
                                            </Box>
                                          )
                                        } else {
                                          return (
                                            <Box
                                              sx={{
                                                fontWeight: 500,
                                                fontSize: '13px',
                                                color: 'black'
                                              }}
                                            >
                                              <Typography variant='body2'>{featureValue}</Typography>
                                            </Box>
                                          )
                                        }
                                      })()}
                                    </Box>
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}

                          <TableRow>
                            <TableCell />
                            {plans.map((plan, planIndex) => (
                              <TableCell
                                key={planIndex}
                                align='center'
                                sx={{
                                  backgroundColor: '#fff',
                                  borderBottom: 'none',
                                  paddingX: '4px',
                                  paddingY: '4px'
                                }}
                              >
                                <Button
                                  sx={{
                                    borderRadius: '6px',
                                    width: '100%',
                                    padding: '0.8rem 1.5rem',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    backgroundColor:
                                      plan.buttonLabel === 'Not applicable'
                                        ? '#F2F4F6'
                                        : !plan.highlighted
                                            ? `${theme.palette.primary.main}`
                                            : '#F2F4F6',
                                    border:
                                      plan.buttonLabel === 'Not applicable'
                                        ? '1px solid #D7D9E6'
                                        : !plan.highlighted
                                            ? `1px solid ${theme.palette.primary.main}`
                                            : '1px solid #D7D9E6',
                                    color:
                                      plan.buttonLabel === 'Not applicable'
                                        ? '#92979C'
                                        : !plan.highlighted
                                            ? `${theme.palette.primary.contrastText}`
                                            : '#92979C',
                                    py: 1.5,
                                    cursor:
                                      plan.buttonLabel === 'Not applicable' ||
                                        plan.buttonLabel === 'Your current plan'
                                        ? 'not-allowed'
                                        : 'pointer',
                                    '&:hover': {
                                      backgroundColor:
                                        plan.buttonLabel === 'Not applicable'
                                          ? '#F2F4F6'
                                          : !plan.highlighted
                                              ? `${theme.palette.primary.main}`
                                              : '#F2F4F6'
                                    }
                                  }}
                                  onClick={() => {
                                    if (
                                      plan.buttonLabel !== 'Not applicable' &&
                                      plan.buttonLabel !== 'Your current plan'
                                    ) {
                                      const actualPriceId = plan.planId(section, billingMonthly)
                                      if (plan.price === '$0') {
                                        handleUpdateFreePlan()
                                      } else if (actualPriceId) {
                                        handleUpdatePlanClick(actualPriceId)
                                      }
                                    }
                                  }}
                                >
                                  {plan.buttonLabel}
                                </Button>
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        <Dialog open={open} onClose={handleClose}>
          <DialogTitle>Welcome to Success.ai</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <TextField
                autoFocus
                margin='dense'
                id='firstName'
                label='First Name'
                type='text'
                fullWidth
                variant='outlined'
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <TextField
                margin='dense'
                id='lastName'
                label='Last Name'
                type='text'
                fullWidth
                variant='outlined'
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              <TextField
                margin='dense'
                id='companyName'
                label='Company Name'
                type='text'
                fullWidth
                variant='outlined'
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} color='primary'>
              Cancel
            </Button>
            <Button onClick={handleSubmit} color='primary' variant='contained'>
              Submit
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
      {fromCreateWorkspace && timelineButtons.length > 1 && (
        <Box sx={{ display: 'flex', mt: 4 }}>
          <Button
            sx={{
              borderColor: '#dc3545',
              color: '#dc3545',
              textTransform: 'none',
              fontSize: '16px',
              fontWeight: 'bold',
              '&:hover': {
                borderColor: '#c82333',
                color: 'white',
                backgroundColor: '#dc3545'
              }
            }}
            variant='outlined'
            onClick={() => {
              setOpenRemoveWorkspaceDialog(true)
            }}
          >
            Delete workspace
          </Button>
        </Box>
      )}
      <RemoveWorkSpaceDialog
        open={openRemoveWorkspaceDialog}
        onClose={() => {
          setOpenRemoveWorkspaceDialog(false)
        }}
        onClick={handleRemoveWorkspaceClick}
        isLoading={isDeletingWorkspace}
      />
    </>
  )
}

export default BilingPage
