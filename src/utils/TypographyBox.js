import React from 'react'
import { Box, Typography } from '@mui/material'

const TypographyBox = ({ label, value, symbol }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%'
      }}
    >
      <Box>{label}</Box>
      <Typography
        sx={{
          fontSize: '20px',
          fontWeight: 700,
          lineHeight: '25px'
        }}
      >
        {value}{symbol}
      </Typography>
    </Box>
  )
}

export default TypographyBox
