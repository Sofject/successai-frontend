import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  IconButton,
  Card,
  CardContent,
  Button,
  Divider,
  useTheme,
  Checkbox,
  Chip,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  styled
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CloseIcon from '@mui/icons-material/Close'
import CheckIcon from '@mui/icons-material/Check'
import { useNavigate, useLocation } from 'react-router-dom'
import aiIcon from 'src/assets/siri.png'
import { planDetail } from 'src/assets/data'
import { customAddOns } from './UsageData'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import { calcAIWriterPrice, calcEmailVerificationPrice, CreditSlider, leadFinderPrice } from './AddCreditsSlider'
import { planNames } from 'src/config'
import { toast } from 'react-hot-toast'
import { useUpdatePlanMutation, useGetCurrentPlanQuery } from 'src/services/billing-service.js'
import { AddQuantity } from '@components/campaigns/AddQuantity'

const ADD_ON_PRICES = {
  dfyAccounts: (mailboxes = 3, domains = 1) => 3.5 * mailboxes + 12 * domains,
  mailbox: 1,
  emailVerification: 10,
  leadFinder: 20, // $20 per 1000 leads
  aiWriter: 25, // $25 per 2500 credits
  vvSupport: 0,
  visitorIdentification: 0,
  sms: 0,
  linkedIn: 20,
  whatsapp: 20
}
const SIDEBAR_WIDTH = '264px'

// Styled Components
const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  backgroundColor: theme.palette.grey[100],
  '& .MuiToggleButton-root': {
    border: 'none',
    borderRadius: theme.shape.borderRadius,
    padding: theme.spacing(1.5, 2.5),
    '&.Mui-selected': {
      backgroundColor: theme.palette.common.white,
      color: theme.palette.primary.main,
      boxShadow: theme.shadows[1],
      '&:hover': {
        backgroundColor: theme.palette.common.white
      }
    }
  }
}))

const PlanCard = styled(Card)(({ theme, selected, disabled }) => ({
  height: '100%',
  cursor: disabled ? 'not-allowed' : 'pointer',
  transition: theme.transitions.create(['border-color', 'box-shadow']),
  border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.grey[200]}`,
  backgroundColor: selected ? theme.palette.primary.light + '08' : 'transparent',
  opacity: disabled ? 0.7 : 1,
  '&:hover': {
    borderColor: disabled ? theme.palette.grey[200] : (selected ? theme.palette.primary.main : theme.palette.grey[300]),
    boxShadow: disabled ? 'none' : theme.shadows[2]
  }
}))

const IOSSwitch = styled(props => <Switch focusVisibleClassName='.Mui-focusVisible' disableRipple {...props} />)(
  ({ theme }) => ({
    width: 42,
    height: 26,
    padding: 0,
    '& .MuiSwitch-switchBase': {
      padding: 0,
      margin: 2,
      transitionDuration: '300ms',
      '&.Mui-checked': {
        transform: 'translateX(16px)',
        color: '#fff',
        '& + .MuiSwitch-track': {
          backgroundColor: '#65C466',
          opacity: 1,
          border: 0,
          ...theme.applyStyles('dark', {
            backgroundColor: '#2ECA45'
          })
        },
        '&.Mui-disabled + .MuiSwitch-track': {
          opacity: 0.5
        }
      },
      '&.Mui-focusVisible .MuiSwitch-thumb': {
        color: '#33cf4d',
        border: '6px solid #fff'
      },
      '&.Mui-disabled .MuiSwitch-thumb': {
        color: theme.palette.grey[100],
        ...theme.applyStyles('dark', {
          color: theme.palette.grey[600]
        })
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: 0.7,
        ...theme.applyStyles('dark', {
          opacity: 0.3
        })
      }
    },
    '& .MuiSwitch-thumb': {
      boxSizing: 'border-box',
      width: 22,
      height: 22
    },
    '& .MuiSwitch-track': {
      borderRadius: 26 / 2,
      backgroundColor: '#E9E9EA',
      opacity: 1,
      transition: theme.transitions.create(['background-color'], {
        duration: 500
      }),
      ...theme.applyStyles('dark', {
        backgroundColor: '#39393D'
      })
    }
  })
)

const CustomizePlan = () => {
  const location = useLocation()
  const state = location.state
  const [updatePlan] = useUpdatePlanMutation()
  const { data: fetchedCurrentPlan, refetch: refetchCurrentPlan } = useGetCurrentPlanQuery()
  const [selectedLeadsPlan, setSelectedLeadsPlan] = useState(state.type === 'LEADS' ? state.price_id : null)
  const [selectedOutreachPlan, setSelectedOutreachPlan] = useState(state.type === 'OUTREACH' ? state.price_id : null)
  const [selectedAddOns, setSelectedAddOns] = useState([])
  const [selectedAddOnsPrice, setSelectedAddOnsPrice] = useState(0)
  const [isSwitchOn, setIsSwitchOn] = useState(!state.package)
  const [emailCreditsDetails, setEmailCreditsDetails] = useState({
    credits: 2500,
    period: 'monthly',
    price: 5
  })
  const [leadFinderDetails, setLeadFinderDetails] = useState({
    credits: 1000,
    period: 'monthly',
    price: 20
  })
  const [aiWriterDetails, setAiWriterDetails] = useState({
    credits: 2500,
    period: 'monthly',
    price: 25
  })
  const [mailboxDetails, setMailboxDetails] = useState({
    credits: 1,
    period: 'monthly',
    price: 2
  })
  const [total, setTotal] = useState(0)
  const theme = useTheme()
  const navigate = useNavigate()

  const handleSelect = (id, type) => {
    if (type === 'leads') {
      setSelectedLeadsPlan(selectedLeadsPlan === id ? null : id)
    } else if (type === 'outreach') {
      setSelectedOutreachPlan(selectedOutreachPlan === id ? null : id)
    }
  }

  const planCard = [
    {
      leadsPlan: isSwitchOn ? planDetail.LEADS.YEARLY : planDetail.LEADS.MONTHLY,
      outreachPlan: isSwitchOn ? planDetail.OUTREACH.YEARLY : planDetail.OUTREACH.MONTHLY
    }
  ]

  const handleConfirmPlanUpdate = async () => {
    const selectedPlans = {
      leads: selectedLeadsPlan,
      outreach: selectedOutreachPlan
    }

    const basePlans = Object.values(selectedPlans)
      .filter(Boolean)
      .map(priceId => ({
        priceId,
        quantity: 1
      }))


    if (basePlans.length === 0) {
      toast.error('Please select at least one plan', { duration: 5000 })
      return
    }

    const toastId = toast.loading('Updating...', { duration: Number.POSITIVE_INFINITY })
    try {
      const period = isSwitchOn ? 'yearly' : 'monthly'

      // Add-ons
      const addOnsMap = Object.fromEntries(customAddOns.map(addon => [addon.id, addon]))
      const aiWriterPlan = addOnsMap.aiWriter
      const emailVerificationPlan = addOnsMap.emailVerification
      const leadFinderPlan = addOnsMap.leadFinder
      const mailboxPlan = addOnsMap.mailbox

      aiWriterPlan.quantity = aiWriterDetails.credits
      emailVerificationPlan.quantity = emailCreditsDetails.credits
      leadFinderPlan.quantity = leadFinderDetails.credits
      mailboxPlan.quantity = mailboxDetails.credits

      // Add-on plan list
      const addOnPlans = [aiWriterPlan, emailVerificationPlan, leadFinderPlan, mailboxPlan]
        .filter(p => selectedAddOns.includes(p.id))
        .map(addon => ({
          priceId: addon.priceId?.[period], // Use correct priceId for period
          quantity: addon.quantity || 1,
          category: addon.category || 'addon'
        }))

      const subscription = {
        basePlans: [...basePlans, ...addOnPlans],
        workspaceId: state?.workspace || state?.workspaceID,
        planName: basePlans.map(plan => planNames[plan.priceId]?.toLowerCase().split(' ')[1] || '').join(', ')
      }

      const session = await updatePlan(subscription).unwrap()

      if (session.url) {
        window.location.href = session.url
      } else if (session.errorMsg) {
        toast.error(session.errorMsg, { id: toastId, duration: 5000 })
      } else {
        toast.success('Plan Updated', { id: toastId, duration: 2000 })
        await refetchCurrentPlan()
        navigate('/onboardinghub')
      }
    } catch (error) {
      toast.error('An unexpected error occurred during update', { id: toastId, duration: 5000 })
    }
  }

  const handleToggleAddOn = id => {
    setSelectedAddOns(prevSelected =>
      prevSelected.includes(id) ? prevSelected.filter(item => item !== id) : [...prevSelected, id]
    )
  }

  useEffect(() => {
    const calculateTotal = () => {
      return selectedAddOns.reduce((acc, id) => {
        if (id === 'emailVerification') {
          acc += emailCreditsDetails?.price || 0
        } else if (id === 'leadFinder') {
          acc += leadFinderDetails?.price || 0
        } else if (id === 'aiWriter') {
          acc += aiWriterDetails?.price || 0
        } else if (id === 'mailbox') {
          acc += mailboxDetails?.price || 0
        } else {
          const price = ADD_ON_PRICES[id]
          if (typeof price === 'function') {
            acc += price()
          }
          if (typeof price === 'number') {
            acc += isSwitchOn ? price * 12 : price
          }
        }
        return acc
      }, 0)
    }
    setSelectedAddOnsPrice(calculateTotal())
  }, [selectedAddOns, emailCreditsDetails, leadFinderDetails, aiWriterDetails, mailboxDetails, isSwitchOn])

  useEffect(() => {
    const period = isSwitchOn ? 'YEARLY' : 'MONTHLY'

    const leadsPrice = Number.parseFloat(
      planDetail.LEADS[period][
        Object.keys(planDetail.LEADS[period]).find(key => planDetail.LEADS[period][key].priceId === selectedLeadsPlan)
      ]?.price?.replace(/[^0-9.]/g, '') || 0
    )

    const outreachPrice = Number.parseFloat(
      planDetail.OUTREACH[period][
        Object.keys(planDetail.OUTREACH[period]).find(
          key => planDetail.OUTREACH[period][key].priceId === selectedOutreachPlan
        )
      ]?.price?.replace(/[^0-9.]/g, '') || 0
    )

    const basePlanPrice = leadsPrice + outreachPrice
    const yearlyBasePrice = (leadsPrice + outreachPrice) * 12

    setTotal(selectedAddOnsPrice + (isSwitchOn ? yearlyBasePrice : basePlanPrice))
  }, [selectedLeadsPlan, selectedOutreachPlan, selectedAddOnsPrice, isSwitchOn])

  const isCurrentPlan = priceId => {
    return (
      fetchedCurrentPlan?.subscription?.leads?.planId === priceId ||
      fetchedCurrentPlan?.subscription?.sendingWarmup?.planId === priceId
    )
  }

  const convertPriceId = currentPriceId => {
    let currentMode = 'LEADS'
    const currentPeriod = isSwitchOn ? 'YEARLY' : 'MONTHLY'
    const targetPeriod = isSwitchOn ? 'MONTHLY' : 'YEARLY'

    if (
      Object.values(planDetail.OUTREACH.MONTHLY).some(p => p.priceId === currentPriceId) ||
      Object.values(planDetail.OUTREACH.YEARLY).some(p => p.priceId === currentPriceId)
    ) {
      currentMode = 'OUTREACH'
    }

    const planLevel = Object.keys(planDetail[currentMode][currentPeriod]).find(
      key => planDetail[currentMode][currentPeriod][key].priceId === currentPriceId
    )

    return planLevel ? planDetail[currentMode][targetPeriod][planLevel].priceId : null
  }

  const isYearlyPlan = priceId => {
    return (
      Object.values(planDetail.LEADS.YEARLY).some(p => p.priceId === priceId) ||
      Object.values(planDetail.OUTREACH.YEARLY).some(p => p.priceId === priceId)
    )
  }

  const handleSwitchChange = e => {
    const newIsYearly = e.target.checked

    const hasYearlyPlan =
      isYearlyPlan(fetchedCurrentPlan?.subscription?.leads?.planId) ||
      isYearlyPlan(fetchedCurrentPlan?.subscription?.sendingWarmup?.planId)

    if (hasYearlyPlan && !newIsYearly) {
      toast.error('You cannot downgrade from a yearly plan to monthly')
      return
    }

    setIsSwitchOn(newIsYearly)

    if (selectedLeadsPlan) {
      const newLeadsPriceId = convertPriceId(selectedLeadsPlan)
      setSelectedLeadsPlan(newLeadsPriceId)
    }

    if (selectedOutreachPlan) {
      const newOutreachPriceId = convertPriceId(selectedOutreachPlan)
      setSelectedOutreachPlan(newOutreachPriceId)
    }
  }

  const handleBillingChange = (_, newTerm) => {
    if (newTerm !== null) {
      const newIsYearly = newTerm === 'yearly'

      const hasYearlyPlan =
        isYearlyPlan(fetchedCurrentPlan?.subscription?.leads?.planId) ||
        isYearlyPlan(fetchedCurrentPlan?.subscription?.sendingWarmup?.planId)

      if (hasYearlyPlan && !newIsYearly) {
        toast.error('You cannot downgrade from a yearly plan to monthly')
        return
      }

      setIsSwitchOn(newIsYearly)

      if (selectedLeadsPlan) {
        const newLeadsPriceId = convertPriceId(selectedLeadsPlan)
        setSelectedLeadsPlan(newLeadsPriceId)
      }

      if (selectedOutreachPlan) {
        const newOutreachPriceId = convertPriceId(selectedOutreachPlan)
        setSelectedOutreachPlan(newOutreachPriceId)
      }
    }
  }

  const getPlanFeatures = (planName, planType) => {
    // Use uppercase keys for lookup
    const features = {
      LEADS: {
        STARTER: [
          'Unlimited Contacts(Lookups,Uploads)',
          '2000 Lead credits',
          'Zapier Integration'
        ],
        GROWTH: [
          'Unlimited Contacts(Lookups,Uploads)',
          '5000 Lead credits',
          'API, Webhook and Advance Filters'
        ],
        INFINITY: [
          'Unlimited Contacts(Lookups,Uploads)',
          '15000 Lead credits',
          'API, Webhook and Advance Filters'
        ]
      },
      OUTREACH: {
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
    return features[planType]?.[planName.toUpperCase()] || []
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          flexDirection: 'column',
          bgcolor: 'background.default',
          px: 2,
          pt: 2,
          maxWidth: '1100px',
          m: '0 auto',
          justifyContent: 'space-between',
          pb: { xs: '200px', sm: '200px', md: '70px' }
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <IconButton
            sx={{ position: 'absolute', left: 0, top: 0 }}
            color='primary'
            onClick={() => navigate('/settingsUpdated')}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant='h6' align='center' sx={{ fontWeight: 'bold' }}>
            Build your own plan
          </Typography>
          <IconButton sx={{ position: 'absolute', right: 0, top: 0 }} onClick={() => navigate('/settingsUpdated')}>
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Billing Toggle Section - Moved to top */}
        <Box sx={{ mt: 4, mb: 4 }}>
          <Typography variant='h6' sx={{ mb: 2 }}>
            1. Choose Your Billing Term
          </Typography>
          <StyledToggleButtonGroup
            value={isSwitchOn ? 'yearly' : 'monthly'}
            exclusive
            onChange={handleBillingChange}
            aria-label='billing term'
          >
            <ToggleButton value='monthly'>
              <Stack alignItems='center'>
                <Typography variant='subtitle1'>Monthly</Typography>
                <Typography variant='caption' color='text.secondary'>
                  Pay month-to-month
                </Typography>
              </Stack>
            </ToggleButton>
            <ToggleButton value='yearly'>
              <Stack alignItems='center'>
                <Typography variant='subtitle1'>Yearly</Typography>
                <Typography variant='caption' color='text.secondary'>
                  Billed annually
                </Typography>
              </Stack>
            </ToggleButton>
          </StyledToggleButtonGroup>
        </Box>

        <Box>
          <Typography variant='h6' sx={{ mb: 2 }}>
            2. Select your products
          </Typography>

          {/* Database Plans */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', mb: 2, alignItems: 'center' }}>
              <img src={aiIcon || '/placeholder.svg'} alt='aiIcon' width={30} />
              <Typography variant='h6' sx={{ mr: 2 }}>
                Leads
              </Typography>
              {selectedLeadsPlan && (
                <Button
                  size='small'
                  variant='outlined'
                  color='secondary'
                  sx={{ ml: 1, fontSize: '12px', py: 0.2, px: 1 }}
                  onClick={() => setSelectedLeadsPlan(null)}
                >
                  Deselect
                </Button>
              )}
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
                justifyContent: 'space-between'
              }}
            >
              {Object.entries(planCard[0].leadsPlan).map(([planName, planData], i) => {
                const isSelected = planData.priceId === selectedLeadsPlan
                const isDisabled = isCurrentPlan(planData.priceId)
                const features = getPlanFeatures(planName, 'LEADS')

                return (
                  <PlanCard
                    key={i}
                    selected={isSelected}
                    disabled={isDisabled}
                    sx={{
                      width: { xs: '100%', sm: 'calc(33.33% - 16px)' },
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                    onClick={() => !isDisabled && handleSelect(planData.priceId, 'leads')}
                  >
                    <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      {planName === 'Infinity' && (
                        <Chip
                          label='Popular'
                          color='primary'
                          size='small'
                          sx={{ position: 'absolute', top: 12, right: 12 }}
                        />
                      )}
                      <Typography variant='h6' gutterBottom>
                        {planName.charAt(0) + planName.slice(1).toLowerCase()}
                      </Typography>
                      <Typography variant='h4' gutterBottom>
                        ${planData.price.replace(/[^0-9.]/g, '')}
                        <Typography
                          component='span'
                          variant='subtitle1'
                          color='text.secondary'
                        >
                          /mo
                        </Typography>
                      </Typography>
                      <Divider sx={{ my: 2 }} />
                      <List dense sx={{ flexGrow: 1 }}>
                        {features.map((feature, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckIcon
                                fontSize='small'
                                sx={{ color: 'success.main' }}
                              />
                            </ListItemIcon>
                            <ListItemText
                              primary={feature}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                      <Button
                        variant={isSelected ? 'contained' : 'outlined'}
                        fullWidth
                        sx={{ mt: 2 }}
                        disabled={isDisabled}
                      >
                        {isDisabled ? 'Current Plan' : (isSelected ? 'Selected' : 'Select this plan')}
                      </Button>
                    </CardContent>
                  </PlanCard>
                )
              })}
            </Box>
          </Box>

          {/* Outreach Plans */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', mb: 2, alignItems: 'center' }}>
              <img src={aiIcon || '/placeholder.svg'} alt='aiIcon' width={30} />
              <Typography variant='h6' sx={{ mr: 2 }}>
                Outreach
              </Typography>
              {selectedOutreachPlan && (
                <Button
                  size='small'
                  variant='outlined'
                  color='secondary'
                  sx={{ ml: 1, fontSize: '12px', py: 0.2, px: 1 }}
                  onClick={() => setSelectedOutreachPlan(null)}
                >
                  Deselect
                </Button>
              )}
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
                justifyContent: 'space-between'
              }}
            >
              {Object.entries(planCard[0].outreachPlan).map(([planName, planData], i) => {
                const isSelected = planData.priceId === selectedOutreachPlan
                const isDisabled = isCurrentPlan(planData.priceId)
                const features = getPlanFeatures(planName, 'OUTREACH')

                return (
                  <PlanCard
                    key={i}
                    selected={isSelected}
                    disabled={isDisabled}
                    sx={{
                      width: { xs: '100%', sm: 'calc(33.33% - 16px)' },
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                    onClick={() => !isDisabled && handleSelect(planData.priceId, 'outreach')}
                  >
                    <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      {planName === 'Infinity' && (
                        <Chip
                          label='Popular'
                          color='primary'
                          size='small'
                          sx={{ position: 'absolute', top: 12, right: 12 }}
                        />
                      )}
                      <Typography variant='h6' gutterBottom>
                        {planName.charAt(0) + planName.slice(1).toLowerCase()}
                      </Typography>
                      <Typography variant='h4' gutterBottom>
                        ${planData.price.replace(/[^0-9.]/g, '')}
                        <Typography
                          component='span'
                          variant='subtitle1'
                          color='text.secondary'
                        >
                          /mo
                        </Typography>
                      </Typography>
                      <Divider sx={{ my: 2 }} />
                      <List dense sx={{ flexGrow: 1 }}>
                        {features.map((feature, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckIcon
                                fontSize='small'
                                sx={{ color: 'success.main' }}
                              />
                            </ListItemIcon>
                            <ListItemText
                              primary={feature}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                      <Button
                        variant={isSelected ? 'contained' : 'outlined'}
                        fullWidth
                        sx={{ mt: 2 }}
                        disabled={isDisabled}
                      >
                        {isDisabled ? 'Current Plan' : (isSelected ? 'Selected' : 'Select this plan')}
                      </Button>
                    </CardContent>
                  </PlanCard>
                )
              })}
            </Box>
          </Box>
        </Box>

        <Box>
          <Typography variant='h6' sx={{ mb: 2 }}>
            3. Select an add-on
          </Typography>
          <Box sx={{ mt: 2 }}>
            {customAddOns.map(adOn => (
              <Box key={adOn.id} sx={{ mb: 2 }}>
                <Card
                  variant='outlined'
                  sx={{
                    borderColor: selectedAddOns.includes(adOn.id) ? theme.palette.primary.main : 'divider',
                    borderWidth: selectedAddOns.includes(adOn.id) ? 2 : 1,
                    cursor: 'pointer',
                    position: 'relative',
                    height: 'fit-content',
                    minHeight: 'auto'
                  }}
                >
                  <CardContent sx={{ pb: 2 }}>
                    <Checkbox
                      checked={Array.isArray(selectedAddOns) && selectedAddOns.includes(adOn.id)}
                      value={adOn.id}
                      disabled={adOn.comingSoon}
                      onChange={() => handleToggleAddOn(adOn.id)}
                      sx={{ position: 'absolute', top: 8, right: 8 }}
                    />
                    <Typography variant='h6'>
                      {adOn.title}{' '}
                      <Chip
                        label={`${adOn.price}/${isSwitchOn ? 'month' : 'month'}`}
                        sx={{ backgroundColor: '#216fed', color: '#fff', fontWeight: 'bold' }}
                      />
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {adOn.description}
                    </Typography>
                  </CardContent>
                </Card>

                {/* Email Verification Credits Slider */}
                {adOn.id === 'emailVerification' && selectedAddOns.includes('emailVerification') && (
                  <Box mt={2}>
                    <CreditSlider
                      title='Add Email Verification Credits'
                      tierCalculator={calcEmailVerificationPrice}
                      min={10000}
                      max={1000000}
                      step={500}
                      defaultValue={10000}
                      marks={[
                        { value: 10000, label: '10K' },
                        { value: 100000, label: '100K' },
                        { value: 500000, label: '500K' },
                        { value: 1000000, label: '1M' }
                      ]}
                      period={isSwitchOn ? 'yearly' : 'monthly'}
                      onPriceChange={details => setEmailCreditsDetails(details)}
                    />
                  </Box>
                )}
                {/* Mail Box Verification */}
                {adOn.id === 'mailbox' && selectedAddOns.includes('mailbox') && (
                  <Box mt={2}>
                    <AddQuantity
                      title='Add Mailboxes'
                      tierCalculator={(credits, period) => period === 'yearly' ? credits * 24 : credits * 2}
                      min={1}
                      max={30}
                      step={1}
                      defaultValue={1}
                      period={isSwitchOn ? 'yearly' : 'monthly'}
                      onPriceChange={details => setMailboxDetails(details)}
                    />
                  </Box>
                )}

                {/* Lead Finder Usage Slider */}
                {adOn.id === 'leadFinder' && selectedAddOns.includes('leadFinder') && (
                  <Box mt={2}>
                    <CreditSlider
                      title='Add Lead Finder Credits'
                      tierCalculator={leadFinderPrice}
                      min={5000}
                      max={1000000}
                      step={500}
                      defaultValue={5000}
                      marks={[
                        { value: 5000, label: '5K' },
                        { value: 100000, label: '100K' },
                        { value: 500000, label: '500K' },
                        { value: 1000000, label: '1M' }

                      ]}
                      period={isSwitchOn ? 'yearly' : 'monthly'}
                      onPriceChange={details => setLeadFinderDetails(details)}

                    />
                  </Box>
                )}

                {/* AI Writer Credits Slider */}
                {adOn.id === 'aiWriter' && selectedAddOns.includes('aiWriter') && (
                  <Box mt={2}>
                    <CreditSlider
                      title='Add AI Writer Credits'
                      tierCalculator={calcAIWriterPrice}
                      min={1000}
                      max={250000}
                      step={500}
                      defaultValue={1000}
                      marks={[
                        { value: 1000, label: '1K' },
                        { value: 25000, label: '25K' },
                        { value: 50000, label: '50K' },
                        { value: 100000, label: '100K' },
                        { value: 250000, label: '250K' }
                      ]}
                      period={isSwitchOn ? 'yearly' : 'monthly'}
                      onPriceChange={details => setAiWriterDetails(details)}
                    />
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: { xs: 0, md: SIDEBAR_WIDTH },
          right: 0,
          width: { xs: '100%', md: `calc(100vw - ${SIDEBAR_WIDTH})` },
          maxWidth: '950px',
          bgcolor: 'background.paper',
          boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
          p: 2,
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'center',
          m: '0 auto'
        }}
      >
        <Box
          display='flex'
          justifyContent='space-between'
          alignItems='center'
          flexWrap='wrap'
          sx={{
            width: '100%',
            maxWidth: '950px',
            margin: '0 auto',
            px: 2
          }}
        >
          <Box>
            <Typography variant='body1' fontWeight='bold'>
              Summary
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Your Plan
            </Typography>
          </Box>
          <Box display='flex' alignItems='center' gap={1} flexWrap='wrap'>
            <Typography variant='body2'>Monthly</Typography>
            <Tooltip
              title={
                isYearlyPlan(fetchedCurrentPlan?.subscription?.leads?.planId) ||
                  isYearlyPlan(fetchedCurrentPlan?.subscription?.sendingWarmup?.planId)
                  ? 'You cannot downgrade from a yearly plan to monthly'
                  : ''
              }
            >
              <span>
                <FormControlLabel
                  control={
                    <IOSSwitch
                      checked={isSwitchOn}
                      onChange={handleSwitchChange}
                      disabled={
                        isYearlyPlan(fetchedCurrentPlan?.subscription?.leads?.planId) ||
                        isYearlyPlan(fetchedCurrentPlan?.subscription?.sendingWarmup?.planId)
                      }
                    />
                  }
                  sx={{ marginRight: 0 }}
                />
              </span>
            </Tooltip>
            <Typography variant='body2'>Yearly</Typography>
            <Divider orientation='vertical' flexItem sx={{ borderColor: 'grey.400' }} />
            <Box>
              <Typography variant='body2' color='text.secondary'>
                Billed {isSwitchOn ? 'yearly' : 'monthly'}
              </Typography>
              <Typography variant='body2' fontWeight='bold'>
                ${total}/{isSwitchOn ? 'yr' : 'mo'}
              </Typography>
            </Box>
          </Box>
          <Box ml={{ xs: 0, md: 1 }} mt={{ xs: 2, md: 0 }}>
            <Button variant='contained' size='medium' onClick={handleConfirmPlanUpdate} disabled={total === 0}>
              Checkout: ${total}
            </Button>
          </Box>
        </Box>
      </Box>
    </>
  )
}

export default CustomizePlan
