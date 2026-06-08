import { useCallback, useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Box, Stack, Typography, RadioGroup, Checkbox, FormControlLabel, Radio } from '@mui/material'
import { ComboBox, Tag, FilterDropdown, FilterAccordion, LockedFilter, RadioBtnCollapse } from '../filterComponents'
import { PersonIcon } from 'src/icons/People' // Assuming you have a search icon
import { useTheme } from '@emotion/react'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'

const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

export default function GeneralFilter ({ isLocked, onChange, type, plan, isOpen, onToggle, handleFilterChange }) {
  const theme = useTheme()
  const [selectedMethod, setSelectedMethod] = useState('include')
  const [includedTerms, setIncludedTerms] = useState([])
  const [excludedTerms, setExcludedTerms] = useState([])
  const [searchTypes, setSearchTypes] = useState({
    name: true,
    email: true,
    linkedin: false,
    phone_exists: null
  })
  const ref = useRef({ internalStateChange: false })

  // Get data from Redux store
  const includeData = useSelector((state) => state.search[type === 'company' ? 'companyFilter' : 'filter'].general_include)
  const excludeData = useSelector((state) => state.search[type === 'company' ? 'companyFilter' : 'filter'].general_exclude)
  const searchTypesData = useSelector((state) => state.search[type === 'company' ? 'companyFilter' : 'filter'].general_search_types)

  // Add these lines to get the full filter state
  const filter = useSelector((state) => state.search.filter)
  const companyFilter = useSelector((state) => state.search.companyFilter)


  const handleIncludedTerms = useCallback((newValue, updateRedux = true) => {
    setIncludedTerms(newValue)

    if (updateRedux) {
      // Get current filter state and merge with new include data
      const currentFilter = type === 'company' ? companyFilter : filter
      onChange({
        ...currentFilter,
        general_include: newValue,
        general_search_types: searchTypes
      })
    }

    ref.current.internalStateChange = true
  }, [onChange, searchTypes, type, filter, companyFilter])
  const handleExcludedTerms = useCallback((newValue, updateRedux = true) => {
    setExcludedTerms(newValue)

   if (updateRedux) {
      // Get current filter state and merge with new exclude data
      const currentFilter = type === 'company' ? companyFilter : filter
      onChange({
        ...currentFilter,
        general_exclude: newValue,
        general_search_types: searchTypes
      })
    }

    ref.current.internalStateChange = true
  }, [onChange, searchTypes, type, filter, companyFilter])

  const handleSearchTypeChange = useCallback((searchType, checked) => {
    const newSearchTypes = { ...searchTypes, [searchType]: checked }
    setSearchTypes(newSearchTypes)
    ref.current.internalStateChange = true
  }, [searchTypes])

  const handleRadioBtn = useCallback((e) => {
    const newMethod = e.target.value
    setSelectedMethod(newMethod)
  }, [onChange])

  const clearAll = useCallback(() => {
    setSelectedMethod('include')
    handleIncludedTerms([])
    handleExcludedTerms([])
    setSearchTypes({ name: true, email: true, linkedin: false })
    onChange('general_search_types', { name: true, email: true, linkedin: false })
  }, [handleIncludedTerms, handleExcludedTerms])

  useEffect(() => {
    if (ref.current.internalStateChange) {
      ref.current.internalStateChange = false
      return
    }

    setIncludedTerms(includeData ?? [])

    setExcludedTerms(excludeData ?? [])

    setSearchTypes(searchTypesData ?? { name: true, email: true, linkedin: false, phone_exists: searchTypes.phone_exists })

    if (excludeData && excludeData.length > 0) {
      setSelectedMethod('exclude')
    } else if (includeData && includeData.length > 0) {
      setSelectedMethod('include')
    } else {
      setSelectedMethod('include')
    }
  }, [includeData, excludeData, searchTypesData])
  const getTotalFilterCount = () => {
    const includeCount = includedTerms.length
    const excludeCount = excludedTerms.length
    return includeCount + excludeCount
  }

  const preview = (
    <>
      {(includedTerms.length > 0 || excludedTerms.length > 0) &&
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
          {Array.isArray(includedTerms) && includedTerms.length > 0 &&
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
              <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Include</Typography>
              {includedTerms.map((term, index) =>
                <Tag key={index} label={term} onDelete={() => handleIncludedTerms(includedTerms.filter(t => t !== term), false)} />
              )}
            </Box>}
          {Array.isArray(excludedTerms) && excludedTerms.length > 0 &&
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
              <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Exclude</Typography>
              {excludedTerms.map((term, index) =>
                <Tag key={index} label={term} onDelete={() => handleExcludedTerms(excludedTerms.filter(t => t !== term), false)} isExclude />
              )}
            </Box>}
        </Box>}
    </>
  )

  if (isLocked) {
    return (
      <LockedFilter
        title='General'
        icon={<PersonIcon sx={{ stroke: `${theme.palette.primary.main}` }} />}
        plan={plan}
      />
    )
  }

  return (
    <FilterDropdown
      title='General'
      filterCount={getTotalFilterCount()}
      clearAll={clearAll}
      icon={<PersonIcon sx={{ stroke: `${theme.palette.primary.main}` }} />}
      preview={preview}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <Stack direction='column' gap={2} mt={2}>
        <RadioGroup
          value={selectedMethod}
          onChange={handleRadioBtn}
        >
          <Stack direction='column' gap={1}>
            {/* Include Terms */}
            <RadioBtnCollapse selected={selectedMethod} value='include' label='Include Name / Email / LinkedIn'>
              <ComboBox
                freeSolo
                placeholder='e.g. name email linkedin'
                options={[]}
                value={includedTerms}
                onChange={(e, newValue) => { handleIncludedTerms(newValue) }}
              />
              <FilterAccordion label='Type of matches'>
                <Typography variant='body2' sx={{ fontSize: '14px', fontWeight: 500, color: '#101010' }}>Where would you like to search for these terms?</Typography>
                <CustomCheckbox
                  label='Name'
                  checked={searchTypes.name}
                  onChange={(checked) => handleSearchTypeChange('name', checked)}
                />
                <CustomCheckbox
                  label='Email'
                  checked={searchTypes.email}
                  onChange={(checked) => handleSearchTypeChange('email', checked)}
                />
                <CustomCheckbox
                  label='LinkedIn'
                  checked={searchTypes.linkedin}
                  onChange={(checked) => handleSearchTypeChange('linkedin', checked)}
                />
              </FilterAccordion>
            </RadioBtnCollapse>

            {/* Exclude Terms */}
            <RadioBtnCollapse selected={selectedMethod} value='exclude' label='Exclude Name / Email / LinkedIn'>
              <ComboBox
                freeSolo
                placeholder='e.g. name email linkedin'
                options={[]}
                value={excludedTerms}
                onChange={(e, newValue) => { handleExcludedTerms(newValue) }}
                isExclude
              />
              <FilterAccordion label='Type of matches' sx={{ display: 'flex' }}>
                <Typography variant='body2' sx={{ fontSize: '14px', fontWeight: 500, color: '#101010' }}>Where would you like to search for these terms?</Typography>
                <CustomCheckbox
                  label='Name'
                  checked={searchTypes.name}
                  onChange={(checked) => handleSearchTypeChange('name', checked)}
                />
                <CustomCheckbox
                  label='Email'
                  checked={searchTypes.email}
                  onChange={(checked) => handleSearchTypeChange('email', checked)}
                />
                <CustomCheckbox
                  label='LinkedIn'
                  checked={searchTypes.linkedin}
                  onChange={(checked) => handleSearchTypeChange('linkedin', checked)}
                />
              </FilterAccordion>
            </RadioBtnCollapse>

            {/* Phone Number Filter */}
            <RadioBtnCollapse
              selected={selectedMethod} value='phone' label='Phone Number'
            >
              <RadioGroup
                value={searchTypes.phone_exists === 'phone exist' ? 'exists' : searchTypes.phone_exists === null ? null : searchTypes.phone_exists === "phone doesn't exist" ? 'not_exists' : 'df'}
                onChange={e => {
                  const val = e.target.value
                  const phoneExistsValue = val === 'exists' ? 'phone exist' : val === 'not_exists' ? "phone doesn't exist" : null
                  const newSearchTypes = {
                    ...searchTypes,
                    phone_exists: phoneExistsValue
                  }

                  if (phoneExistsValue !== null) {
                    setSearchTypes(newSearchTypes)
                    onChange('general_search_types', newSearchTypes)
                    handleFilterChange('phone_exists', phoneExistsValue)
                  }
                }}
                row
              >
                <FormControlLabel value='exists' control={<Radio />} label='Phone Number Exists' />
                <FormControlLabel value='not_exists' control={<Radio />} label='Phone Number Does Not Exist' />
              </RadioGroup>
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
          icon={checkboxOfIcon}
          checkedIcon={checkboxOnIcon}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
      }
      sx={{ '& .MuiFormControlLabel-label': { fontSize: '13px', fontWeight: 500, color: '#101010' } }}
    />
  )
}
