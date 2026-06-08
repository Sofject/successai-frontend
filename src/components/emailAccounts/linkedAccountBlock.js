import React, { useState } from 'react'
import {
  Box,
  Chip,
  Typography,
  useTheme,
  Popover,
  Button,
  useMediaQuery,
  Grid,
  IconButton
} from '@mui/material'
import { EAMoreIcon } from 'src/assets/emailAccounts/EAMoreIcon'
import { LinkedIn, WhatsApp, Delete, DriveFileRenameOutline, Settings } from '@mui/icons-material'
import { EATotalEmailsSent } from 'src/assets/emailAccounts/EATotalEmailsSent'
import LAInvitationReqIcon from 'src/assets/emailAccounts/LAInvitationReqIcon.png'
import { EATotalWarmupSent } from 'src/assets/emailAccounts/EATotalWarmupSent'
import { LABounceIcon } from 'src/assets/emailAccounts/LABounceIcon'
import LAMessageSentIcon from 'src/assets/emailAccounts/LAMessageSentIcon.png'
import { capitalizeFirstLetter } from 'src/utils/helperFunctions'

const cardStyles = {
  width: 'calc(50% - 8px)',
  p: 2,
  borderRadius: '8px',
  backgroundColor: '#F2F4F6',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 1,
  flexGrow: 1
}

const LinkedAccountBlock = ({ account, cardName, bulkSettingsOn, canEdit = true, onDelete, deleteLoading, onReconnect, reconnectLoading, setOpenManageLinkedinLimitsModal, setSelectedAccount }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))
  const isTab = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const isCardView = cardName === 'Card view' || isMobile || isTab
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const id = open ? 'simple-popover' : undefined
  const isTableView = cardName === 'Table view' && !isMobile && !isTab
  const handleChangeAccountLimit = (account) => {
    setSelectedAccount(account)
    setOpenManageLinkedinLimitsModal(true)
    setAnchorEl(null)
  }
  const handleClick = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  return (

    <Box
      sx={{
        width: '100%',
        height: '100%',
        p: '16px',
        borderRadius: '12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
        boxShadow: '0px 12px 15px 0px #4B71970D',
        backgroundColor: '#fff',
        '&:hover': {
          boxShadow: '0px 2px 14px -1px rgba(0, 0, 0, 0.2)'
        },
        transition: 'all 0.2s ease-in-out',
        flexDirection: 'column'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          width: '100%',
          gap: { xs: '8px', md: '0px' },
          flexDirection: { xs: 'column', md: 'row' }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '6px',
            width: { xs: '100%', md: 'calc(100% - 190px)' }
          }}
        >
          {
            account?.account_type === 'LINKEDIN' && <LinkedIn sx={{ height: '40px', width: '40px', color: '#0077B5' }} />
          }
          {
            account?.account_type === 'WHATSAPP' && <WhatsApp sx={{ height: '40px', width: '40px', color: '#25D366' }} />
          }
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              width: '100%'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'flex-start',
                gap: '2px',
                width: isCardView ? '100%' : { md: '39vw', lg: '38vw', xl: '36vw' },
                overflow: 'hidden'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <Typography
                  noWrap
                  sx={{
                    ml: !bulkSettingsOn && 1,
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '18px',
                    color: `${theme.palette.primary.primaryText}`,
                    flex: 1,
                    minWidth: 0
                  }}
                >
                  {account.account_type === 'LINKEDIN'
                    ? account?.account_obj?.email
                    : account?.account_id}
                </Typography>

                {isTableView && account?.account_status !== 'OK' && (
                  <Chip
                    label='Disconnected'
                    size='small'
                    sx={{
                      fontSize: '10px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: 'red',
                      backgroundColor: '#fff',
                      borderRadius: '8px',
                      border: '1px solid #FAD7DB',
                      px: 0.5,
                      ml: 1,
                      flexShrink: 0
                    }}
                  />
                )}
              </Box>
              {account.account_type === 'LINKEDIN' && (
                <Typography
                  noWrap
                  sx={{
                    ml: !bulkSettingsOn && 1,
                    fontSize: '12px',
                    fontWeight: 400,
                    lineHeight: '18px',
                    color: '#8181B0',
                    width: '100%'
                  }}
                >
                  {`( ${account?.account_id} )`}
                </Typography>
              )}
            </Box>
          </Box>
          <IconButton
            sx={{
              display: { xs: 'inline-block', md: 'none' },
              justifyContent: 'center',
              alignItems: 'center',
              '&:hover': {
                backgroundColor: '#f2f2f2'
              },
              borderRadius: '6px',
              p: '5px'
            }}
            onClick={handleClick}
          >
            <EAMoreIcon />
          </IconButton>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            width: 'fit-content'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: { xs: 'space-between', md: 'center' },
              alignItems: 'center',
              width: { xs: '100%', md: 'fit-content' },
              borderRadius: 0.75,
              gap: '6px'
            }}
          >
            {' '}
            {account?.account_status === 'OK'
              ? <Chip
                  label='Connected'
                  sx={{
                    fontSize: '12px',
                    fontWeight: 500,
                    lineHeight: '16px',
                    color: 'green',
                    backgroundColor: '#fff',
                    borderRadius: '18px',
                    border: '1px solid lime',
                    px: 0.5,
                    py: 1,
                    width: 'fit-content'
                  }}
                  size='small'
                />
              : account?.account_status === 'CONNECTING'
                ? <Chip
                    label='Connecting'
                    sx={{
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: '#b8860b',
                      backgroundColor: '#fff',
                      borderRadius: '18px',
                      border: '1px solid yellow',
                      px: 0.5,
                      py: 1,
                      width: 'fit-content'
                    }}
                    size='small'
                  />
                : <Chip
                    label={capitalizeFirstLetter(account?.account_status)}
                    sx={{
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: 'red',
                      backgroundColor: '#fff',
                      borderRadius: '18px',
                      border: '1px solid red',
                      px: 0.5,
                      py: 1,
                      width: 'fit-content'
                    }}
                    size='small'
                  />}
            <IconButton
              sx={{
                display: { xs: 'none', md: 'flex' },
                justifyContent: 'center',
                alignItems: 'center',
                '&:hover': {
                  backgroundColor: '#f2f2f2'
                },
                borderRadius: '6px',
                p: '5px'
              }}
              onClick={handleClick}
            >
              <EAMoreIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>
      {/* ---------------------MID--------------- */}
      <>
        <Grid container spacing={1} sx={{}} />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            height: '100%',
            py: 2,
            mt: 2,
            borderTop: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <EATotalEmailsSent />
            </Box>
            <Box sx={{ ml: 1 }}>
              <Typography
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',

                  fontSize: '20px',
                  fontWeight: 700,
                  lineHeight: '25px',
                  color: theme.palette.primary.primaryText
                }}
              >
                {account?.linkedInRequestSentToday || 0}
              </Typography>
              <Typography sx={{ color: '#8181B0', fontSize: '13px', fontWeight: 400 }}>
                Linkedin Requests Sent Today
              </Typography>
            </Box>
          </Box>

        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {/* Card 1: LinkedIn Message Sent Today */}
          <Box sx={cardStyles}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <EATotalWarmupSent />
              <Typography
                sx={{ fontSize: '20px', fontWeight: 700, lineHeight: '25px', color: theme.palette.primary.primaryText }}
              >
                {account?.linkedInMessageSentToday || 0}
              </Typography>
            </Box>
            <Typography sx={{ color: '#8181B0', fontSize: '13px', fontWeight: 400 }}>
              LinkedIn Message Sent Today
            </Typography>
          </Box>

          {/* Card 2: Message Sent Past Week */}
          <Box sx={cardStyles}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <img height={20} width={20} src={LAMessageSentIcon} alt='Message Sent' />
              <Typography
                sx={{ fontSize: '20px', fontWeight: 700, lineHeight: '25px', color: theme.palette.primary.primaryText }}
              >
                {account?.linkedInMessageSentPastWeek || 0}
              </Typography>
            </Box>
            <Typography sx={{ color: '#8181B0', fontSize: '13px', fontWeight: 400 }}>
              Message Sent Past Week
            </Typography>
          </Box>

          {/* Card 3: Message Bounced Past Week */}
          <Box sx={cardStyles}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <LABounceIcon />
              <Typography
                sx={{ fontSize: '20px', fontWeight: 700, lineHeight: '25px', color: theme.palette.primary.primaryText }}
              >
                {account?.bouncedMessagePastWeek || 0}
              </Typography>
            </Box>
            <Typography sx={{ color: '#8181B0', fontSize: '13px', fontWeight: 400 }}>
              Message Bounced Past Week
            </Typography>
          </Box>

          {/* Card 4: LinkedIn Request Sent Past Week */}
          <Box sx={cardStyles}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <img height={20} width={20} src={LAInvitationReqIcon} alt='Invitation Request' />
              <Typography
                sx={{ fontSize: '20px', fontWeight: 700, lineHeight: '25px', color: theme.palette.primary.primaryText }}
              >
                {account?.linkedInRequestSentPastWeek || 0}
              </Typography>
            </Box>
            <Typography sx={{ color: '#8181B0', fontSize: '13px', fontWeight: 400 }}>
              LinkedIn Request Sent Past Week
            </Typography>
          </Box>
        </Box>

      </>

      {/* ---------------------MID--------------- */}

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: 240
          }}
        >
          {(account?.account_status !== 'OK' && account?.account_status !== 'CONNECTING' && account?.account_status !== 'FAILED') && (
            <Button
              fullWidth
              sx={{
                py: 2,
                px: 2,

                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'center',
                color: '#101828'
              }}
              onClick={() => { onReconnect(account.account_id, account.account_obj?.email); handleClose() }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                <DriveFileRenameOutline sx={{ mr: 1 }} fontSize='small' />
                Reconnect to Account
              </Box>
            </Button>
          )}
          <Button
            fullWidth
            sx={{
              py: 2,
              px: 2,
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              color: '#101828',
              '&:hover': {
                backgroundColor: '#ffd6d6'
              },
              borderRadius: 0
            }}
            onClick={() => {
              onDelete(account.account_id)
              setAnchorEl(null)
            }}
            disabled={!canEdit}
          >
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <Delete sx={{ mr: 1 }} fontSize='small' />
              Delete Account
            </Box>
          </Button>
          <Button
            fullWidth
            sx={{
              py: 2,
              px: 2,
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              color: '#101828',
              '&:hover': {
                backgroundColor: '#ffd6d6'
              },
              borderRadius: 0
            }}
            onClick={() => {
              handleChangeAccountLimit(account)
            }}
            disabled={!canEdit}
          >
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <Settings sx={{ mr: 1 }} fontSize='small' />
              Configurations
            </Box>
          </Button>
        </Box>
      </Popover>

    </Box>
  )
}

export default LinkedAccountBlock
