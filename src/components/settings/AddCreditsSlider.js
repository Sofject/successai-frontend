import { useState, useMemo, useEffect, useRef } from 'react'
import { Box, Slider, Typography, TextField } from '@mui/material'
import { calcTieredPrice } from '@utils/helperFunctions';
import { TIERS_AI_WRITER, TIERS_EMAIL_VERIFICATION, TIERS_LEAD_FINDER } from '@utils/constant';

export function calcEmailVerificationPrice(credits , period) {
  return calcTieredPrice(credits, TIERS_EMAIL_VERIFICATION , period)
}

export function leadFinderPrice(credits , period) {
  return calcTieredPrice(credits, TIERS_LEAD_FINDER , period)
}

export function calcAIWriterPrice(credits , period) {
  return calcTieredPrice(credits, TIERS_AI_WRITER , period)
}

export function CreditSlider({
  title,
  tierCalculator,
  min = 2500,
  max = 1000000,
  step = 2500,
  defaultValue = 2500,
  marks = [],
  period = 'monthly',
  onPriceChange,
}) {
  const [credits, setCredits] = useState(defaultValue);

  const price = useMemo(
    () => tierCalculator(credits, period),
    [credits, period, tierCalculator]
  );

  const onPriceChangeRef = useRef(onPriceChange);
  useEffect(() => {
    onPriceChangeRef.current = onPriceChange;
  }, [onPriceChange]);

  useEffect(() => {
    onPriceChangeRef.current?.({ credits, period, price });
  }, [credits, period, price]);

  return (
    <Box p={2}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>

      <Slider
        value={credits}
        min={min}
        max={max}
        step={step}
        marks={marks}
        valueLabelDisplay="auto"
        valueLabelFormat={v => v.toLocaleString()}
        onChange={(_, v) => setCredits(v)}
      />

      <TextField
        type="number"
        label="Credits"
        value={credits}
        inputProps={{ step, min, max }}
        onChange={e =>
          setCredits(
            Math.min(
              max,
              Math.max(min, Math.round(+e.target.value / step) * step)
            )
          )
        }
        sx={{ mt: 2 }}
        fullWidth
      />

      <Typography sx={{ mt: 2 }}>
        {credits.toLocaleString()} credits →{' '}
        <strong>${price.toLocaleString()}</strong>{' '}
        {period === 'yearly' ? 'per year' : 'this month'}
      </Typography>
    </Box>
  );
}