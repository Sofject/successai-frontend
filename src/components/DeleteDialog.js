import React from 'react'
import { Box, Dialog, Typography, Button, useTheme, Grid } from '@mui/material'

const DeleteDialog = ({ onClose, open, handleDeleteUser, header, title, subtitle }) => {
  const theme = useTheme()

  return (
    <>
      <Dialog
        onClose={onClose}
        open={open}
        PaperProps={{ sx: { borderRadius: '1rem', width: '25%', minWidth: '300px' } }}
      >
        <Box sx={{ width: '100%', height: '100%', p: 4 }}>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-Between', alignItems: 'center' }}
          >
            <Typography
              variant='h4'
              component='h4'
              sx={{
                color: theme.palette.primary.primaryText,
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                pb: '4px'
              }}
            >
              {
                    header
                }
            </Typography>

          </Box>
          <Box sx={{ mb: '16px' }}>
            <Typography sx={{ fontSize: '17px', padding: '10px 0px', color: theme.palette.primary.primaryText }}>
              {
                    title
                }
            </Typography>
            <Typography
              sx={{ height: '50px', fontSize: '14px', padding: '10px 0px', color: theme.palette.primary.primaryText }}
            >
              {
                    subtitle
                }
            </Typography>
          </Box>
          <Grid container sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Grid item xs={5.8}>
              <Button
                type='button'
                onClick={onClose}
                fullWidth
                variant='outlined'
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '14px',
                  py: 2,
                  borderColor: theme.palette.primary.main,
                  borderWidth: 1,
                  color: theme.palette.primary.main
                }}
              >
                Cancel
              </Button>
            </Grid>
            <Grid item xs={5.8}>
              <Button
                fullWidth
                variant='contained'
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '14px',
                  py: 2,
                  backgroundColor: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark
                  }
                }}
                onClick={handleDeleteUser}
              >
                Delete
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Dialog>
    </>
  )
}

export default DeleteDialog
