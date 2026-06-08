import { useState, useMemo, useEffect, useRef } from 'react'
import { Box, Typography, TextField } from '@mui/material'

export function AddQuantity ({
  title,
  tierCalculator,
  min = 1,
  max = 100,
  step = 1,
  defaultValue = 1,
  period,
  onPriceChange
}) {
  const [credits, setCredits] = useState(defaultValue)

  function handleCreditsInputChange (e, { step, min, max }) {
    const value = e.target.value

    if (value === '') {
      setCredits('')
      return
    }

    const num = Number(value)
    if (isNaN(num)) return

    const adjusted = Math.min(max, Math.max(min, Math.round(num / step) * step))
    setCredits(adjusted)
  }

  const price = useMemo(
    () => tierCalculator(credits, period),
    [credits, period, tierCalculator]
  )

  const onPriceChangeRef = useRef(onPriceChange)
  useEffect(() => {
    onPriceChangeRef.current = onPriceChange
  }, [onPriceChange])

  useEffect(() => {
    onPriceChangeRef.current?.({ credits, period, price })
  }, [credits, period, price])

  return (
    <Box p={2}>
      <Typography variant='h6' gutterBottom>
        {title}
      </Typography>

      <TextField
        type='number'
        label='Mailboxes'
        value={credits}
        inputProps={{ step, min, max }}
        onChange={e =>
          handleCreditsInputChange(e, { step, min, max, setCredits })}
        sx={{ mt: 2 }}
        fullWidth
      />

      <Typography sx={{ mt: 2 }}>
        {credits.toLocaleString()} mailbox{credits > 1 ? 'es' : ''} →{' '}
        <strong>${price.toLocaleString()}</strong>{' '}
        {period === 'yearly' ? 'per year' : 'per month'}
      </Typography>
    </Box>
  )
}
