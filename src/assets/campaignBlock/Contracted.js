import { Box } from '@mui/material'

export const Contracted = () => {
  return (
    <Box
      sx={{
        backgroundColor: 'rgba(66, 133, 244, 0.1)',
        borderRadius: 1,

        display: 'flex',
        alignItems: 'center',
        height: 32,
        width: 32,
        justifyContent: 'center'
      }}
    >
      <img
        src='assets\CampingIcon-2.png'
        alt='Contacted'
        width={32}
        height={32}
      />
    </Box>
  )
}
