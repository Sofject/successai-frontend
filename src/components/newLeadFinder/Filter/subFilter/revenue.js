import { useCallback, useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Box, Checkbox, FormControlLabel, Stack, TextField, Typography } from '@mui/material'
import { FilterDropdown, LockedFilter, Tag } from '../filterComponents'
import { Currency } from 'src/icons/currency'
import { useTheme } from '@emotion/react'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'

const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

export default function RevenueFilter ({ isLocked, onChange, type, plan, isOpen, onToggle }) {
  const theme = useTheme()
  const [range, setRange] = useState({ min: '', max: '' })
  const [unknownRange, setUnknownRange] = useState(false)
  const ref = useRef({ internalStateChange: false })
  const revenueData = useSelector((state) => state.search[type === 'company' ? 'companyFilter' : 'filter'].revenue)

  const handleSelectedRange = useCallback((newValue, type, updateRedux = true) => {
    if (type !== 'both') {
      setRange({ ...range, [type]: newValue })
      if (updateRedux) onChange('revenue', [type === 'min' ? newValue : range.min, type === 'max' ? newValue : range.max])
    } else {
      const value = { min: newValue.min, max: newValue.max }
      setRange(value)
      if (updateRedux) onChange('revenue', [])
    }
    ref.current.internalStateChange = true
  }, [onChange, range])

  const clearAll = useCallback(() => {
    const value = { min: '', max: '' }
    handleSelectedRange(value, 'both')
  }, [handleSelectedRange])

  useEffect(() => {
    if (ref.current.internalStateChange) {
      ref.current.internalStateChange = false
      return
    }

    setRange({ min: revenueData?.at(0) ?? '', max: revenueData?.at(1) ?? '' })
  }, [revenueData])

  const preview = (
    <>
      {(range.min || range.max) &&
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <Box sx={{ width: '95%', height: '0px', border: '0.5px solid', borderColor: '#E4E4E5', mx: 'auto' }} />
            <Typography variant='body2' sx={{ color: '#8181B0', fontSize: '12px', fontWeight: 600, paddingLeft: 1 }}>Custom range</Typography>
            <Tag label={`${range.min}-${range.max}`} onDelete={clearAll} />
          </Box>
        </Box>}
    </>
  )

  if (isLocked) {
    return (
      <LockedFilter
        title='Revenue'
        icon={<Currency sx={{ stroke: `${theme.palette.primary.main}` }} />}
        plan={plan}
      />
    )
  }

  return (
    <FilterDropdown
      title='Revenue'
      filterCount={range.min || range.max ? 1 : 0}
      clearAll={clearAll}
      icon={<Currency sx={{ stroke: `${theme.palette.primary.main}` }} />}
      preview={preview}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <Stack direction='column' gap={2} mt={2}>
        <Stack direction='column' gap={1}>
          <Stack direction='row' justifyContent='space-between' alignItems='center'>
            <Typography variant='button' sx={{ fontSize: '14px', fontWeight: 700 }}>Custom range</Typography>
          </Stack>

          <Stack direction='row' gap={1} mt={1}>
            <TextField type='number' placeholder='Min' value={range.min} onChange={(e) => handleSelectedRange(e.target.value, 'min')} />
            <span>-</span>
            <TextField type='number' placeholder='Max' value={range.max} onChange={(e) => handleSelectedRange(e.target.value, 'max')} />
          </Stack>

          <FormControlLabel
            label='Include Unknown revenue'
            control={
              <Checkbox
                icon={checkboxOfIcon}
                checkedIcon={checkboxOnIcon}
                style={{ marginRight: 8 }}
                checked={unknownRange}
                onChange={() => setUnknownRange(!unknownRange)}
              />
            }
            sx={{
              '& .MuiFormControlLabel-label': {
                fontSize: '13px', // Adjust font size
                fontWeight: 500,
                lineHeight: '16.38px' // Adjust line height
              }
            }}
          />
        </Stack>
      </Stack>
    </FilterDropdown>
  )
}










//   };











