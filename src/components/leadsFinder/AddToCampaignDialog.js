import React, { useEffect } from 'react'

import {
  Autocomplete,
  IconButton,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Checkbox,

  Box,
  Typography,
  Stack,
  TextField
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import InfoIcon from '@mui/icons-material/Info';
import { useTheme } from '@emotion/react'

import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { OnRadioCustomIcon } from 'src/assets/general/OnRadioCustomIcon'
import { OfRadioCustomIcon } from 'src/assets/general/OfRadioCustomIcon'

const AddToCampaignDialog = ({
  open,
  onClose,
  dailogType,
  campaignsList,
  selectedCampaign,
  setSelectedCampaign,
  handleAddToCampaignDialogSave,
  verifyLeads,
  setVerifyLeads,
  setLeadDuplicate,
  leadDuplicate
}) => {
  const theme = useTheme()


  const handleCampaignChange = (event, newValue) => {
    setSelectedCampaign(newValue)
  }

  useEffect(() => {
  }, [selectedCampaign])

  const handleChange = (event, value) => {
    // Convert string 'true'/'false' to boolean
    const boolValue = value === 'true'
    setVerifyLeads(boolValue)
  }
  return (
    <Box
      open={open}
      onClose={onClose}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        padding: { xs: '8px 12px 15px 12px', sm: '8px 16px 15px 16px' },
        width: { xs: '100%', sm: '503px' },
        maxWidth: '503px'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', pt: 2 }}>
        <Typography sx={{ fontSize: { xs: '13px', sm: '14px' }, fontWeight: 700 }}>
          {dailogType === 'list' ? 'Add to List' : 'Add to campaign(s)'}
        </Typography>
        <IconButton
          aria-label='close'
          onClick={onClose}
          sx={{ height: '20px', width: '20px' }}
        >
          <CloseIcon sx={{ color: '#101010' }} />
        </IconButton>
      </Box>

      <Stack spacing={{ xs: '12px', sm: '16px' }}>
        {/* Campaign Selection */}
        <Autocomplete
          // multiple
          freeSolo
          id='checkboxes-tags-demo'
          options={campaignsList}
          value={selectedCampaign}
          getOptionLabel={(option) => option?.name}
          onChange={handleCampaignChange}
          renderOption={(props, option) => (
            <li
              style={{
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'center',
                px: 0
              }}
              {...props}
            >
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 500,
                  color: `${theme.palette.primary.primary}`
                }}
              >
                {option?.name}
              </Typography>
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label={dailogType === 'list' ? 'Select List' : 'Select Campaign'}
              variant='outlined'
              sx={{
                backgroundColor: 'white',
                '& div': { pl: 0.3 },
                '& div fieldset': { borderRadius: '8px', border: '1px solid #D7D9E6' },
                '& div input': {
                  fontSize: '13px',
                  fontWeight: 400,
                  '&::placeholder': {
                    color: `${theme.palette.primary.main}`
                  }
                },
                '& label': {
                  fontSize: '14px',
                  fontWeight: 500,
                  color: `${theme.palette.primary.main}`
                }
              }}
              name='location'
            />
          )}
          sx={{ width: '100%' }}
        />

        {/* Email Validation */}
        <FormControl>
          <FormLabel sx={{
            fontSize: { xs: '12px', sm: '13px' },
            fontWeight: 500,
            color: '#101010',
            '&.Mui-focused': {
              color: '#101010'
            }
          }}
          >Would you like to validate the email addresses?
          </FormLabel>
          <RadioGroup
            row
            value={verifyLeads.toString()} // Convert boolean to string for RadioGroup
            onChange={handleChange}
          >
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: { xs: 1, sm: 2 }, width: '100%', mt: '1rem' }}>
              <FormControlLabel
                value='true'
                control={<Radio icon={<OfRadioCustomIcon />} checkedIcon={<OnRadioCustomIcon />} />}
                label='Yes'
                sx={{
                  border: '1px solid #D7D9E6',
                  height: { xs: '40px', sm: '45px' },
                  borderRadius: '8px',
                  margin: 0,
                  padding: { xs: '8px 12px', sm: '8px 16px' },

                  '& .MuiFormControlLabel-label': {
                    fontSize: { xs: '13px', sm: '14px' },
                    fontWeight: 500
                  }
                }}
              />
              <FormControlLabel
                value='false'
                control={<Radio icon={<OfRadioCustomIcon />} checkedIcon={<OnRadioCustomIcon />} />}
                label='No'
                sx={{
                  border: '1px solid #D7D9E6',
                  height: { xs: '40px', sm: '45px' },
                  borderRadius: '8px',
                  margin: 0,
                  padding: { xs: '8px 12px', sm: '8px 16px' },

                  '& .MuiFormControlLabel-label': {
                    fontSize: { xs: '13px', sm: '14px' },
                    fontWeight: 500
                  }
                }}
              />
            </Box>
          </RadioGroup>
        </FormControl>

        {/* Status Selection */}
        {/* {
          verifyLeads && (
            <FormControl>
              <FormLabel sx={{
                fontSize: '13px',
                fontWeight: 500,
                color: '#101010',
                '&.Mui-focused': {
                  color: '#101010'
                }
              }}
              >
                Which statuses would you like to automatically enroll into your campaign(s)?
              </FormLabel>
              <Stack spacing='8px'>
                {statuses.map((status) => (
                  <StatusButton
                    key={status.id}
                    selected={selectedStatuses.includes(status.id)}
                    onClick={() => handleStatusToggle(status.id)}
                    variant='outlined'
                    sx={{
                      maxHeight: '45px',
                      mt: '0.5rem',
                      border: '1px solid #D7D9E6',
                      borderRadius: '8px'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Checkbox
                        icon={<OffCheckboxCustomIcon />}
                        checkedIcon={<OnCheckboxCustomIcon />}
                        checked={selectedStatuses.includes(status.id)}
                        sx={{ p: 0, mr: '0.5rem' }}
                      />
                      {status.icon}
                      <Chip
                        label={status.label}
                        sx={{
                          height: '24px',
                          backgroundColor: status.color,
                          border: `1px solid ${status.borderColor}`,
                          borderRadius: '42px',
                          '& .MuiChip-label': {
                            fontSize: '13px',
                            fontWeight: 600,
                            color: status.textColor,
                            textTransform: 'capitalize'
                          }
                        }}
                      />
                    </Box>
                  </StatusButton>
                ))}
              </Stack>
            </FormControl>
          )
        } */}
        {dailogType === 'campaign' && <FormControlLabel
          control={
            <Checkbox
              icon={<OffCheckboxCustomIcon />}
              checkedIcon={<OnCheckboxCustomIcon />}
              checked={leadDuplicate}
              onChange={(e, value) => setLeadDuplicate(value)}
            />
          }
          label='Check for duplicates across all campaigns'
          sx={{
            '& .MuiFormControlLabel-label': {
              fontSize: { xs: '12px', sm: '13px' },
              fontWeight: 500,
              lineHeight: '16px'
            },
            mt: 2
          }}
        />}
      </Stack>

      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        padding: { xs: '10px 12px', sm: '12px 16px' },
        backgroundColor: '#f0f7ff',
        borderRadius: '4px',
        marginTop: { xs: '12px', sm: '16px' },
        marginBottom: { xs: '12px', sm: '16px' }
      }}
      >
        <InfoIcon sx={{ color: '#1976d2', marginRight: '8px', fontSize: { xs: '20px', sm: '24px' } }} />
        <Typography sx={{ fontSize: { xs: '12px', sm: '14px' } }}>
          Leads you've already downloaded <span style={{ color: '#d32f2f', fontWeight: 600 }}>won't be included</span> in your new downloads. You'll find them in the "Saved" tab.
        </Typography>
      </Box>

      {/* Buttons  */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: { xs: 1, sm: 2 } }}>
        <Button
          variant='outlined' onClick={onClose} sx={{
            height: { xs: '44px', sm: '48px' },
            width: { xs: '70px', sm: '76px' },
            minWidth: { xs: '70px', sm: '76px' },
            border: '1px solid #E4E4E5',
            borderRadius: '12px'
          }}
        >
          <Typography sx={{
            fontSize: { xs: '13px', sm: '14px' },
            fontWeight: 600,
            color: '#101010'
          }}
          >Cancel
          </Typography>
        </Button>
        <Button
          onClick={handleAddToCampaignDialogSave}
          variant='contained'
          sx={{
            height: { xs: '44px', sm: '48px' },
            width: { xs: 'auto', sm: '208px' },
            minWidth: { xs: '150px', sm: '208px' },
            flex: { xs: 1, sm: 'none' },
            borderRadius: '12px',
            backgroundColor: `${theme.palette.primary.main}`,
            '&:hover': {
              backgroundColor: `${theme.palette.primary.dark}`
            }
          }}
          disabled={selectedCampaign === null}
        >
          <Typography sx={{
            fontSize: { xs: '13px', sm: '14px' },
            fontWeight: 600
          }}
          >
            {dailogType === 'list' ? ' Add to List' : 'Add leads'}
          </Typography>
        </Button>
      </Box>

    </Box>
  )
}

export default AddToCampaignDialog
