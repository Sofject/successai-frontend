import React from 'react'
import { Box, CircularProgress, useTheme } from '@mui/material'

const DancingDotsSpinner = () => {
  const theme = useTheme()

  return (
    <Box
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999
      }}
    >
      <CircularProgress size={32} sx={{ color: theme.palette.primary.main }} />
    </Box>
  )
}

export default DancingDotsSpinner
