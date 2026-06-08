import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  Stack,
  RadioGroup,
  useTheme
} from '@mui/material'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { useSelector } from 'react-redux'
import { RadioBtnCollapse, FilterAccordion, FilterDropdown, Tag } from '../filterComponents'
import { Database } from '@icons/database'

const checkboxOffIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

const DataAvailabilityFilter = ({ handleFilterChange, type = 'people', isOpen, onToggle }) => {
  const theme = useTheme()
  const [filterType, setFilterType] = useState('')
  const [selectedOptions, setSelectedOptions] = useState([])
  const ref = useRef({ internalStateChange: false })

  const optionsRef = useRef(selectedOptions)
  optionsRef.current = selectedOptions
  const filterTypeRef = useRef(filterType)
  filterTypeRef.current = filterType
  const debounceTimerRef = useRef(null)

  const currentFilter = useSelector((state) =>
    type === 'company'
      ? state.search.companyFilter.isKnown
      : state.search.filter.isKnown
  )

  const options = type === 'company'
    ? [
        { id: 'domain', label: 'Domain' },
        { id: 'name', label: 'Name' }
      ]
    : [
        { id: 'linkedin', label: 'LinkedIn' },
        { id: 'phone', label: 'Phone' },
        { id: 'email', label: 'Email' }
      ]

  useEffect(() => {
    if (ref.current.internalStateChange) {
      ref.current.internalStateChange = false
      return
    }

    if (currentFilter) {
      setFilterType(currentFilter.type || '')
      setSelectedOptions(currentFilter.options || [])
    } else {
      setFilterType('')
      setSelectedOptions([])
    }
  }, [currentFilter])

  const handleTypeToggle = useCallback((selectedType) => {
    ref.current.internalStateChange = true

    if (filterType === selectedType) {
      setFilterType('')
      filterTypeRef.current = ''
      setSelectedOptions([])
      optionsRef.current = []
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = setTimeout(() => {
        handleFilterChange('isKnown', null)
        handleFilterChange('_searchLabel', null)
      }, 2000)
      return
    }

    setFilterType(selectedType)
    filterTypeRef.current = selectedType
    setSelectedOptions([])
    optionsRef.current = []
    
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
  }, [filterType, handleFilterChange])

  const scheduleDispatch = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      ref.current.internalStateChange = true
      
      if (filterTypeRef.current) {
        const typeLabel = filterTypeRef.current === 'known' ? 'Known' : 'Unknown'
        const optionsLabel = optionsRef.current.length > 0 
          ? ` (${optionsRef.current.join(', ')})` 
          : ''
        const searchLabel = `${typeLabel}${optionsLabel}`
        
   
        handleFilterChange('isKnown', {
          type: filterTypeRef.current,
          options: optionsRef.current,
          _searchName: searchLabel
        })
       
        handleFilterChange('_searchLabel', [searchLabel])
      } else {
   
        handleFilterChange('isKnown', null)
        handleFilterChange('_searchLabel', null)
      }
    }, 2000)
  }, [handleFilterChange])

  const handleOptionToggle = useCallback((optionId) => {
    const nextOptions = optionsRef.current.includes(optionId)
      ? optionsRef.current.filter((id) => id !== optionId)
      : [...optionsRef.current, optionId]

    optionsRef.current = nextOptions
    setSelectedOptions(nextOptions)

    scheduleDispatch()
  }, [scheduleDispatch])

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
  }, [])

  const clearAll = useCallback(() => {
    setFilterType('')
    setSelectedOptions([])
    handleFilterChange('isKnown', null)
    handleFilterChange('_searchLabel', null)
    ref.current.internalStateChange = true
  }, [handleFilterChange])

  const isActive = filterType !== ''
  const activeCount = isActive ? 1 : 0

  const preview = (
    <>
      {
        isActive && selectedOptions.length > 0 &&
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
              <Typography variant='body2' sx={{ fontSize: '12px', fontWeight: 600, color: '#8181B0', paddingLeft: 1 }}>
                {filterType === 'known' ? 'Known' : 'Unknown'}
              </Typography>
              {selectedOptions.map((option) => (
                <Tag
                  key={option}
                  label={option}
                  onDelete={() => {
                    setSelectedOptions((prev) => {
                      const next = prev.filter((i) => i !== option)
                      optionsRef.current = next
                      scheduleDispatch()
                      return next
                    })
                  }}
                />
              ))}
            </Box>
          </Box>
      }
    </>
  )

  return (
    <FilterDropdown
      title='Data Availability'
      filterCount={activeCount}
      clearAll={clearAll}
      icon={<Database sx={{ stroke: `${theme.palette.primary.main}` }} />}
      preview={preview}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <Stack direction='column' gap={2} mt={2}>
        <RadioGroup
          value={filterType}
          onChange={(e) => handleTypeToggle(e.target.value)}
        >
          <Stack direction='column' gap={1}>
            {/* Known Radio Button with Accordion */}
            <RadioBtnCollapse selected={filterType} value='known' label='Known'>
              <FilterAccordion label='Type of matches'>
                <Typography variant='body2' sx={{ fontSize: '14px', fontWeight: 500, color: '#101010', mb: 1 }}>
                  Select the fields you want to be known:
                </Typography>
                {options.map((option) => (
                  <CustomCheckbox
                    key={option.id}
                    label={option.label}
                    checked={selectedOptions.includes(option.id)}
                    onChange={(checked) => {
                      const nextOptions = checked
                        ? [...selectedOptions, option.id]
                        : selectedOptions.filter((id) => id !== option.id)
                      optionsRef.current = nextOptions
                      setSelectedOptions(nextOptions)
                      scheduleDispatch()
                    }}
                  />
                ))}
              </FilterAccordion>
            </RadioBtnCollapse>
            {/* Unknown Radio Button with Accordion */}
            <RadioBtnCollapse selected={filterType} value='unknown' label='Unknown'>
              <FilterAccordion label='Type of matches'>
                <Typography variant='body2' sx={{ fontSize: '14px', fontWeight: 500, color: '#101010', mb: 1 }}>
                  Select the fields you want to be unknown:
                </Typography>
                {options.map((option) => (
                  <CustomCheckbox
                    key={option.id}
                    label={option.label}
                    checked={selectedOptions.includes(option.id)}
                    onChange={(checked) => {
                      const nextOptions = checked
                        ? [...selectedOptions, option.id]
                        : selectedOptions.filter((id) => id !== option.id)
                      optionsRef.current = nextOptions
                      setSelectedOptions(nextOptions)
                      scheduleDispatch()
                    }}
                  />
                ))}
              </FilterAccordion>
            </RadioBtnCollapse>
          </Stack>
        </RadioGroup>
      </Stack>
    </FilterDropdown>
  )
}

function CustomCheckbox ({ label, checked, onChange }) {
  return (
    <FormControlLabel
      label={label}
      control={
        <Checkbox
          icon={checkboxOffIcon}
          checkedIcon={checkboxOnIcon}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
      }
      sx={{ '& .MuiFormControlLabel-label': { fontSize: '13px', fontWeight: 500, color: '#101010' } }}
    />
  )
}

export default DataAvailabilityFilter
