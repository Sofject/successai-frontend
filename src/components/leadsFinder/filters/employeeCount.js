import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Box, Stack, Typography, RadioGroup, FormControlLabel, Checkbox, TextField } from '@mui/material'
import { Tag, FilterDropdown, RadioBtnCollapse } from '../filterComponents'
import { employeeCountRangeData } from 'src/assets/newFiltersData'
import { UserProfile } from 'src/icons/userProfile'
import { useTheme } from '@emotion/react'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

export default function EmployeeCountFilter ({ onChange, type, isOpen, onToggle }) {
  const theme = useTheme()
  const [selectedMethod, setSelectedMethod] = useState('')
  const [employeeCountRange, setEmployeeCountRange] = useState([])
  const [range, setRange] = useState({ min: '', max: '' })
  const [unknownRange, setUnknownRange] = useState(false)

  const employeeCount = useSelector((state) => state.search[type === 'company' ? 'companyFilter' : 'filter'].company_size)

  const handleEmployeeCountRange = useCallback((value, checked, updateRedux = true) => {
    let newValue = employeeCountRange
    if (checked) {
      if (!employeeCountRange.includes(value)) {
        newValue = [...employeeCountRange, value]
      }
    } else {
      newValue = employeeCountRange.filter((l) => l !== value)
    }
    setEmployeeCountRange(newValue)
    if (updateRedux) onChange('company_size', newValue)
  }, [onChange, employeeCountRange])

  const handleSelectedRange = useCallback((newValue, type, updateRedux = true) => {
    if (type !== 'both') {
      setRange({ ...range, [type]: newValue })
      if (updateRedux) onChange('company_size', [`${type === 'min' ? newValue : range.min}, ${type === 'max' ? newValue : range.max}`])
    } else {
      const value = { min: newValue.min, max: newValue.max }
      setRange(value)
      if (updateRedux) onChange('company_size', [])
    }
  }, [onChange, range])

  const clearAll = useCallback(() => {
    setEmployeeCountRange([])
    setRange({ min: '', max: '' })
    onChange('company_size', [])
  }, [onChange])

  const handleRadioBtn = useCallback((e) => {
    setSelectedMethod(e.target.value)
    setEmployeeCountRange([])
    setRange({ min: '', max: '' })
    onChange('company_size', [])
  }, [onChange])

  useEffect(() => {
    if (!employeeCount) {
      setRange({ min: '', max: '' })
      setEmployeeCountRange([])
      return
    }

    if (employeeCount.length === 1 && !employeeCountRangeData.some((range) => (
      employeeCount[0] === `${range.min}${range.max === 'Unknown' ? '' : Number.isFinite(Number(range.max)) ? `, ${range.max}` : ''}`
    ))) {
      setSelectedMethod('custom')
      const arr = employeeCount[0].split(', ')
      setRange({ min: arr[0], max: arr[1] })
    } else {
      setSelectedMethod('predefined')
      setEmployeeCountRange(employeeCount)
    }
  }, [employeeCount])

  const preview = (
    <>
      {(employeeCountRange.length > 0 || range.min || range.max) &&
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
          {employeeCountRange.length > 0 &&
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
              <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Predefined range</Typography>
              {employeeCountRange.map((range, index) => <Tag key={index} label={range.split(', ').join('-')} onDelete={(e) => handleEmployeeCountRange(range, false)} />)}
            </Box>}
          {(range.min || range.max) &&
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
              <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Custom range</Typography>
              <Tag label={`${range.min}-${range.max}`} onDelete={clearAll} />
            </Box>}
        </Box>}
    </>
  )

  return (
    <FilterDropdown
      title={
        <Stack direction='row' spacing={0.5} alignItems='center'>
          <Typography variant='h6' sx={{ fontWeight: 700, fontSize: { sm: '10px', md: '12px', lg: '14px' } }}>
            Head Count
          </Typography>
        </Stack>
      }
      filterCount={selectedMethod === 'predefined' ? employeeCountRange.length : (range.min || range.max ? 1 : 0)}
      clearAll={clearAll}
      icon={<UserProfile sx={{ stroke: `${theme.palette.primary.main}` }} />}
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
            {/* Predefined range */}
            <RadioBtnCollapse selected={selectedMethod} value='predefined' label='Predefined range'>
              <Stack direction='column'>
                {employeeCountRangeData.map((range) => {
                  const label = `${range.min}${range.max === 'Unknown' ? '' : Number.isFinite(Number(range.max)) ? `-${range.max}` : '+'}`
                  const value = `${range.min}${range.max === 'Unknown' ? '' : Number.isFinite(Number(range.max)) ? `, ${range.max}` : ''}`
                  return (
                    <FormControlLabel
                      key={label}
                      label={label}
                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '13px', fontWeight: '600', color: `${theme.palette.primary.primaryText}` } }}
                      control={
                        <Checkbox
                          icon={checkboxOfIcon}
                          checkedIcon={checkboxOnIcon}
                          style={{ marginRight: 8 }}
                          checked={employeeCountRange.includes(value)}
                          onChange={(e) => handleEmployeeCountRange(value, e.target.checked)}
                        />
                  }
                    />
                  )
                })}
              </Stack>
            </RadioBtnCollapse>

            {/* Custom range */}
            <RadioBtnCollapse selected={selectedMethod} value='custom' label='Custom range'>
              <Stack direction='row' gap={1} mt={1}>
                <TextField type='number' placeholder='Min' value={range.min} onChange={(e) => handleSelectedRange(e.target.value, 'min')} />
                <span>-</span>
                <TextField type='number' placeholder='Max' value={range.max} onChange={(e) => handleSelectedRange(e.target.value, 'max')} />
              </Stack>

              <FormControlLabel
                label={<span style={{ fontSize: '13px', fontWeight: 500 }}>Include Unknown employee counts</span>}
                control={
                  <Checkbox
                    icon={checkboxOfIcon}
                    checkedIcon={checkboxOnIcon}
                    style={{ marginRight: 8 }}
                    checked={unknownRange}
                    onChange={() => setUnknownRange(!unknownRange)}
                  />
                }
              />
            </RadioBtnCollapse>
          </Stack>
        </RadioGroup>
      </Stack>
    </FilterDropdown>
  )
}























