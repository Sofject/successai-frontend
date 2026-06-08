import {
  Box,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  Typography
} from '@mui/material'
import React, { useContext, useState } from 'react'
import { WhiteButton } from './CreateAnEmail'
import { OrangeButton } from './DeleteEmailThread'
import { useRemoveBulkLeadsMutation, useRemoveLeadsMutation } from 'src/services/leads-service'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { EmailListingContext, InboxHubContext } from 'src/pages/InboxHub'
import { useFetchCampaignEmailsQuery } from '@services/unibox-service'

export default function RemoveLead ({ handleClosePopup }) {
  const workspace = useSelector((state) => state.workspace)
  const { currentlyOpenedEmail, markedEmailIds, markedEmails } = useContext(InboxHubContext)
  const { getCampaignEmailPayload } = useContext(EmailListingContext)
  const [removeLeads, { isLoading }] = useRemoveLeadsMutation()
  const [removeBulkLeads] = useRemoveBulkLeadsMutation()
  const { refetch: refetchCampaignEmails } = useFetchCampaignEmailsQuery(getCampaignEmailPayload)
  const [options, setOptions] = useState({
    removeAllLeads: false,
    removeAllCampaigns: false,
    blockList: false
  })

  async function handleClickRemove () {
    const body = {
      email: currentlyOpenedEmail?.leads?.email,
      allDomain: options?.removeAllLeads,
      allCampaign: options?.removeAllCampaigns,
      blocklist: options?.blockList,
      workspace: workspace._id
    }
    try {
      const { message } = await removeLeads(body).unwrap()
      toast.success(message)
      refetchCampaignEmails()
      handleClosePopup()
    } catch (e) {
      toast.error(e?.data?.error?.message ?? 'Something not right')
    }
  }

  async function handleClickBulkRemove () {
    const body = {
      email: markedEmails,
      allDomain: options?.removeAllLeads,
      allCampaign: options?.removeAllCampaigns,
      blocklist: options?.blockList,
      workspace: workspace._id
    }
    try {
      const { message } = await removeBulkLeads(body).unwrap()
      toast.success(message)
      refetchCampaignEmails()
      handleClosePopup()
    } catch (e) {
      toast.error(e?.data?.error?.message ?? 'Something not right')
    }
  }
  return (
    <Stack gap={2}>
      <Stack width='100%' justifyContent='space-between'>
        <Typography fontWeight={700} fontSize='18px'>
          Where would you like to remove the lead?
        </Typography>
      </Stack>
      <Typography fontWeight={300} fontSize='18px'>
        Please select at least one option from the choices provided. Note that this action is
        permanent, and you won’t be able to go back.
      </Typography>
      <Stack gap={1}>
        <Box sx={{ width: '100%', border: '1px solid #D7D9E6', borderRadius: 2, px: 2, py: 1 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={options?.removeAllLeads}
                onChange={(e) => {
                  setOptions((prev) => ({ ...prev, removeAllLeads: e.target.checked }))
                }}
              />
              }
            label='Remove all leads from the same company (email domain)'
          />
        </Box>
        <Box sx={{ width: '100%', border: '1px solid #D7D9E6', borderRadius: 2, px: 2, py: 1 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={options?.removeAllCampaigns}
                onChange={(e) => {
                  setOptions((prev) => ({ ...prev, removeAllCampaigns: e.target.checked, removeAllLeads: e.target.checked }))
                }}
              />
              }
            label='Remove from all campaigns'
          />
        </Box>
        <Box sx={{ width: '100%', border: '1px solid #D7D9E6', borderRadius: 2, px: 2, py: 1 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={options?.blockList}
                onChange={(e) => {
                  setOptions((prev) => ({ ...prev, blockList: e.target.checked }))
                }}
              />
              }
            label='Add email to blocklist'
          />
        </Box>
      </Stack>
      <Stack width='100%' direction={{ xs: 'column', mmd: 'row' }} justifyContent='space-between' gap={2}>
        <WhiteButton onClick={handleClosePopup}>Cancel</WhiteButton>
        {isLoading
          ? (
            <CircularProgress />
            )
          : (
            <OrangeButton disabled={isLoading} onClick={markedEmailIds.length > 0 ? handleClickBulkRemove : handleClickRemove}>
              Remove lead from selections
            </OrangeButton>
            )}
      </Stack>
    </Stack>
  )
}
