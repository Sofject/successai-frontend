
import React from 'react'
import {
  Box,
  Typography
} from '@mui/material'

const EmptyColumnState = () => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '90%', padding: '16px' }}>
    {/* <img
      src={NoDataSvg}
      alt='No deals'
      style={{
        width: '80%',
        maxWidth: '200px',
        marginBottom: '16px'
      }}
    /> */}
    <Typography variant='h6' sx={{ color: '#111927', fontWeight: '700', marginBottom: '8px' }}>
      Stage empty
    </Typography>
    <Typography sx={{ color: '#8181B0' }}>
      Click the "Add New Deal" button above or drag one from another stage.
    </Typography>
  </Box>
)

export default EmptyColumnState
