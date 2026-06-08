import { Close } from '@mui/icons-material'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Dialog,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableContainer,
  Typography,
  useTheme
} from '@mui/material'
import React from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'

export default function StepsAnalyticsModal ({
  stepsAnalyticsModal,
  setStepsAnalyticsModal,
  stepsEmailRecord,
  scrollBarStyle
}) {
  const theme = useTheme()
  return (
    <div>
      <Dialog
        open={stepsAnalyticsModal}
        onClose={() => setStepsAnalyticsModal(false)}
        sx={{
          backgroundColor: 'rgba(4, 4, 30, 0.5)',
          '& .MuiDialog-paper': {
            width: '100%',
            maxWidth: { xs: '92vw', sm: 600 },
            m: { xs: 2, sm: 4 },
            borderRadius: 2
          }
        }}
        fullWidth
        maxWidth='sm'
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'center',
            width: '100%',
            maxWidth: 600,
            py: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 3 },
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%'
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: '18px', sm: '20px' },
                fontWeight: 700,
                lineHeight: '28px',
                letterSpacing: '0em',
                color: `${theme.palette.primary.primaryText}`
              }}
            >
              {/* {leadCreditTab === "usage" ? "Lead Usage" : "Lead finder download summary"}
               */}
              Email Record
            </Typography>
            <IconButton onClick={() => setStepsAnalyticsModal(false)}>
              <Close />
            </IconButton>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              mt: 2,
              maxHeight: { xs: '60vh', sm: '70vh' },
              overflow: 'hidden',
              border: `1px solid ${theme.palette.grey[300]}`,
              borderRadius: 1
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',

                width: '100%',
                height: '100%'
              }}
            >
              <TableContainer component={Paper} sx={{ height: '100%', maxHeight: { xs: '60vh', sm: '70vh' }, ...scrollBarStyle }}>
                <Table aria-label='simple table' sx={{ borderCollapse: 'revert' }}>
                  <TableBody>
                    {stepsEmailRecord?.map((item, index) => (
                      <Accordion key={index} disableGutters sx={{ borderRadius: 1, '&:before': { display: 'none' }, border: `1px solid ${theme.palette.grey[200]}` }}>
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                          aria-controls='panel2-content'
                          id='panel2-header'
                          sx={{ fontWeight: 600, '& .MuiAccordionSummary-content': { my: 0 } }}
                        >
                          {item.created_at}
                        </AccordionSummary>
                        <AccordionDetails>
                          <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  p: 2,
                                  borderRadius: '12px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'flex-start',
                                  backgroundColor: '#F2F4F6',
                                  flexDirection: 'column',
                                  gap: 1
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Sent
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  {item?.sent}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  p: 2,
                                  borderRadius: '12px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'flex-start',
                                  backgroundColor: '#F2F4F6',
                                  flexDirection: 'column',
                                  gap: 1
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Opened
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  {item?.opened}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  p: 2,
                                  borderRadius: '12px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'flex-start',
                                  backgroundColor: '#F2F4F6',
                                  flexDirection: 'column',
                                  gap: 1
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Link Clicked
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  {item.link_clicked}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  p: 2,
                                  borderRadius: '12px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'flex-start',
                                  backgroundColor: '#F2F4F6',
                                  flexDirection: 'column',
                                  gap: 1
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Replied
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  {item.replied}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  p: 2,
                                  borderRadius: '12px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'flex-start',
                                  backgroundColor: '#F2F4F6',
                                  flexDirection: 'column',
                                  gap: 1
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  Opportunities
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '12px', sm: '13px' },
                                    fontWeight: 500,
                                    lineHeight: '16px',
                                    letterSpacing: '0em',
                                    color: `${theme.palette.primary.primaryText}`
                                  }}
                                >
                                  {item.opportunities}
                                </Typography>
                              </Box>
                            </Grid>
                          </Grid>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        </Box>
      </Dialog>
    </div>
  )
}
