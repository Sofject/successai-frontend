import React, { useState, useEffect } from 'react'
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  ListSubheader,
  TextField,
  InputAdornment,
  IconButton
} from '@mui/material'
import { renderLabelWithIcon } from 'src/pages/statusLabelSelect'

const DropdownWithUserLabel = ({ user, labels, labelId, onUpdateComplete }) => {
  const [labelChangeSelectedOption, setLabelChangeSelectedOption] = useState('')
  const [searchQuery, setSearchQuery] = useState('') // State for search query
  const [filteredLabels, setFilteredLabels] = useState(labels) // State for filtered labels
  const [hasSetDefault, setHasSetDefault] = useState(false)

  useEffect(() => {
    if (!hasSetDefault && labels?.length) {
      let selectedLabel = null

      if (labelId) {
        selectedLabel = labels.find((label) => label._id === labelId)
      }

      if (!selectedLabel) {
        selectedLabel = labels.find((label) => label.name === 'Lead')
      }

      if (selectedLabel) {
        setLabelChangeSelectedOption(selectedLabel._id)
        onUpdateComplete(selectedLabel._id)
        setHasSetDefault(true)
      }
    }
  }, [labels, labelId, hasSetDefault])

  // Update the filtered labels whenever the search query or labels change
  useEffect(() => {
    const filtered = labels.filter((label) =>
      label.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    setFilteredLabels(filtered)
  }, [searchQuery, labels])

  const handleLabelChange = (event) => {
    const selectedValue = event.target.value
    setLabelChangeSelectedOption(selectedValue)

    // Call the onUpdateComplete function with the new value
    onUpdateComplete(selectedValue)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%'
      }}
    >
      <FormControl
        fullWidth
        sx={{
          ml: 0
        }}
      >
        <Select
          size='small'
          value={labelChangeSelectedOption}
          onChange={handleLabelChange}
          sx={{
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: '18px',
            color: '#28287B',
            '& .MuiOutlinedInput-input': {
              py: 0.5
            }
          }}
          MenuProps={{
            autoFocus: false,
            PaperProps: {
              sx: {
                display: 'flex',
                flexDirection: 'column',
                height: '400px',
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                  width: '14px'
                },
                '&::-webkit-scrollbar-track': {
                  borderRadius: '60px'
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#E4E4E5',
                  borderRadius: '10px',
                  border: '4px solid rgba(0, 0, 0, 0)',
                  backgroundClip: 'padding-box'
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  backgroundColor: '#d5d5d5'
                }
              }
            }
          }}
          labelId='search-select-label'
          id='search-select'
        >
          <ListSubheader sx={{ px: 1 }}>
            <TextField
              placeholder='Search by status'
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <IconButton sx={{ width: 32, height: 32 }}>
                      <span style={{ color: 'rgba(40, 40, 123, 0.5)' }}>🔍</span>
                    </IconButton>
                  </InputAdornment>
                )
              }}
              variant='outlined'
              sx={{
                width: '100%',
                height: 40,
                backgroundColor: 'white',
                '& div': { pl: 0.3 },
                '& div fieldset': {
                  borderRadius: '8px',
                  border: '1px solid #E4E4E5'
                },
                '& div input': {
                  py: 1.3,
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '16px',
                  letterSpacing: '0em',
                  '&::placeholder': {
                    color: 'rgba(40, 40, 123, 0.5)'
                  }
                },
                mb: 1
              }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} // Update search query
              onKeyDown={(e) => {
                if (e.key !== 'Escape') {
                  e.stopPropagation()
                }
              }}
            />
          </ListSubheader>
          {filteredLabels.map((label) => (
            <MenuItem key={label._id} value={label._id} sx={{ mx: 1, borderRadius: '8px' }}>
              {renderLabelWithIcon(label)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  )
}

export default DropdownWithUserLabel
