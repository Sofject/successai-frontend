import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
  Typography,
  useTheme
} from '@mui/material'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon.js'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon.js'
import {
  useCreateLeadsMutation,
  useDuplicateCheckMutation
} from 'src/services/campaign-service.js'
import { useGetCustomAttributesQuery } from 'src/services/intercom-service'
import { emailRegex } from 'src/utils/util'
import { LEAD_SOURCE } from './enums/leadSource'

const ManualImport = ({ campaign, onLeadsCreate }) => {
  const theme = useTheme()
  const [manualImportText, setManualImportText] = useState('')
  const [checkDuplicates, setCheckDuplicates] = useState(true)
  const [bounceCheck, setBounceCheck] = useState(true)
  const [verifyLeads, setVerifyLeads] = useState(false)
  const [stats, setStats] = useState()
  const [leads] = useState([])
  const [open, setOpen] = useState(false)

  const [createLeads, { isLoading: isCreatingLeads }] = useCreateLeadsMutation()
  const [duplicateCheck] = useDuplicateCheckMutation()
  const [workspaceId, setWorkspaceId] = useState()
  const workspace = useSelector((state) => state.workspace)
  const userData = useSelector((state) => state.user)
  const { refetch } = useGetCustomAttributesQuery(undefined, {
    skip: userData?.isWhiteLabelUser
  })
  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])

  const handleImportEmailsClick = async () => {
    const lines = manualImportText.trim().split('\n')
    const leadsArray = []
    let name = ''
    let capitalize = ''
    for (const line of lines) {
      const [firstName, lastName, email] = line
        .trim()
        .replaceAll(/["'<>]/g, '')
        .split(' ')
        .map((v) => v.trim())
      if (!email) {
        if (firstName && !lastName) {
          if (emailRegex.test(firstName)) {
            name = firstName.split('@')[0]
            capitalize = (str) => str[0].toUpperCase() + str.slice(1)
            if (name.includes('.')) {
              let [emailFirstName, emailLastName] = name.split('.')
              emailFirstName = capitalize(emailFirstName)
              emailLastName = capitalize(emailLastName)
              leadsArray.push({
                firstName: emailFirstName,
                lastName: emailLastName,
                email: firstName
              })
            } else {
              name = capitalize(name)
              leadsArray.push({ firstName: name, lastName: '', email: firstName })
            }
          }
        } else if (firstName && lastName) {
          if (emailRegex.test(lastName)) {
            leadsArray.push({ firstName, email: lastName })
          }
        }
      } else {
        if (emailRegex.test(email)) {
          leadsArray.push({ firstName, lastName, email })
        }
      }
    }

    if (!leadsArray.length) {
      toast.error('Invalid email address')
      return false
    }

    const leads = leadsArray



    try {
      let createdLeads
      if (checkDuplicates) {
        const duplicateCheckResponse = await duplicateCheck({
          id: campaign._id,
          data: {
            leads,
            checkDuplicates,
            stats: true,
            workspaceId
          }
        }).unwrap()
        createdLeads = duplicateCheckResponse.createdLeads
        setOpen(true)
        setStats(createdLeads)
      }
      if (!checkDuplicates) {
        const { message, blockLeadsCount, globalBlockedLeadsCount, leadWorker } = await createLeads({
          id: campaign._id,
          data: {
            leads: createdLeads?.leads ?? leads,
            checkDuplicates,
            workspaceId,
            verifyLeads,
            bounceCheck,
            source: LEAD_SOURCE.MANUAL
          }
        }).unwrap()
        if (!userData?.isWhiteLabelUser) refetch()
        onLeadsCreate(true)
        const [addedLeadsPart] = message.split(' and ')

        if (!leadWorker) {
          toast.success(addedLeadsPart)
        } else {
          toast.success('Leads are being verified. This may take 5-10 minutes.', { autoClose: 6000 })
        }

        if (blockLeadsCount > 0) {
          toast.error(`${blockLeadsCount} contacts were blocked by your blocklist.`)
        }
        if (globalBlockedLeadsCount > 0) {
          toast.error(`${globalBlockedLeadsCount} bounced leads skipped.`)
        }
        setManualImportText('')
      }
    } catch (error) {
      toast.error(error.data.error.message)
    }
  }

  const leadGenerator = async () => {
    try {
      const { message, blockLeadsCount, globalBlockedLeadsCount, leadWorker } = await createLeads({
        id: campaign._id,
        data: {
          leads: stats?.leads ?? leads,
          checkDuplicates,
          verifyLeads,
          bounceCheck,
          workspaceId,
          source: LEAD_SOURCE.MANUAL
        }
      }).unwrap()
      onLeadsCreate(true)
      const [addedLeadsPart] = message.split(' and ')

      if (!leadWorker) {
        toast.success(addedLeadsPart)
      } else {
        toast.success('Leads are being verified. This may take 5-10 minutes.', { autoClose: 6000 })
      }

      if (blockLeadsCount > 0) {
        toast.error(`${blockLeadsCount} contacts were blocked by your blocklist.`)
      }
      if (globalBlockedLeadsCount > 0) {
        toast.error(`${globalBlockedLeadsCount} bounced leads skipped.`)
      }
      setManualImportText('')
    } catch (error) {
      toast.error(error.data.error.message)
    }
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          width: '100%'
        }}
      >
        <Typography
          sx={{
            fontSize: '20px',
            fontWeight: 700,
            lineHeight: '25px',
            color: `${theme.palette.primary.primaryText}`
          }}
        >
          Bulk Add Emails by Hand
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            flexDirection: 'column',
            backgroundColor: '#F2F4F6',
            p: 2,
            borderRadius: '12px',
            mt: 2,
            width: '100%'
          }}
        >
          <Typography
            sx={{
              fontSize: '14px',
              fontWeight: 500,
              lineHeight: '18px'
            }}
          >
            💡 For adding emails with associated names, use any of these formats:
          </Typography>
          <Typography
            sx={{
              width: '100%',
              fontSize: '14px',
              fontWeight: 700,
              lineHeight: '20px',
              p: 2,
              pb: 0
            }}
          >
            "John Doe" &lt;john@doe.com&gt; <br />
            "Jane Smith" jane@smith.com
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '13px',
            fontWeight: 400,
            lineHeight: '20px',
            color: '#8181B0',
            mt: 3
          }}
        >
          Input or paste email IDs - enter one email per line
        </Typography>
        <TextField
          multiline
          rows={6}
          fullWidth
          placeholder='"FirstName LastName" example@mail.com'
          variant='outlined'
          sx={{
            mt: 1,
            backgroundColor: 'white',
            '& div': { pl: 2 },
            '& div fieldset': { borderRadius: '8px', border: '1px solid #E4E4E5' },
            '& div input': {
              p: 1.3,
              px: 3,
              fontSize: '13px',
              fontWeight: 400,
              lineHeight: '16px',
              letterSpacing: '0em',
              '&::placeholder': {
                color: 'rgba(40, 40, 123, 0.5)'
              }
            }
          }}
          value={manualImportText}
          onChange={(e) => setManualImportText(e.target.value)}
        />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            mt: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Checkbox
                  icon={<OffCheckboxCustomIcon />}
                  checkedIcon={<OnCheckboxCustomIcon />}
                  checked={checkDuplicates}
                  onChange={(e, v) => setCheckDuplicates(v)}
                />
              }
              label='Remove Duplicates Across Campaigns'
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '13px',
                  fontWeight: 500,
                  lineHeight: '16px',
                  color: `${theme.palette.primary.primaryText}`
                }
              }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  icon={<OffCheckboxCustomIcon />}
                  checkedIcon={<OnCheckboxCustomIcon />}
                  checked={bounceCheck}
                  onChange={(e, value) => setBounceCheck(value)}
                />
              }
              label='Skip Bounced Leads'
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '13px',
                  fontWeight: 500,
                  lineHeight: '16px',
                  color: `${theme.palette.primary.primaryText}`
                }
              }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  icon={<OffCheckboxCustomIcon />}
                  checkedIcon={<OnCheckboxCustomIcon />}
                  checked={verifyLeads}
                  onChange={(e, value) => setVerifyLeads(value)}
                />
              }
              label='Validate Emails'
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '13px',
                  fontWeight: 500,
                  lineHeight: '16px',
                  color: `${theme.palette.primary.primaryText}`
                }
              }}
            />
          </Box>
          <Button
            variant='contained'
            disabled={!manualImportText.trim()}
            onClick={() => {
              handleImportEmailsClick()
            }}
          >
            {isCreatingLeads
              ? (
                <CircularProgress size={20} sx={{ color: 'white' }} />
                )
              : (
                  'Import Emails'
                )}
          </Button>
        </Box>
      </Box>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle sx={{ fontSize: '25px', color: '#595959', textAlign: 'center' }}>
          Are you sure?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '16px', fontWeight: '500' }}>
            This will upload{' '}
            <Typography component='span' color='blue'>
              {stats?.uploadedCount}{' '}
            </Typography>{' '}
            contacts to your campaign .{' '}
            <Typography component='span' color='blue'>
              {(stats?.emailCampaignCount ?? 0) +
                (stats?.duplicateEmailsCount ?? 0) +
                (stats?.invalidEmailCount ?? 0)}{' '}
            </Typography>{' '}
            contacts had errors.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center' }}>
          <Button
            onClick={leadGenerator}
            variant='contained'
            sx={{
              fontSize: '16px',
              borderRadius: '12px',
              px: 2.5,
              py: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: 1
            }}
          >
            {isCreatingLeads ? <CircularProgress size={20} sx={{ color: 'white' }} /> : 'Import'}
          </Button>
          <Button
            variant='outlined'
            onClick={handleClose}
            sx={{
              color: 'Black',
              fontSize: '16px',
              borderRadius: '12px',
              px: 3.2,
              py: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: 1,
              '&:hover': {
                backgroundColor: '#787878'
              }
            }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ManualImport
