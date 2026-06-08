import { useState, useEffect } from 'react'
import {
  Box,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  Drawer,
  useMediaQuery,
  useTheme
} from '@mui/material'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import CampaignAnalytics from 'src/components/campaigns/campaignAnalytics'
import CampaignLeads from 'src/components/campaigns/campaignLeads'
import CampaignSequences from 'src/components/campaigns/campaignSequences'
import CampaignSchedule from 'src/components/campaigns/campaignSchedule'
import CampaignOptions from 'src/components/campaigns/campaignOptions'
import { ArrowRight } from 'src/assets/general/ArrowRight'
import { CDAnalytics } from 'src/assets/campaignDetails/CDAnalytics'
import { CDLeads } from 'src/assets/campaignDetails/CDLeads'
import { CDSequences } from 'src/assets/campaignDetails/CDSequences'
import { CDSchedule } from 'src/assets/campaignDetails/CDSchedule'
import { CDOptions } from 'src/assets/campaignDetails/CDOptions'
import { toast } from 'react-hot-toast'
import WarningIcon from '@mui/icons-material/Warning'

import {
  useGetCampaignQuery,
  usePauseCampaignMutation,
  useResumeCampaignMutation
} from 'src/services/campaign-service'
import { CloseOutlined, WidgetsOutlined, ErrorOutlineOutlined } from '@mui/icons-material'
import { useAuth } from 'src/auth/auth'

const CampaignMenu = ({ items, setValue, value, setCampaignMenuOpen, theme }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        boxShadow: { xs: 0, md: '0px 12px 15px 0px #4B71970D' },
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '12px'
      }}
    >
      <List sx={{ width: '100%', mt: 2 }}>
        {items.map((item, i) => {
          return (
            <ListItem
              disablePadding
              key={i}
              sx={{
                px: '16px',
                pb: '16px',
                cursor: 'pointer'
              }}
              onClick={() => {
                setValue(i)
                if (setCampaignMenuOpen) {
                  setCampaignMenuOpen(false)
                }
              }}
            >
              {' '}
              <Tooltip title='' placement='right' arrow>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    backgroundColor: i === value && 'rgba(242, 244, 246, 1)',
                    px: 2,
                    borderRadius: '10px',
                    width: '100%'
                  }}
                >
                  {' '}
                  <ListItemIcon
                    sx={{
                      minWidth: 'auto',
                      color: i === value ? 'black' : 'neutral.400',
                      py: '8px'
                    }}
                  >
                    {item.icon(i === value)}
                  </ListItemIcon>{' '}
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      variant: 'caption',
                      sx: {
                        color: i === value ? `${theme?.palette.primary.main}` : `${theme.palette.primary.primaryText}`,
                        fontSize: '14px',
                        fontWeight: 700,
                        lineHeight: '18px',
                        letterSpacing: '0px',
                        textAlign: 'left',
                        ml: 1,
                        textWrap: { xs: 'wrap', md: 'nowrap' }

                      }
                    }}
                    sx={{ ml: 1, flex: 1 }}
                  />
                </Box>
              </Tooltip>
            </ListItem>
          )
        })}
      </List>
    </Box>
  )
}

const Page = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const [campaignMenuOpen, setCampaignMenuOpen] = useState(false)

  const [value, setValue] = useState(searchParams.get('sequences_id') ? 2 : 0)

  const { data: campaign, isLoading: isCampaignLoading, refetch } = useGetCampaignQuery(id)
  const [pauseCampaign] = usePauseCampaignMutation()
  const [resumeCampaign] = useResumeCampaignMutation()

  const items = [
    { label: 'Analytics', icon: (active) => <CDAnalytics color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} /> },
    { label: 'Leads', icon: (active) => <CDLeads color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} /> },
    { label: 'Sequences', icon: (active) => <CDSequences color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} /> },
    { label: 'Schedule', icon: (active) => <CDSchedule color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} /> },
    {
      label: 'Configurations',
      icon: (active) => <CDOptions color={active ? `${theme.palette.primary.main}` : `${theme.palette.primary.primaryText}`} />
    }
  ]

  useEffect(() => {
    if (!isCampaignLoading && !campaign) {
      toast.error('No campaign found.')
      navigate('/')
    }
  }, [isCampaignLoading, campaign, navigate])

  const handlePauseCampaignClick = async (id) => {
    const { message } = await pauseCampaign(id).unwrap()
    toast.success(message)
  }

  const handleResumeCampaignClick = async (id) => {
    try {
      const { message } = await resumeCampaign(id).unwrap()
      toast.success(message)
    } catch (error) {
      toast.error(error.data.error.message)
    }
  }
  const { canEdit } = useAuth()

  if (!campaign) {
    return null // Prevent further rendering if no campaign is found
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          width: '100%',
          height: '100%',
          position: 'relative'
        }}
      >
        <Box
          sx={{
            width: '96%',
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
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: { xs: 'space-between', md: 'flex-start' },
              alignItems: 'center',
              width: '100%',
              gap: '6px'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'center',
                flexWrap: 'wrap',
                width: '100%'
              }}
            >
              {' '}
              <Typography
                sx={{
                  color: `${theme.palette.primary.primaryText}`,
                  fontSize: { xs: '18px', sm: '32px', md: '32px', lg: '32px' },
                  fontWeight: 700,
                  lineHeight: '40px',
                  letterSpacing: '0px',
                  cursor: 'pointer'
                }}
                onClick={() => navigate('/campaigns')}
              >
                Campaigns
              </Typography>
              <Box
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    mr: 0.5
                  }}
                >
                  {' '}
                  <ArrowRight />
                </Box>

                <Typography
                  sx={{
                    fontSize: { xs: '14px', sm: '20px' },
                    fontWight: 600,
                    lineHeight: '25px',
                    letterSpacing: '0px',
                    color: '#8181B0',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    setValue(0)
                  }}
                >
                  {campaign?.name}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    mr: 0.5
                  }}
                >
                  {' '}
                  <ArrowRight />
                </Box>

                <Typography
                  sx={{
                    color: '#8181B0',
                    fontSize: { xs: '14px', sm: '20px' },
                    fontWight: 700,
                    lineHeight: '25px',
                    letterSpacing: '0px'
                  }}
                >
                  {items[value].label}
                </Typography>
                {campaign?.status === 'error' && (
                  <Tooltip
                    title={campaign?.errorMsg || 'Campaign has errors that need attention'}
                    placement='top'
                    arrow
                  >
                    <ErrorOutlineOutlined
                      color='error'
                      style={{
                        marginLeft: 8
                      }}
                    />
                  </Tooltip>
                )}
                {campaign?.status === 'exhausted' && (
                  <Tooltip
                    title={campaign?.errorMsg || 'Daily sending limits reached'}
                    placement='top'
                    arrow
                  >
                    <WarningIcon
                      color='warning'
                      style={{
                        marginLeft: 8
                      }}
                    />
                  </Tooltip>
                )}
              </Box>
            </Box>
            <Box
              sx={{
                display: { xs: 'flex', md: 'none' },
                justifyContent: 'flex-end',
                alignItems: 'center',
                width: '100%'
              }}
            >
              <IconButton
                onClick={() => setCampaignMenuOpen(true)}
                sx={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  color: theme.palette.primary.contrastText,
                  backgroundColor: theme.palette.primary.main
                }}
              >
                <WidgetsOutlined />
              </IconButton>
            </Box>
          </Box>

          <Box sx={{
            display: 'flex',
            width: '100%',
            height: 'full',
            mt: '1rem',
            gap: '1rem'
          }}
          >
            <Drawer
              open={isMobile ? campaignMenuOpen : false}
              variant='temporary'
              onClose={() => setCampaignMenuOpen(false)}
              sx={{
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: { sm: '300px', xs: '100%' }
                }
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  zIndex: 1
                }}
              >
                <IconButton onClick={() => setCampaignMenuOpen(false)}>
                  <CloseOutlined />
                </IconButton>
              </Box>
              <CampaignMenu
                items={items}
                setValue={setValue}
                value={value}
                setCampaignMenuOpen={setCampaignMenuOpen}
                theme={theme}
              />
            </Drawer>
            <Box sx={{
              width: 'fit-content',
              display: { xs: 'none', md: 'block' }
            }}
            >
              <CampaignMenu items={items} setValue={setValue} value={value} theme={theme} />
            </Box>
            <Box sx={{
              maxWidth: '100%',
              overflow: 'hidden',
              flexGrow: 1
            }}
            >
              {isCampaignLoading
                ? (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      mt: 10

                    }}
                  >
                    <CircularProgress size={25} thickness={5} />
                    <Typography sx={{ fontSize: '16px', fontWeight: 600, color: `${theme.palette.primary.main}`, ml: 2 }}>
                      Loading...
                    </Typography>
                  </Box>
                  )
                : value === 0
                  ? (
                    <CampaignAnalytics
                      campaign={campaign}
                      handlePause={handlePauseCampaignClick}
                      handleResume={handleResumeCampaignClick}
                      refetch={refetch}
                      canEdit={canEdit}
                    />
                    )
                  : value === 1
                    ? (
                      <CampaignLeads campaign={campaign} canEdit={canEdit} />
                      )
                    : value === 2
                      ? (
                        <CampaignSequences campaign={campaign} canEdit={canEdit} />
                        )
                      : value === 3
                        ? (
                          <CampaignSchedule campaign={campaign} canEdit={canEdit} />
                          )
                        : value === 4
                          ? (
                            <CampaignOptions campaign={campaign} canEdit={canEdit} />
                            )
                          : null}
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  )
}

export default Page
