import { Stack, Typography } from '@mui/material'
import { EmailListingContext, InboxHubContext } from 'src/pages/InboxHub'
import React, { useContext } from 'react'
import { OrangeButton } from './DeleteEmailThread'
import { WhiteButton } from './CreateAnEmail'
import { setActualTotalCount, useFetchCampaignEmailsQuery, useOpenedEmailMutation } from 'src/services/unibox-service'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'

function DialogMarkAsUnreadSelectedEmails ({ handleClosePopup }) {
  const dispatch = useDispatch()
  const { markedEmailIds, setmarkedEmailIds } = useContext(InboxHubContext)
  const [openEmail] = useOpenedEmailMutation()
  const { getCampaignEmailPayload } = useContext(EmailListingContext)
  const { refetch: refetchCampaignEmails } = useFetchCampaignEmailsQuery(getCampaignEmailPayload)

  async function handleClickYes () {
    if (!markedEmailIds.length) return
    const toastId = toast.loading('Please wait!')
    try {
      const promises = markedEmailIds.map(id => openEmail({ id, body: { value: false } }))
      const results = await Promise.allSettled(promises)

      let lastUnreadCount = null
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value?.data) {
          lastUnreadCount = result.value.data.unreadEmailCount
        }
      })

      if (lastUnreadCount !== null) {
        dispatch(setActualTotalCount(lastUnreadCount))
      }

      const failures = results.filter(result => result.status === 'rejected')
      if (failures.length > 0) {
        toast.error(`Failed to mark ${failures.length} emails as unread`)
      } else {
        toast.success('Email(s) marked as unread successfully!', { id: toastId })
      }
    } catch (error) {
      toast.error('Failed to mark emails as unread!', { id: toastId })
      throw error
    } finally {
      refetchCampaignEmails()
      setmarkedEmailIds([])
      handleClosePopup()
    }
  }
  function handleClickNo () {
    handleClosePopup()
  }
  return (
    <Stack gap={2}>
      <Stack width='100%' justifyContent='space-between'>
        <Typography fontWeight={700} fontSize='18px'>
          Are you sure?
        </Typography>
      </Stack>
      <Typography fontWeight={300} fontSize='18px'>
        You want to mark {markedEmailIds.length} email as unread?
      </Typography>
      <Stack width='100%' direction={{ xs: 'column', mmd: 'row' }} justifyContent='space-between' gap={2}>
        <WhiteButton onClick={handleClickNo}>No</WhiteButton>
        <OrangeButton onClick={handleClickYes}>
          Yes
        </OrangeButton>
      </Stack>
    </Stack>
  )
}

export default DialogMarkAsUnreadSelectedEmails
