import React, { useContext, useState } from 'react'
import { Chip, Box, Stack, Typography, styled, CircularProgress, Tooltip } from '@mui/material'
import { BlueButton, WhiteButton } from './CreateAnEmail'
import { ChevronDownIcon, ForwardEmailIcon } from 'src/assets/inboxHub/InboxHubIcons'
import { useSendForwardMailMutation } from 'src/services/unibox-service'
import toast from 'react-hot-toast'
import { InboxHubContext } from 'src/pages/InboxHub'

export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const StyledChip = styled(Chip)(() => ({
  border: '1px solid #3F4FF836',
  backgroundColor: '#E6F0FF',
  borderRadius: 30
}))

const ForwardEmail = ({ handleClosePopup }) => {
  const { currentlyOpenedEmail, mailReplies, selectedMainFilter } = useContext(InboxHubContext)
  const leadName = `${currentlyOpenedEmail?.leads?.firstName ?? ''} ${currentlyOpenedEmail?.leads?.lastName ?? ''
    }`
  const [sendForward, { isLoading }] = useSendForwardMailMutation()
  const [emailAddress, setEmailAddress] = useState('')

  const [selectedOptionsEmail, setSelectedOptionsEmail] = useState([])

  const handleRemoveChipEmail = (indexToRemove) => {
    selectedOptionsEmail.splice(indexToRemove, 1)
    setSelectedOptionsEmail([...selectedOptionsEmail])
  }
  const sentTabBody = {
    body: currentlyOpenedEmail?.campaign_email_id?.body,
    campaign_id: currentlyOpenedEmail?.campaign_email_id?.campaign_id,
    createdAt: currentlyOpenedEmail?.campaign_email_id?.createdAt,
    email_clicked: currentlyOpenedEmail?.campaign_email_id?.email_clicked,
    email_opened: currentlyOpenedEmail?.campaign_email_id?.email_opened,
    forwardEmail: selectedOptionsEmail,
    from: currentlyOpenedEmail?.campaign_email_id?.from,
    fromAccount: currentlyOpenedEmail?.fromAccount,
    label: currentlyOpenedEmail?.campaign_email_id?.label,
    lead_id: currentlyOpenedEmail?.lead_id,
    leads: currentlyOpenedEmail?.leads,
    mailReplies,
    message_id: currentlyOpenedEmail?.campaign_email_id?.message_id,
    portal_email_opened: currentlyOpenedEmail?.campaign_email_id?.portal_email_opened,
    sequenceStep: currentlyOpenedEmail?.campaign_email_id?.sequenceStep,
    sequence_id: currentlyOpenedEmail?.campaign_email_id?.sequence_id,
    subject: currentlyOpenedEmail?.campaign_email_id?.subject,
    unique_id: currentlyOpenedEmail?.campaign_email_id?.unique_id,
    _id: currentlyOpenedEmail?.campaign_email_id?._id
  }

  async function handleClickForward () {
    try {
      const { message } = await sendForward({
        body: selectedMainFilter !== 'sent'
          ? {
              ...currentlyOpenedEmail,
              forwardEmail: selectedOptionsEmail
            }
          : sentTabBody
      }).unwrap()
      toast.success(message)
    } catch (e) {
      toast.error(e?.data?.error?.message ?? 'Something not right')
    }
  }

  function handleEnterKeyDown (e) {
    if (e.key === 'Enter' && emailAddress.length && emailRegex.test(emailAddress)) {
      setSelectedOptionsEmail([...selectedOptionsEmail, emailAddress])
      setEmailAddress('')
    }
  }

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Stack width='100%' justifyContent='space-between' mb={3}>
        <Typography fontWeight={700} fontSize='18px'>
          Forward {leadName}'s email
        </Typography>
      </Stack>
      <Stack gap={3}>
        <Stack gap={1}>
          <Typography fontWeight={500}>Recipient Emails:</Typography>
          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              border: '1px solid #ccc',
              borderRadius: 2,
              padding: '3px',
              cursor: 'pointer',
              minHeight: '3rem'
            }}
          >
            {selectedOptionsEmail.map((option, i) => (
              <StyledChip
                key={option}
                label={option}
                onDelete={() => handleRemoveChipEmail(i)}
                sx={{ margin: '2px' }}
              />
            ))}
            <input
              style={{
                height: '100%',
                outline: 'none',
                fontSize: '1rem',
                border: 'none',
                width: '100%'
              }}
              placeholder='Type email and press enter'
              value={emailAddress}
              onChange={(e) => {
                setEmailAddress(e.target.value)
              }}
              onKeyDown={handleEnterKeyDown}
            />
            {/* <div
              style={{
                position: 'absolute',
                right: '2px',
                transform: 'rotate(180deg) translate(0, 15%)'
              }}
            >
              <ChevronDownIcon />
            </div> */}
          </Box>
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent='flex-end' gap={2}>
          <WhiteButton onClick={handleClosePopup}>Cancel</WhiteButton>
          {isLoading
            ? (
              <CircularProgress />
              )
            : (
                selectedOptionsEmail.length < 1
                  ? (
                    <Tooltip
                      title='Enter email and press Enter'
                      arrow
                      placement='top'
                      PopperProps={{
                        sx: {
                          '& .MuiTooltip-tooltip': {
                            backgroundColor: '#4B71F7',
                            color: '#fff',
                            fontSize: '12px',
                            padding: '6px 12px',
                            borderRadius: '6px'
                          },
                          '& .MuiTooltip-arrow': {
                            color: '#4B71F7'
                          }
                        }
                      }}
                    >
                      <Box sx={{
                        backgroundColor: 'transparent',
                        fontWeight: '700',
                        textAlign: 'left',
                        boxShadow: '0px 12px 15px 0px rgba(75, 113, 151, 0.05)',
                        cursor: 'not-allowed',
                        opacity: 0.7,
                        transition: 'all 0.3s',
                        '&:hover': {
                          backgroundColor: 'rgba(255, 255, 255, 0.5)'
                        }
                      }}
                      >
                        <WhiteButton disabled onClick={handleClickForward}>Forward</WhiteButton>
                      </Box>
                    </Tooltip>
                    )
                  : (
                    <BlueButton
                      disabled={isLoading}
                      startIcon={<ForwardEmailIcon />}
                      onClick={handleClickForward}
                    >
                      Forward {selectedOptionsEmail.length} Email
                    </BlueButton>
                    )
              )}
        </Stack>
      </Stack>
    </Box>
  )
}

export default ForwardEmail
