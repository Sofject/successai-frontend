import React, { useEffect } from 'react'
import {
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  Typography,
  IconButton,
  Box, FormControl, InputLabel, CircularProgress, MenuItem, Select, useTheme, Chip
} from '@mui/material'
import { alpha } from '@mui/material/styles'

import InfoIcon from '@mui/icons-material/Info'
import CloseIcon from '@mui/icons-material/Close'
import { useGetListsQuery } from 'src/services/lists-service.js'
import { useSelector } from 'react-redux'

const ExportCsvDialog = ({ openDialog, handleCloseDialog, handleDownloadCsvClick, verifyLeads, setVerifyLeads, list, setListId, listId, listReq, selectedList, alignment = 'People', isFromListPage = false }) => {
  const theme = useTheme()

  useEffect(() => {
    if (!openDialog) {
      setListId(isFromListPage ? '' : [])
    }
  }, [openDialog, setListId, isFromListPage])

  const handleChange = (event, value) => {
    const boolValue = value === 'true'
    setVerifyLeads(boolValue)
  }

  const handleClose = () => {
    setListId(isFromListPage ? '' : [])
    handleCloseDialog()
  }

  const handleListChange = (event) => {
    const value = event.target.value
    if (isFromListPage) {
      setListId(value)
    } else {
      setListId(value)
    }
  }

  const currentWorkspace = useSelector((state) => state.workspace)
  const { data: lists } = useGetListsQuery({
    workspaceId: currentWorkspace?._id,
    masterList: 'false',
    alignment
  })
  const isLoadingLists = false

  return (
    <Box
      open={openDialog}
      onClose={handleClose}
      fullWidth
      sx={{
        border: '1px solid #E4E4E5',
        borderRadius: '8px',
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: '12px', sm: '16px' },
        padding: { xs: '12px', sm: '16px' },
        minWidth: { xs: '100%', sm: '503px' },
        maxWidth: '503px'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
        <Typography sx={{ fontSize: { xs: '13px', sm: '14px' }, fontWeight: 700 }}>
          {!list
            ? 'Export as CSV'
            : isFromListPage
              ? 'Add to List'
              : 'Add to List(s)'}
        </Typography>
        <IconButton
          aria-label='close'
          onClick={handleClose}
          sx={{ height: '20px', width: '20px' }}
        >
          <CloseIcon sx={{ color: '#101010' }} />
        </IconButton>
      </Box>
      {(alignment === 'People') && (
        <>
          <Typography sx={{ fontSize: { xs: '12px', sm: '13px' }, fontWeight: 500 }}>
            {!listReq ? 'Would you like to validate the email addresses?' : 'Please select the list'}
          </Typography>

          {!listReq
            ? (
              <RadioGroup
                value={verifyLeads.toString()}
                onChange={handleChange}
                sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: { xs: 1, sm: 0 } }}
              >
                <FormControlLabel
                  value='true'
                  control={<Radio />}
                  label='Yes'
                  sx={{
                    border: '1px solid #D7D9E6',
                    height: { xs: '40px', sm: '45px' },
                    borderRadius: '8px',
                    mb: 1,
                    width: { xs: 'calc(50% - 4px)', sm: '48%' },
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
                  control={<Radio />}
                  label='No'
                  sx={{
                    height: { xs: '40px', sm: '45px' },
                    border: '1px solid #D7D9E6',
                    borderRadius: '8px',
                    width: { xs: 'calc(50% - 4px)', sm: '48%' },
                    margin: 0,
                    padding: { xs: '8px 12px', sm: '8px 16px' },
                    '& .MuiFormControlLabel-label': {
                      fontSize: { xs: '13px', sm: '14px' },
                      fontWeight: 500
                    }
                  }}
                />
              </RadioGroup>
              )
            : <></>}
        </>
      )}
      {list
        ? (
          <FormControl fullWidth sx={{ mt: { xs: 1, sm: 2 } }}>
            <InputLabel
              id='select-list-label'
              sx={{
                fontSize: { xs: '13px', sm: '14px' },
                fontWeight: 700,
                lineHeight: '18px',
                letterSpacing: '0px',
                color: alpha(theme.palette.primary.main, 0.8)
              }}
            >
              Select List
            </InputLabel>
            <Select
              labelId='select-list-label'
              multiple={!isFromListPage} // Multiple only when not from list page
              value={listId || (isFromListPage ? '' : [])}
              onChange={handleListChange}
              label='Select List'
              renderValue={(selected) => {
                if (isFromListPage) {
                  // Single selection display
                  if (!selected) {
                    return <span style={{ color: '#aaa' }}>Select a list</span>
                  }
                  const listObj = lists?.docs?.find((l) => l._id === selected)
                  return listObj ? listObj.name : 'Unknown List'
                } else {
                  if (!selected || selected.length === 0) {
                    return <span style={{ color: '#aaa' }}>Select one or more lists</span>
                  }
                  return (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((id) => {
                        const listObj = lists?.docs?.find((l) => l._id === id)
                        if (!listObj) return null
                        return (
                          <Chip
                            key={id}
                            label={listObj.name}
                            onDelete={(e) => {
                              e.stopPropagation()
                              e.preventDefault()
                              setListId(listId.filter((lid) => lid !== id))
                            }}
                            deleteIcon={
                              <CloseIcon
                                fontSize='small'
                                onMouseDown={e => {
                                  e.stopPropagation()
                                  e.preventDefault()
                                }}
                              />
                            }
                            size='small'
                            sx={{
                              background: '#E6F0FF',
                              fontWeight: 500,
                              fontSize: '14px',
                              borderRadius: '43px',
                              border: '1px solid #3F4FF836',
                              color: 'black',
                              '& .MuiChip-deleteIcon': {
                                color: 'black',
                                background: 'none',
                                borderRadius: 0,
                                marginRight: '4px'
                              }
                            }}
                          />
                        )
                      })}
                    </Box>
                  )
                }
              }}
              sx={{
                backgroundColor: 'white',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderRadius: '8px',
                  border: '1px solid #E4E4E5'
                },
                '& .MuiSelect-select': {
                  py: 2,
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '16px',
                  letterSpacing: '0em'
                }
              }}
            >
              {
                isLoadingLists
                  ? (
                    <MenuItem disabled>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={20} />
                        Loading lists...
                      </Box>
                    </MenuItem>
                    )
                  : lists?.docs?.length > 0
                    ? (
                        lists.docs.filter((list) => {
                          if (!selectedList) return !list.masterLists
                          return list._id !== selectedList && !list.masterLists
                        }).map((list) => (
                          <MenuItem
                            key={list._id}
                            value={list._id}
                            sx={{
                              fontSize: '13px',
                              fontWeight: 500,
                              lineHeight: '16px',
                              color: alpha(theme.palette.primary.main, 0.8)
                            }}
                          >
                            {list.name}
                          </MenuItem>
                        ))
                      )
                    : (
                      <MenuItem disabled>No lists available</MenuItem>
                      )
              }
            </Select>
          </FormControl>
          )
        : <></>}
      {!listReq
        ? (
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
          )
        : <></>}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: { xs: 1, sm: 2 } }}>
        <Button
          onClick={handleClose}
          variant='outlined'
          sx={{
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
          onClick={handleDownloadCsvClick}
          variant='contained'
          disabled={list && !listId}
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
        >
          <Typography sx={{
            fontSize: { xs: '13px', sm: '14px' },
            fontWeight: 600
          }}
          >
            {!list
              ? 'Export leads'
              : isFromListPage
                ? 'Add to List'
                : 'Add to List(s)'}
          </Typography>
        </Button>
      </Box>
    </Box>
  )
}

export default ExportCsvDialog
