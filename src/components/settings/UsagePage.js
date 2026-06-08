import React, { useEffect, useState, useMemo } from 'react'
import {
  Box,
  Button,
  Typography,
  // Divider,
  LinearProgress,
  // Grid,
  // Chip,
  Card,
  TextField,
  Modal,
  CardContent
  // CircularProgress
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import InsightsIcon from '@mui/icons-material/Insights'
import EditIcon from '@mui/icons-material/Edit'
import VerifiedIcon from '@mui/icons-material/Verified'
import EmailIcon from '@mui/icons-material/Email'
import PermContactCalendarIcon from '@mui/icons-material/PermContactCalendar'
import DynamicFeed from '@mui/icons-material/DynamicFeed'
import Tune from '@mui/icons-material/Tune'
import DataThresholdingIcon from '@mui/icons-material/DataThresholding';
import ExitToApp from '@mui/icons-material/ExitToApp'
import LinkedIn from '@mui/icons-material/LinkedIn'

import { useTheme } from '@emotion/react'
import {
  useBillingUsageQuery,
  useBuyAddOnsMutation,
  // useGetPaymentMethodQuery,
  useInvoicesQuery,
  // useUpdatePaymentMutation,
  useBulkWorkspacesMutation
} from 'src/services/billing-service'
import { useNavigate } from 'react-router-dom'
import { config } from 'src/config'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import ContactSalesDialog from './ContactSalesDialog'
import { addOns } from './UsageData'
import useUserVerification from 'src/hooks/useUserVerification'
import BillingUpdatedPage from './BillingUpdatedPage'

const UsagePage = ({ setValue, canEdit }) => {
  const theme = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [selectedAddOn, setSelectedAddOn] = useState(null)
  const [subscriptionType, setSubscriptionType] = useState('yearly')
  const [accountCount, setAccountCount] = useState(selectedAddOn?.id === 'workspace' ? 1 : 1000)
  const [buyAddOns] = useBuyAddOnsMutation()
  const [bulkWorkspaces] = useBulkWorkspacesMutation()
  const workspace = useSelector((state) => state.workspace)
  const [workspaceId, setWorkspaceId] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(0)
  const { isWhiteLabelUser, isFreeUser, isEarlyBirdAccessUser, accountUsage, hasAnyLeadPlan, hasAnyOutreachPlan } = useUserVerification({ fetchAccountData: true })
  const { navMenuOpen } = useSelector(state => state.sideNavLayout)
  const { theme: whiteLabelTheme } = useSelector((state) => state.partnerDetails)
  const companyName = whiteLabelTheme?.companyName ? whiteLabelTheme?.companyName : 'Success.ai';

  // Mapping between credit item IDs and add-on IDs
  const creditToAddOnMapping = {
    leadFinder: 'leadFinder',
    bounceCredit: 'emailVerification',
    aiWriterCredits: 'aiWriter',
    workspace: 'workspace',
    linkedinCredits: 'additionalLinkedin',
    mailboxes: 'mailboxes',
    activeLeads: 'activeLeads',
    dailyLeadLimit: 'dailyLeadLimit'
  }

  const openDialog = (id) => {
    // Map credit item ID to add-on ID
    const addOnId = creditToAddOnMapping[id]
    
    if (!addOnId) {
      toast.error('Add-on not available for this credit type.')
      return
    }
    
    const selected = addOns.find((addOn) => addOn.id === addOnId)
    setSelectedAddOn(selected)

    // Corrected conditional check
    const defaultCount =
      selected?.id === 'workspace' ? 2 : 
      selected?.id === 'additionalLinkedin' || selected?.id === 'mailboxes' ? 1 : 
      selected?.id === 'emailVerification' || selected?.id === 'aiWriter' || selected?.id === 'leadFinder' ? 1000 : 1000
    setAccountCount(defaultCount)

    setOpen(true)
  }

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedAddon, setSelectedAddon] = useState(null)

  const openContactDialog = (id) => {
    const addon = addOns.find((addon) => addon.id === id)
    if (addon) {
      setSelectedAddon(addon)
      setDialogOpen(true)
    }
  }

  const handleClose = () => {
    setAccountCount(1000)
    setOpen(false)
    setSelectedAddOn(null)
    setSelectedPlan(0)
  }

  const {
    // isLoading,
    refetch: refetchInvoice
  } = useInvoicesQuery()
  const { data: usage, refetch: refetchUsage } = useBillingUsageQuery()

  const [selectedTier, setSelectedTier] = useState(null)

  const tiers = [
    { credits: 10000, price: 20 },
    { credits: 25000, price: 48 },
    { credits: 50000, price: 90 },
    { credits: 100000, price: 170 },
    { credits: 250000, price: 400 },
    { credits: 500000, price: 750 },
    { credits: 750000, price: 975 },
    { credits: 1000000, price: 1000 }
  ]

  const priceTiers = [
    { min: 1, max: 10000, price: 0.002 },
    { min: 10001, max: 25000, price: 0.0019 },
    { min: 25001, max: 50000, price: 0.0018 },
    { min: 50001, max: 100000, price: 0.0017 },
    { min: 100001, max: 250000, price: 0.0016 },
    { min: 250001, max: 500000, price: 0.0015 },
    { min: 500001, max: 750000, price: 0.0013 },
    { min: 750001, max: 1000000, price: 0.001 }
  ]

  const handleQuantityChange = (value) => {
    const numValue = Number(value)
    if (numValue > 1000000) {
      toast.error('Please contact support for quantities over 1,000,000 credits')
      return
    }
    if (numValue < 1) {
      toast.error('Minimum purchase quantity should be greater then 0')
      return
    }
    setAccountCount(numValue)
    setSelectedTier(null) // Clear tier selection when manually entering value
  }

  const handleTierSelect = (tier) => {
    setSelectedTier(tier)
    setAccountCount(tier.credits)
  }

  const handleStepIncrement = (e, addon) => {
    const step = ['workspace', 'additionalLinkedin', 'mailboxes'].includes(addon?.id) ? 1 : 1000
    const minValue = addon?.id === 'workspace' ? 2 : 
                    addon?.id === 'additionalLinkedin' || addon?.id === 'mailboxes' ? 1 : 1000
    const currentValue = parseInt(accountCount, 10) || 0

    if (e.key === 'ArrowUp') {
      setAccountCount(currentValue + step)
      e.preventDefault()
    } else if (e.key === 'ArrowDown') {
      setAccountCount(Math.max(minValue, currentValue - step))
      e.preventDefault()
    }
  }

  const creditItemsConfig = [
    {
      id: 'leadsCredits',
      title: 'Contact Credits',
      icon: InsightsIcon,
      TextNote: 'Number of leads you can export or access from the contact database.',
      isShownForSuccessAiUser: true
    },
    {
      id: 'bounceCredit',
      title: 'Email Verification Credits',
      icon: VerifiedIcon,
      TextNote: 'Number of emails you can verify for accuracy and deliverability.',
      isShownForSuccessAiUser: true
    },
    {
      id: 'aiWriterCredits',
      title: 'AI Writer Credits',
      icon: EditIcon,
      TextNote: 'Allows you to generate personalized messages and emails using the AI-powered writing assistant.',
      isShownForSuccessAiUser: true
    },
    {
      id: 'linkedinCredits',
      title: 'LinkedIn Credits',
      icon: LinkedIn,
      TextNote: ' Number of Linkedin accounts you can connect.',
      isShownForSuccessAiUser: true
    },
    {
      id: 'emailAccountsLimit',
      title: 'Connected Mailboxes',
      icon: DynamicFeed,
      TextNote: `The total number of email accounts you can connect to ${companyName} for sending, warm-up, and reply detection.`,
      isShownForSuccessAiUser: true
    },
    {
      id: 'activeLeads',
      title: 'Saved Profiles',
      icon: PersonIcon,
      TextNote: 'Total number of lead or contact profiles you can save for future outreach.',
      isShownForSuccessAiUser: true
    },
    {
      id: 'dailyLeadLimit',
      title: 'Daily Export',
      icon: ExitToApp,
      TextNote: 'Daily cap on the number of contacts you can export (download) from the platform.',
      isShownForSuccessAiUser: true
    },
    {
      id: 'monthlyEmails',
      title: 'Emails Per Month',
      icon: EmailIcon,
      TextNote: 'The number of emails you can send in a billing month.',
      isShownForSuccessAiUser: false
    },
    {
      id: 'savedContacts',
      title: 'Saved Contacts',
      icon: PermContactCalendarIcon,
      TextNote: 'How many prospects you may save from Lead Finder into your lists for later outreach.',
      isShownForSuccessAiUser: false
    },
    {
      id: 'dealPipeline',
      title: 'Deal Pipeline',
      icon: Tune,
      TextNote: 'Tracks and manages your sales deals through different pipeline stages.',
      isShownForSuccessAiUser: false
    },
    {
      id: 'buyerIntendDataTopiscs',
      title: 'Intend Data Topics',
      icon: DataThresholdingIcon,
      TextNote: 'The number of intent-based topics you can select to track which prospects are actively researching your industry.',
      isShownForSuccessAiUser: false
    }
  ];

  const creditItems = creditItemsConfig.filter(item => {
    const shouldShowForUser = item.isShownForSuccessAiUser || isWhiteLabelUser

    if (item.id === 'leadsCredits' && hasAnyOutreachPlan && !hasAnyLeadPlan && !isWhiteLabelUser) {
      return false
    }

    return shouldShowForUser
  }).map(item => {
    const usageValue = typeof usage?.[item.id] === 'number' && usage[item.id] >= 0 ? usage[item.id] : 0
    let totalValue = usage?.assignedCredits?.[item.id] || 0

    // Special handling for Connected Mailboxes for LTD users ONLY
    if (item.id === 'emailAccountsLimit' && isEarlyBirdAccessUser) {
      // LTD users: Use actual connected count from API vs their assigned limit
      totalValue = accountUsage > 0 ? accountUsage : 150 // Use accountUsage if available, fallback to 150
    } else if (item.id === 'emailAccountsLimit' && !isWhiteLabelUser) {
      // Regular users: Use connected count vs billing limit
      totalValue = usage?.assignedCredits?.[item.id] || usage?.[item.id] || 0
    }
    
    return {
      ...item,
      usage: usageValue,
      total: totalValue,
      progress: ((totalValue - usageValue) / (totalValue || 1)) * 100,
      disabled: !canEdit,
    }
  })


  const calculateTotalPrice = (credits, selectedAddOn, subscriptionType, selectedPlan) => {
    if (selectedAddOn?.id === 'emailVerification') {
      const tier = priceTiers.find((t) => credits >= t.min && credits <= t.max)
      return tier ? tier.price * credits : priceTiers[0].price * credits
    }

    if (selectedAddOn?.id === 'workspace') {
      if (selectedPlan === 0) {
        return 0
      }

      const prices =
        subscriptionType === 'monthly' ? selectedAddOn.monthlypirce : selectedAddOn.yearlyPrice

      const planPrice = prices[selectedPlan - 1]

      return planPrice * credits
    }

    // For other add-ons, use a simple calculation based on credits
    const costPerCredit = {
      'leadFinder': 0.02, // $20 per 1000 credits
      'additionalLinkedin': 20, // $20 per account
      'mailboxes': 2, // $2 per mailbox
      'dfyAccounts': 15.5, // $3 per Gsuite + $12 per domain
      'emailVerification': 0.002, // $5 per 2500 credits
      'aiWriter': 0.01, // $25 per 2500 credits
    }

    return (costPerCredit[selectedAddOn?.id] || 1) * credits
  }
  const getWorkspacePriceId = (selectedPlan, subscriptionType, selectedAddOn) => {
    if (!selectedAddOn || selectedAddOn.id !== 'workspace') return null

    const priceIds = subscriptionType === 'monthly' ? selectedAddOn.priceIdMonthly : selectedAddOn.priceIdAnnual
    return priceIds[selectedPlan]
  }

  const handleBuyAddonClick = async (selectedAddOn) => {
    if (accountCount <= 0) {
      toast.error('Please select a quantity greater than zero.')
      return
    }

    // For workspace, get price based on selected plan index
    const priceId =
      selectedAddOn.id === 'workspace'
        ? getWorkspacePriceId(selectedPlan, subscriptionType, selectedAddOn)
        : subscriptionType === 'monthly'
          ? selectedAddOn.priceIdMonthly
          : selectedAddOn.priceIdAnnual

    if (!priceId) {
      toast.error('Please select a valid plan.')
      return
    }

    // Special handling for DFY accounts
    if (selectedAddOn.id === 'dfyAccounts') {
      toast.error('Please contact sales for DFY accounts setup.')
      return
    }
    if (selectedAddOn.id === 'workspace') {
      try {
        const response = await bulkWorkspaces({ priceId, quantity: accountCount }).unwrap()

        if (response?.errorMsg) {
          toast.error(response.errorMsg, { duration: 5000 })
        } else if (response?.url) {
          window.location.href = response.url
        } else {
          toast.error('Unexpected response from the server. Please try again.', { duration: 5000 })
        }
      } catch (error) {
        toast.error(error, { duration: 5000 })
      }
    } else {
      try {
        const session = await buyAddOns({
          priceId,
          workspaceId,
          quantity: accountCount
        }).unwrap()

        if (session?.url) {
          window.location.href = session.url
        } else if (session?.errorMsg) {
          toast.error(session.errorMsg, { duration: 5000 })
        } else {
          toast.success('Purchase successful', { duration: 2000 })
        }
      } catch (error) {
        toast.error('Failed to process payment.')
      }
    }
  }

  useEffect(() => {
    refetchUsage()
    refetchInvoice()
  }, [refetchUsage, refetchInvoice])

  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])

  const hasYearlyPlan = useMemo(() => {
    return usage?.subscription?.leads?.planType === 'yearly' ||
      usage?.subscription?.sendingWarmup?.planType === 'yearly'
  }, [usage?.subscription?.leads?.planType, usage?.subscription?.sendingWarmup?.planType])

  return (
    <>
      <Box sx={{ padding: 0, backgroundColor: '#f9f9f9' }}>

        {/* Billings Details */}
        {
          !isWhiteLabelUser &&
            <BillingUpdatedPage setValue={setValue} canEdit={canEdit} />
        }


        {/* Credits & Usage Section */}
        <Box
          sx={{
            marginTop: '24px',
            border: '1px solid #D7D9E6',
            bgcolor: theme.palette.primary.contrastText,
            borderRadius: '12px'
          }}
        >
          <Box sx={{ px: { xs: 2, sm: 4 }, py: 4 }}>
            <Typography
              variant='h5'
              sx={{ marginBottom: '2px', fontWeight: 700, fontSize: '16px' }}
            >
              Credits & Usage
            </Typography>
            <Typography
              variant='body1'
              sx={{ marginBottom: '20px', color: '#8181B0', fontWeight: 400, fontSize: '13px' }}
            >
              Enhance your plan with powerful Add-ons to maximize efficiency and streamline your
              workflows.
            </Typography>
            {creditItems.map((item, index) => (
              <Box
                key={index}
                sx={{
                  border: '1px solid #D7D9E6',
                  borderRadius: '8px',
                  padding: { xs: '12px', sm: '16px' },
                  marginBottom: '20px',
                  backgroundColor: '#fff',
                  display: isWhiteLabelUser ? 'grid' : '',
                  gap: '8px'
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexDirection: { xs: 'row', sm: 'row' },
                    gap: { xs: 2, sm: 0 }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Render the icon dynamically */}
                    {item.icon && <item.icon sx={{ fontSize: '20px', color: '#8181B0' }} />}
                    <Typography
                      variant='h6'
                      sx={{ fontWeight: 700, fontSize: '14px', color: '#101010' }}
                    >
                      {item.title}
                    </Typography>
                  </Box>
                  <Typography
                    variant='body2'
                    sx={{
                      fontWeight: 600,
                      fontSize: '13px',
                      color: '#8181B0',
                      mr: { xs: 0, sm: isWhiteLabelUser ? 0 : 18 }
                    }}
                  >
                    {item.title === 'Intend Data Topics'
                      ? item.usage.toLocaleString()
                      : item.usage.toLocaleString() + ' / ' + (item.total ? item.total.toLocaleString() : item.usage.toLocaleString())}

                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isWhiteLabelUser ? 'flex-start' : 'space-between',
                    gap: '16px',
                    flexDirection: { xs: 'column', sm: 'row' }
                  }}
                >
                  {item.title !== 'Intend Data Topics' && (
                    <LinearProgress
                      variant='determinate'
                      value={item.progress}
                      sx={{
                        flexGrow: isWhiteLabelUser ? 0 : 1,
                        width: { xs: '100%', sm: isWhiteLabelUser ? '100%' : 'auto' },
                        height: { xs: '8px', sm: '8px' },
                        borderRadius: '4px',
                        mt: { xs: 2, sm: 0 },
                        backgroundColor: '#eee',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor:
                            item.progress <= 80
                              ? `${theme.palette.primary.main}`
                              : item.progress <= 90
                                ? '#ff9800' // orange for 10-20%
                                : '#ff5252' // more red for <10%
                        }
                      }}
                    />
                  )}

                  {!isWhiteLabelUser && (
                    <Button
                      variant='contained'
                      sx={{
                        backgroundColor: `${theme.palette.primary.main}`,
                        color: `${theme.palette.primary.contrastText}`,
                        fontSize: '14px',
                        fontWeight: 600,
                        textTransform: 'none',
                        minWidth: { xs: '100%', sm: '120px' },
                        '&:hover': { backgroundColor: '#1560bd' }
                      }}
                      onClick={() => openDialog(item.id)}
                      disabled={item.disabled || isFreeUser}
                    >
                      Add credits
                    </Button>
                  )}
                </Box>
                {/* Show warning if less than 20% credits left */}
                {item.title !== 'Intend Data Topics' && item.progress >= 80 && (
                  <Typography
                    sx={{
                      color: item.progress >= 90 ? '#ff5252' : '#ff9800',
                      fontSize: '13px',
                      fontWeight: 600,
                      backgroundColor: item.progress >= 90 ? '#ffebee' : '#fff8e1',
                      padding: '6px 10px',
                      borderRadius: '4px',
                      border: item.progress >= 90 ? '1px solid #FFA726' : '1px solid #ffe0b2',
                      mt: 1,
                      mb: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    ⚠️ You have consumed {item?.progress?.toFixed(2)}% of your credits. Please consider upgrading or adding more credits.
                  </Typography>
                )}
                <Typography
                  variant='body2'
                  sx={{ marginBottom: '10px', color: '#777', mt: { xs: 1, sm: 0 } }}
                >
                  {item.TextNote}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Add-ons Section */}
        {!(isWhiteLabelUser || isFreeUser) && (
          <Box
            sx={{
              marginTop: '24px',
              border: '1px solid #D7D9E6',
              bgcolor: theme.palette.primary.contrastText,
              borderRadius: '12px'
            }}
          >
            <Box sx={{ px: { xs: 2, sm: 4 }, py: { xs: 2, sm: 4 } }}>
              <Typography variant='h5' sx={{ fontWeight: 700, fontSize: '16px' }}>
                Add-ons
              </Typography>
              <Typography
                variant='body2'
                sx={{ mb: 4, color: '#8181B0', fontWeight: 400, fontSize: '13px' }}
              >
                Buy the Add-ons
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 2,
                  justifyContent: 'flex-start'
                }}
              >
                {addOns.map((addOn, index) => (
                  <Box
                    key={index}
                    sx={{
                      flex: '0 0 auto',
                      width: { xs: 'fit-content', sm: '325px', md: navMenuOpen ? '368px' : '433px' }
                    }}
                  >
                    <Card
                      sx={{
                        p: 2,
                        border: '1px solid #e0e0e0',
                        boxShadow: 'none',
                        borderRadius: 2,
                        height: '100%'
                      }}
                    >
                      <CardContent sx={{ padding: 0, height: '100%', width: '100%' }}>
                        <Box sx={{ width: '100%', height: '150px', borderRadius: '8px', mb: 2 }}>
                          <img
                            src={addOn.image}
                            alt={addOn.title}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'fill',
                              loading: 'lazy'
                            }}
                          />
                        </Box>
                        <Typography
                          variant='subtitle1'
                          sx={{ mb: 1, fontWeight: 600, fontSize: '14px' }}
                        >
                          {addOn.title}
                        </Typography>
                        <Typography variant='body2' sx={{ mb: 2, color: 'gray' }}>
                          {addOn.description}
                        </Typography>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: '10px'
                          }}
                        >
                          {addOn.price && (
                            <Typography
                              variant='body1'
                              sx={{
                                mb: 2,
                                fontWeight: 600,
                                bgcolor: '#E7F0FF',
                                p: 1,
                                fontSize: '13px',
                                color: `${theme.palette.primary.main}`,
                                borderRadius: '6px'
                              }}
                            >
                              {addOn.price}
                            </Typography>
                          )}
                          <Button
                            sx={{
                              height: { xs: addOn.comingSoon ? '24px' : '34px', md: addOn.comingSoon ? '24px' : '40px' },
                              width: { xs: '100%', sm: addOn.comingSoon ? '98px' : '76px' },
                              fontSize: { xs: '12px', sm: addOn.comingSoon ? '13px' : '14px' },
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                              borderRadius: '8px',
                              bgcolor: `${theme.palette.primary.main}`,
                              color: `${theme.palette.primary.contrastText}`,
                              '&:hover': {
                                bgcolor: `${theme.palette.primary.main}`
                              }
                            }}
                            variant='contained'
                            color={addOn.comingSoon ? 'secondary' : 'primary'}
                            disabled={addOn.comingSoon || !canEdit}
                            fullWidth
                            onClick={() => {
                              if (addOn.id === 'dfyAccounts') {
                                navigate('/emailaccounts/orderstatus/add', {
                                  state: { from: '/settings' }
                                })
                              } else if (
                                addOn.id === 'workspace' ||
                                addOn.id === 'additionalLinkedin' ||
                                addOn.id === 'mailboxes' ||
                                addOn.id === 'emailVerification' ||
                                addOn.id === 'aiWriter' ||
                                addOn.id === 'leadFinder'
                              ) {
                                openDialog(addOn.id)
                              } else {
                                openContactDialog(addOn.id)
                              }
                            }}
                          >
                            {addOn.buttonText}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Box>
                ))}
              </Box>
              {selectedAddon && (
                <ContactSalesDialog
                  open={dialogOpen}
                  onClose={() => setDialogOpen(false)}
                  addon={selectedAddon}
                />
              )}
            </Box>
          </Box>
        )}
      </Box>

      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '800px',
            backgroundColor: '#fff',
            borderRadius: '16px',
            boxShadow: '0px 8px 30px rgba(0, 0, 0, 0.2)',
            padding: '32px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='h6' sx={{ fontWeight: 'bold', fontSize: '18px' }}>
              {selectedAddOn?.title ? `Add ${selectedAddOn.title}` : 'Select Add-ons'}
            </Typography>
            <Box
              component='span'
              onClick={handleClose}
              sx={{
                cursor: 'pointer',
                color: '#6c757d',
                fontSize: '20px',
                '&:hover': { color: '#3F4FF8' }
              }}
            >
              &#x2715;
            </Box>
          </Box>

          {/* Subheading */}
          <Typography variant='body2' sx={{ my: 2, color: '#6c757d' }}>
            Enhance your plan with powerful add-ons to maximize efficiency and streamline your
            workflows.
          </Typography>

          {/* Billing Toggle */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              mb: 3,
              backgroundColor: '#f5f5f5',
              p: 1,
              borderRadius: '12px'
            }}
          >
            <Typography
              variant='body1'
              sx={{
                fontWeight: subscriptionType === 'monthly' ? 600 : 400,
                color: hasYearlyPlan ? '#6c757d' : (subscriptionType === 'monthly' ? '#3F4FF8' : '#6c757d'),
                cursor: hasYearlyPlan ? 'not-allowed' : 'pointer',
                opacity: hasYearlyPlan ? 0.5 : 1
              }}
              onClick={() => !hasYearlyPlan && setSubscriptionType('monthly')}
            >
              Monthly
            </Typography>
            <Box
              sx={{
                width: '48px',
                height: '24px',
                backgroundColor: '#3F4FF8',
                borderRadius: '12px',
                position: 'relative',
                cursor: hasYearlyPlan ? 'not-allowed' : 'pointer',
                opacity: hasYearlyPlan ? 0.5 : 1
              }}
              onClick={() => !hasYearlyPlan && setSubscriptionType(subscriptionType === 'monthly' ? 'yearly' : 'monthly')}
            >
              <Box
                sx={{
                  width: '20px',
                  height: '20px',
                  backgroundColor: '#fff',
                  borderRadius: '50%',
                  position: 'absolute',
                  top: '2px',
                  left: hasYearlyPlan ? '26px' : (subscriptionType === 'yearly' ? '26px' : '2px'),
                  transition: 'left 0.2s'
                }}
              />
            </Box>
            <Typography
              variant='body1'
              sx={{
                fontWeight: subscriptionType === 'yearly' ? 600 : 400,
                color: subscriptionType === 'yearly' ? '#3F4FF8' : '#6c757d',
                cursor: 'pointer'
              }}
              onClick={() => setSubscriptionType('yearly')}
            >
              Yearly
            </Typography>
          </Box>

          {/* Selected Add-on Details */}
          {selectedAddOn && selectedAddOn.id !== 'emailVerification' && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: '1px solid #3F4FF8',
                borderRadius: '12px',
                p: 3,
                mb: 2,
                backgroundColor: '#fff'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box>
                  <Typography variant='subtitle1' sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                    {selectedAddOn.title}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {selectedAddOn.description}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  type='number'
                  size='small'
                  value={accountCount}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                  onKeyDown={(e) => handleStepIncrement(e, selectedAddOn)}
                  InputProps={{
                    inputProps: { min: 0 },
                    sx: { borderRadius: '8px' }
                  }}
                  sx={{
                    width: '100px',
                    '& .MuiOutlinedInput-root': { borderColor: '#E0E0E0' }
                  }}
                />
                <Typography
                  variant='body2'
                  sx={{ fontWeight: 'bold', color: '#333', minWidth: '120px' }}
                >
                  Total: $
                  {calculateTotalPrice(
                    accountCount,
                    selectedAddOn,
                    subscriptionType,
                    selectedPlan
                  ).toFixed(2)}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Tiered Pricing Options - Moved to bottom */}
          {selectedAddOn?.id === 'emailVerification' && (
            <Box sx={{ mb: 3 }}>
              <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
                Choose credits package
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                {tiers.map((tier) => (
                  <Box
                    key={tier.credits}
                    onClick={() => handleTierSelect(tier)}
                    sx={{
                      border: '1px solid',
                      borderColor: selectedTier?.credits === tier.credits ? '#3F4FF8' : '#e0e0e0',
                      borderRadius: '12px',
                      p: 2,
                      cursor: 'pointer',
                      backgroundColor: selectedTier?.credits === tier.credits ? '#f8f9ff' : '#fff',
                      '&:hover': {
                        borderColor: '#3F4FF8'
                      }
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                                              <Typography>{tier.credits.toLocaleString()} credits</Typography>
                        <Typography sx={{ fontWeight: 600 }}>
                          ${calculateTotalPrice(tier.credits, selectedAddOn, subscriptionType, selectedPlan).toFixed(2)}
                        </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Dropdown for workspace */}
            {selectedAddOn?.id === 'workspace' && (
              <TextField
                select
                label='Select Plan'
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                sx={{
                  marginTop: '16px',
                  width: '100%'
                }}
                SelectProps={{
                  native: true
                }}
              >
                {selectedAddOn?.planName?.map((plan, index) => (
                  <option key={index} value={index}>
                    {plan}
                  </option>
                ))}
              </TextField>
            )}
          </Box>

          {/* Footer Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              variant='outlined'
              onClick={handleClose}
              sx={{
                color: '#6c757d',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                px: 3,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { borderColor: '#3F4FF8', color: '#3F4FF8' }
              }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              sx={{
                backgroundColor: '#3F4FF8',
                color: '#fff',
                textTransform: 'none',
                px: 3,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { backgroundColor: '#2C3AB8' }
              }}
              onClick={() => handleBuyAddonClick(selectedAddOn)}
              disabled={!selectedAddOn}
            >
              Add Credits & Continue
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  )
}

export default UsagePage
