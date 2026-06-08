import React, { useState, useEffect } from 'react'
import {
  Paper,
  Typography,
  Button,
  Checkbox,
  InputBase,
  Box,
  Chip
} from '@mui/material'
import { KeyboardArrowDown, KeyboardArrowUp, Close } from '@mui/icons-material'
import { useSuggestions } from 'src/hooks/useSuggestions'
import { FilterDropdown } from '../filterComponents'
import { Location } from 'src/icons/location'
import { useTheme } from '@emotion/react'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'

const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

const formatSuggestionToLocation = (suggestion, index) => ({
  id: `location-${index}`,
  value: suggestion,
  label: suggestion,
  type: 'geo'
})

const LocationFilter = ({ type, handleFilterChange, clearLocation, setClearLocation, value, isOpen, onToggle, fieldPrefix = '' }) => {
  const theme = useTheme()
  const { suggestions, isLoading, fetchSuggestions, fetchDependentSuggestions } = useSuggestions('location')
  const [dependentSuggestions, setDependentSuggestions] = useState([])

  const [isMainDropdownOpen, setIsMainDropdownOpen] = useState(false)
  const [isExcludeDropdownOpen, setIsExcludeDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [excludeSearchQuery, setExcludeSearchQuery] = useState('')
  const [selectedLocations, setSelectedLocations] = useState(() => {
    const { geo = [] } = value
    return geo.map((item, index) => formatSuggestionToLocation(item, index))
  })

  const [excludedLocations, setExcludedLocations] = useState(() => {
    const { excludeGeo = [] } = value
    return excludeGeo.map((item, index) => formatSuggestionToLocation(item, index))
  })
  const [km] = useState(0)
  const [isInputExcludeBoxOpen, setIsInputExcludeBoxOpen] = useState(false)
  const [selectedCount, setSelectedCount] = useState(1)
  const [excludedCount, setExcludedCount] = useState(1)

  const suggestionOptions = suggestions.map((suggestion, index) =>
    formatSuggestionToLocation(suggestion, index)
  )

  const filteredOptions = suggestionOptions.filter(
    (option) => !excludedLocations.find((loc) => loc.value === option.value)
  )

  useEffect(() => {
    const {
      [`${fieldPrefix}geo`]: geo = [],
      [`${fieldPrefix}excludeGeo`]: excludeGeo = []
    } = value

    setSelectedLocations(geo.map((item, index) => formatSuggestionToLocation(item, index)))
    setExcludedLocations(excludeGeo.map((item, index) => formatSuggestionToLocation(item, index)))
  }, [value])

  useEffect(() => {
    if (km > 0) {
      const updatedLocations = selectedLocations.map((location) => {
        if (location.type === 'city') {
          return {
            ...location,
            value: `${location.value}::~${km}km`
          }
        }
        return location
      })
      setSelectedLocations(updatedLocations)
    }
  }, [km])

  useEffect(() => {
    const fetchDependentOptions = async () => {
      if (selectedLocations.length === 0) {
        setDependentSuggestions([])
        return
      }

      let allDependentSuggestions = []

      for (const location of selectedLocations) {
        try {
          const suggestions = await fetchDependentSuggestions(location.value)
          if (suggestions && suggestions.length > 0) {
            const formattedSuggestions = suggestions.map((suggestion, index) => ({
              id: `${location.value}-${index}`,
              value: suggestion,
              label: suggestion,
              type: 'region',
              parentCountry: location.value
            }))
            allDependentSuggestions = [...allDependentSuggestions, ...formattedSuggestions]
          }
        } catch (error) {
        }
      }

      setDependentSuggestions(allDependentSuggestions)
    }

    fetchDependentOptions()
  }, [selectedLocations])

  const excludeOptionsToUse = dependentSuggestions.length > 0 ? dependentSuggestions : suggestionOptions

  const filteredExcludeOptions = excludeOptionsToUse.filter(
    (option) =>
      option.label.toLowerCase().includes(excludeSearchQuery.toLowerCase()) &&
      !excludedLocations.find((loc) => loc.value === option.value)
  )

  const formatValue = (loc) => {
    if (loc.type === 'city' && km > 0) {
      return `${loc.value}::~${km}km`
    }
    if (loc.type === 'state' && loc.country) {
      return `${loc.label}, ${loc.country}`
    }
    return loc.value
  }

  const handleLocationSelect = (location) => {
    const isAlreadySelected = selectedLocations.find((loc) => loc.value === location.value)

    let newSelectedLocations
    if (isAlreadySelected) {
      newSelectedLocations = selectedLocations.filter((loc) => loc.value !== location.value)
    } else {
      const newLocation = {
        ...location,
        id: `location-${Date.now()}-${Math.random()}`,
        value: formatValue(location)
      }
      newSelectedLocations = [...selectedLocations, newLocation]
    }

    setSelectedLocations(newSelectedLocations)
    setSearchQuery('')
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.dropdown-container')) {
        setIsMainDropdownOpen(false)
        setIsExcludeDropdownOpen(false)
      }
    }

    document.addEventListener('click', handleClickOutside, { capture: true })

    return () => {
      document.removeEventListener('click', handleClickOutside, { capture: true })
    }
  }, [])

  const handleSearchChange = (newValue) => {
    setSearchQuery(newValue)
    if (newValue.length >= 2) {
      fetchSuggestions(newValue)
    }
  }

  const addCustomExcludeLocation = (locationValue) => {
    // Check if location already exists
    if (excludedLocations.find(loc => loc.value.toLowerCase() === locationValue.toLowerCase())) {
      return
    }

    const customLocation = {
      id: `custom-exclude-location-${Date.now()}`,
      value: locationValue,
      label: locationValue.includes(', ') ? locationValue.split(', ')[0] : locationValue,
      type: 'geo',
      isCustom: true
    }

    setExcludedLocations([...excludedLocations, customLocation])
    setExcludeSearchQuery('')
    setIsExcludeDropdownOpen(false)
  }

  const addCustomLocation = (locationValue) => {
    // Check if location already exists
    if (selectedLocations.find(loc => loc.value.toLowerCase() === locationValue.toLowerCase())) {
      return
    }

    const customLocation = {
      id: `custom-location-${Date.now()}`,
      value: locationValue,
      label: locationValue.includes(', ') ? locationValue.split(', ')[0] : locationValue,
      type: 'geo',
      isCustom: true
    }

    setSelectedLocations([...selectedLocations, customLocation])
    setSearchQuery('')
    setIsMainDropdownOpen(false)
  }

  const handleExcludeSearchChange = (newValue) => {
    setExcludeSearchQuery(newValue)
    if (dependentSuggestions.length === 0 && newValue.length >= 2) {
      fetchSuggestions(newValue)
    }
  }

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      e.preventDefault()
      addCustomLocation(searchQuery.trim())
    }
  }

  const handleExcludeSearchKeyDown = (e) => {
    if (e.key === 'Enter' && excludeSearchQuery.trim()) {
      e.preventDefault()
      addCustomExcludeLocation(excludeSearchQuery.trim())
    }
  }

  useEffect(() => {
    handleFilterChange(
      `${fieldPrefix}geo`,
      selectedLocations.map(loc => formatValue(loc))
    )
  }, [selectedLocations])

  useEffect(() => {
    handleFilterChange(
      `${fieldPrefix}excludeGeo`,
      excludedLocations.map(loc => formatValue(loc))
    )
  }, [excludedLocations])

  useEffect(() => {
    if (clearLocation) {
      clearAllLocations()
      setClearLocation(false)
    }
  }, [clearLocation, setClearLocation])

  const handleExcludeSelect = (location) => {
    if (excludedLocations.find((loc) => loc.value === location.value)) {
      setExcludedLocations(excludedLocations.filter((loc) => loc.value !== location.value))
    } else {
      setExcludedLocations([...excludedLocations, location])
    }
    setExcludeSearchQuery('')
  }

  const clearSelectedLocations = () => {
    setSelectedLocations([])
    setSearchQuery('')
    setSelectedCount(1)
  }
  const clearExcludedLocations = () => {
    setExcludedLocations([])
    setExcludeSearchQuery('')
    setExcludedCount(1)
  }

  const clearAllLocations = () => {
    clearSelectedLocations()
    clearExcludedLocations()
  }

  const selectedLocationShort = filteredOptions.slice(0, 25 * selectedCount)
  const excludedLocationShort = filteredExcludeOptions.slice(0, 25 * excludedCount)

  const preview = (
    <>
      {selectedLocations.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
          {selectedLocations.length > 0 &&
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
              <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Contact region</Typography>
              {selectedLocations.map((loc) => (
                <Chip
                  key={loc.id}
                  label={loc.label}
                  onDelete={() => handleLocationSelect(loc)}
                  deleteIcon={<Close fontSize='small' />}
                  size='small'
                  sx={{
                    background: '#E6F0FF',
                    fontWeight: 500,
                    fontSize: '14px',
                    borderRadius: '43px',
                    border: '1px solid #3F4FF836',
                    color: 'black',
                    '& .MuiChip-deleteIcon': {
                      color: 'black'
                    }
                  }}
                />
              ))}
            </Box>}
        </Box>
      )}
      {excludedLocations.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
            <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Contact region excluded</Typography>
            {excludedLocations.map((loc) => (
              <Chip
                key={loc.id}
                label={loc.label}
                onDelete={() => handleExcludeSelect(loc)}
                deleteIcon={<Close fontSize='small' />}
                size='small'
                sx={{
                  background: '#ffcdd2',
                  fontWeight: 500,
                  fontSize: '14px',
                  borderRadius: '43px',
                  border: '1px solid #ff000036',
                  color: 'black',
                  textDecoration: 'line-through',
                  '& .MuiChip-deleteIcon': {
                    color: 'black'
                  }
                }}
              />
            ))}
          </Box>
        </Box>
      )}
    </>
  )

  return (
    <FilterDropdown
      title={type === 'person' ? 'People Location' : 'HQ Location'}
      filterCount={(selectedLocations.length + excludedLocations.length)}
      clearAll={clearAllLocations}
      icon={<Location sx={{ stroke: `${theme.palette.primary.main}` }} />}
      preview={preview}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      {/* <Box sx={{ width: '100%', border: ' 1px solid #D7D9E6', p: 2, borderRadius: 2, mx: 'auto', my: 2 }}> */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* <Radio
              checked={isInputBoxOpen}
              size='small'
              sx={{ p: 0 }}
              onClick={() => setIsInputBoxOpen(!isInputBoxOpen)}
            /> */}
          <Typography sx={{ fontWeight: 700, fontSize: '14px' }}>Select region</Typography>
        </Box>
        {selectedLocations.length > 0 && (
          <Button
            onClick={clearSelectedLocations}
            sx={{
              textTransform: 'none',
              fontSize: '12px',
              p: 0,
              minWidth: 0
            }}
          >
            Clear ({selectedLocations.length})
          </Button>
        )}
      </Box>

      {/* Location Search & Select */}
      {/* {isInputBoxOpen && ( */}
      <Box sx={{ mb: 2, position: 'relative' }} className='dropdown-container'>
        <Paper
          variant='outlined'
          onClick={() => setIsMainDropdownOpen(!isMainDropdownOpen)}
          sx={{
            border: '1px solid #E4E4E5',
            borderRadius: '8px',
            p: 1,
            cursor: 'pointer',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            minHeight: '40px'
          }}
        >
          {selectedLocations.map((loc) => (
            <Chip
              key={loc.id}
              label={loc.label}
              onDelete={() => handleLocationSelect(loc)}
              deleteIcon={<Close fontSize='small' />}
              size='small'
              sx={{
                background: '#E6F0FF',
                fontWeight: 500,
                fontSize: '14px',
                borderRadius: '43px',
                border: '1px solid #3F4FF836',
                color: 'black',
                '& .MuiChip-deleteIcon': {
                  color: 'black'
                }
              }}
            />
          ))}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flex: '1 1 100%'
            }}
          >
            <InputBase
              placeholder={
                    selectedLocations.length === 0 ? 'State, Country, City...' : ''
                  }
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onClick={(e) => {
                e.stopPropagation()
                setIsMainDropdownOpen(true)
              }}
              sx={{
                flex: 1,
                minWidth: '100px',
                fontSize: '12px'
              }}
            />
            <KeyboardArrowDown
              sx={{
                color: 'action.active',
                rotate: isMainDropdownOpen ? '180deg' : '0deg',
                transition: '0.2s linear rotate',
                cursor: 'pointer'
              }}
            />
          </Box>
        </Paper>

        {isMainDropdownOpen && (
          <Paper
            sx={{
              position: 'absolute',
              width: '100%',
              mt: 0.5,
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              zIndex: 10
            }}
          >
            <Box>
              <Box
                sx={{
                  maxHeight: '192px',
                  overflow: 'auto'
                }}
              >
                {isLoading
                  ? (
                    // Show loading state
                    <Typography variant='body2' color='text.secondary' sx={{ p: 1 }}>
                      Loading...
                    </Typography>
                    )
                  : (
                    <>
                      {/* Add custom option if search query doesn't match any suggestions */}
                      {searchQuery.trim() &&
                      !selectedLocationShort.some(opt => opt.value.toLowerCase() === searchQuery.toLowerCase()) && (
                        <Box
                          onClick={() => addCustomLocation(searchQuery.trim())}
                          sx={{
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            cursor: 'pointer',
                            backgroundColor: '#f0f8ff',
                            borderBottom: '1px solid #e0e0e0',
                            '&:hover': { backgroundColor: '#e6f3ff' }
                          }}
                        >
                          <Typography sx={{
                            fontSize: '13px',
                            fontWeight: '600',
                            color: theme.palette.primary.main
                          }}
                          >
                            Add "{searchQuery.trim()}"
                          </Typography>
                        </Box>
                      )}

                      {/* Existing suggestions */}
                      {selectedLocationShort.map((option) => (
                        <Box
                          key={option.id}
                          onClick={() => handleLocationSelect(option)}
                          sx={{
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: '#f5f5f5' }
                          }}
                        >
                          <Checkbox
                            icon={checkboxOfIcon}
                            checkedIcon={checkboxOnIcon}
                            checked={selectedLocations.some((loc) => loc.value === option.value)}
                            size='small'
                          />
                          <Typography sx={{
                            fontSize: '13px',
                            fontWeight: '500px',
                            lineHeight: '16.38px',
                            color: theme.palette.primary.primaryText
                          }}
                          >
                            {option.label}
                          </Typography>
                        </Box>
                      ))}

                      {/* Empty state messages */}
                      {selectedLocationShort.length === 0 && !searchQuery.trim() && (
                        <Typography variant='body2' color='text.secondary' sx={{ p: 1 }}>
                          Type at least 2 characters to search
                        </Typography>
                      )}

                      {selectedLocationShort.length === 0 && searchQuery.trim() && searchQuery.length >= 2 && (
                        <Typography variant='body2' color='text.secondary' sx={{ p: 1 }}>
                          No results found
                        </Typography>
                      )}
                    </>
                    )}
              </Box>

              {!isLoading && selectedLocationShort.length < filteredOptions.length && (
                <Button
                  onClick={() => {
                    setSelectedCount(selectedCount + 1)
                  }}
                >
                  Show more ...
                </Button>
              )}
            </Box>
          </Paper>
        )}
      </Box>
      {/* // )} */}

      {/* Exclude Locations Section */}
      <Box sx={{ mt: 2 }}>
        <Button
          endIcon={isInputExcludeBoxOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '13px',
            p: 0,
            minWidth: 0,
            mb: 1
          }}
          onClick={() => {
            setIsInputExcludeBoxOpen(!isInputExcludeBoxOpen)
          }}
        >
          Exclude locations
        </Button>
      </Box>
      {isInputExcludeBoxOpen && (
        <Box className='dropdown-container'>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 1
            }}
          >
            <Box sx={{ gap: 1 }}>
              <Typography sx={{ fontWeight: 500, fontSize: '14px' }}>
                Locations to exclude
              </Typography>
            </Box>
            {excludedLocations.length > 0 && (
              <Button
                onClick={clearExcludedLocations}
                sx={{
                  textTransform: 'none',
                  fontSize: '12px',
                  p: 0,
                  minWidth: 0
                }}
              >
                Clear ({excludedLocations.length})
              </Button>
            )}
          </Box>

          <Box sx={{ mb: 2, position: 'relative' }}>
            <Paper
              variant='outlined'
              onClick={() => setIsExcludeDropdownOpen(!isExcludeDropdownOpen)}
              sx={{
                border: ' 1px solid #E4E4E5',
                borderRadius: '8px',
                p: 1,
                cursor: 'pointer',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                minHeight: '40px'
              }}
            >
              {excludedLocations.map((loc) => (
                <Chip
                  key={loc.id}
                  label={loc.label}
                  onDelete={() => handleExcludeSelect(loc)}
                  deleteIcon={<Close fontSize='small' />}
                  size='small'
                  sx={{
                    background: '#ffcdd2',
                    fontWeight: 500,
                    fontSize: '14px',
                    borderRadius: '43px',
                    border: '1px solid #ff000036',
                    color: 'black',
                    textDecoration: 'line-through',
                    '& .MuiChip-deleteIcon': {
                      color: 'black'
                    }
                  }}
                />
              ))}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flex: '1 1 100%'
                }}
              >
                <InputBase
                  placeholder={
                      excludedLocations.length === 0 ? 'State, Country, City, ZIP...' : ''
                    }
                  value={excludeSearchQuery}
                  onChange={(e) => handleExcludeSearchChange(e.target.value)}
                  onKeyDown={handleExcludeSearchKeyDown}
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsExcludeDropdownOpen(true)
                  }}
                  sx={{
                    flex: 1,
                    minWidth: '100px',
                    fontSize: '12px'
                  }}
                />
                <KeyboardArrowDown
                  sx={{
                    color: 'action.active',
                    rotate: isExcludeDropdownOpen ? '180deg' : '0deg',
                    transition: '0.2s linear rotate',
                    cursor: 'pointer'
                  }}
                />
              </Box>
            </Paper>

            {isExcludeDropdownOpen && (
              <Paper
                sx={{
                  position: 'absolute',
                  width: '100%',
                  mt: 0.5,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  zIndex: 10
                }}
              >
                <Box sx={{ maxHeight: '192px', overflow: 'auto' }}>
                  {isLoading
                    ? (
                  // Show loading state
                      <Typography variant='body2' color='text.secondary' sx={{ p: 1 }}>
                        Loading...
                      </Typography>
                      )
                    : (
                      <>
                        {/* Add custom exclude option */}
                        {excludeSearchQuery.trim() &&
                    !excludedLocationShort.some(opt => opt.value.toLowerCase() === excludeSearchQuery.toLowerCase()) && (
                      <Box
                        onClick={() => addCustomExcludeLocation(excludeSearchQuery.trim())}
                        sx={{
                          p: 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          cursor: 'pointer',
                          backgroundColor: '#fff0f0',
                          borderBottom: '1px solid #e0e0e0',
                          '&:hover': { backgroundColor: '#ffe6e6' }
                        }}
                      >
                        <Typography sx={{
                          fontSize: '13px',
                          fontWeight: '600',
                          color: '#d32f2f'
                        }}
                        >
                          Exclude "{excludeSearchQuery.trim()}"
                        </Typography>
                      </Box>
                        )}

                        {/* Existing exclude suggestions */}
                        {excludedLocationShort.map((option) => (
                          <Box
                            key={option.id}
                            onClick={() => handleExcludeSelect(option)}
                            sx={{
                              p: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              cursor: 'pointer',
                              '&:hover': { backgroundColor: '#f5f5f5' }
                            }}
                          >
                            <Checkbox
                              icon={checkboxOfIcon}
                              checkedIcon={checkboxOnIcon}
                              checked={excludedLocations.some((loc) => loc.value === option.value)}
                              size='small'
                            />
                            <Typography sx={{
                              fontSize: '13px',
                              fontWeight: '500px',
                              lineHeight: '16.38px',
                              color: theme.palette.primary.primaryText
                            }}
                            >
                              {option.label}
                            </Typography>
                          </Box>
                        ))}

                        {/* Empty state messages */}
                        {excludedLocationShort.length === 0 && !excludeSearchQuery.trim() && (
                          <Typography variant='body2' color='text.secondary' sx={{ p: 1 }}>
                            {dependentSuggestions.length > 0
                              ? 'Type to search within selected regions'
                              : 'Type at least 2 characters to search'}
                          </Typography>
                        )}

                        {excludedLocationShort.length === 0 && excludeSearchQuery.trim() && excludeSearchQuery.length >= 2 && (
                          <Typography variant='body2' color='text.secondary' sx={{ p: 1 }}>
                            No results found
                          </Typography>
                        )}
                      </>
                      )}
                </Box>

                {!isLoading && excludedLocationShort.length < filteredExcludeOptions.length && (
                  <Button
                    onClick={() => {
                      setExcludedCount(excludedCount + 1)
                    }}
                  >
                    Show more ...
                  </Button>
                )}
              </Paper>
            )}
          </Box>
        </Box>
      )}
      {/* </Box> */}
    </FilterDropdown>
  )
}

export default LocationFilter
