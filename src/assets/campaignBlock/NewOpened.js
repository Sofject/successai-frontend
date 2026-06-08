import { Box } from '@mui/material'

export const NewOpened = () => {
  return (
    <Box
      sx={{
        backgroundColor: 'rgba(251, 188, 5, 0.1)',
        borderRadius: 1,

        display: 'flex',
        alignItems: 'center'
      }}
    >
      <img src='assets\CampingIcon-3.png' alt='Opened' width={32} height={32} />
    </Box>
  )
}
