import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import InboxPagination from 'src/components/InboxPagination'

const WebhookLogsDialog = ({
  openWebhoooklogsDialog,
  handleCloseWebhookLogsDialog,
  integrationLogs,
  isLoadingIntegrationLogs,
  page,
  setPage,
  totalLogs,
  handleLimitChange,
  limit
}) => {
  return (
    <>
      <Dialog
        open={openWebhoooklogsDialog}
        onClose={handleCloseWebhookLogsDialog}
        fullWidth
        maxWidth='md'
        sx={{
          '& .MuiDialog-paper': {
            width: '100%',
            height: { xs: '90vh', sm: '80vh', md: '70vh' },
            maxHeight: '800px',
            minHeight: { xs: '400px', md: '500px' },
            border: '1px solid #D7D9E6',
            borderRadius: '8px',
            margin: { xs: '16px', sm: '32px' },
            display: 'flex',
            flexDirection: 'column'
          }
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            minHeight: { xs: '56px', md: '64px' },
            p: { xs: '12px 16px', sm: '16px 20px', md: '16px 24px' },
            flex: '0 0 auto'
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '16px', sm: '18px', md: '20px' },
              fontWeight: 700,
              lineHeight: '1.2'
            }}
          >
            Webhook Logs
          </Typography>
          <IconButton
            onClick={handleCloseWebhookLogsDialog}
            aria-label='close'
            sx={{
              border: '1px solid #D7D9E6',
              borderRadius: '6px',
              height: { xs: '32px', md: '36px' },
              width: { xs: '32px', md: '36px' },
              '&:hover': {
                backgroundColor: '#f5f5f5'
              }
            }}
          >
            <CloseIcon sx={{ fontSize: '16px', color: 'black' }} />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            flex: '1 1 auto',
            overflow: 'hidden',
            p: { xs: '16px', sm: '20px', md: '24px' }
          }}
        >
          {integrationLogs && integrationLogs.length > 0
            ? (
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden'
              }}
              >
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    flex: '1 1 auto',
                    overflow: 'auto',
                    border: '1px solid #D7D9E6',
                    borderRadius: '8px',
                    '&::-webkit-scrollbar': {
                      width: '6px',
                      height: '6px'
                    },
                    '&::-webkit-scrollbar-track': {
                      backgroundColor: '#f1f1f1'
                    },
                    '&::-webkit-scrollbar-thumb': {
                      backgroundColor: '#c1c1c1',
                      borderRadius: '3px'
                    }
                  }}
                >
                  <Table stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: '#f8f9fa',
                            fontSize: { xs: '12px', sm: '14px' },
                            py: { xs: 2, sm: 2.5 },
                            px: { xs: 2, sm: 3 },
                            minWidth: { xs: '80px', sm: '100px' }
                          }}
                        >
                          From
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: '#f8f9fa',
                            fontSize: { xs: '12px', sm: '14px' },
                            py: { xs: 2, sm: 2.5 },
                            px: { xs: 2, sm: 3 },
                            minWidth: { xs: '80px', sm: '100px' }
                          }}
                        >
                          To
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: '#f8f9fa',
                            fontSize: { xs: '12px', sm: '14px' },
                            py: { xs: 2, sm: 2.5 },
                            px: { xs: 2, sm: 3 },
                            minWidth: { xs: '80px', sm: '100px' }
                          }}
                        >
                          Event
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: '#f8f9fa',
                            fontSize: { xs: '12px', sm: '14px' },
                            py: { xs: 2, sm: 2.5 },
                            px: { xs: 2, sm: 3 },
                            minWidth: { xs: '80px', sm: '100px' }
                          }}
                        >
                          Timestamp
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {integrationLogs?.map((log, index) => (
                        <TableRow
                          key={index}
                          sx={{
                            '&:hover': {
                              backgroundColor: '#f5f5f5'
                            }
                          }}
                        >
                          <TableCell
                            sx={{
                              fontSize: { xs: '11px', sm: '13px' },
                              py: { xs: 2, sm: 2.5 },
                              px: { xs: 2, sm: 3 }
                            }}
                          >
                            {log?.from}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontSize: { xs: '11px', sm: '13px' },
                              py: { xs: 2, sm: 2.5 },
                              px: { xs: 2, sm: 3 }
                            }}
                          >
                            {log?.to}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontSize: { xs: '11px', sm: '13px' },
                              py: { xs: 2, sm: 2.5 },
                              px: { xs: 2, sm: 3 }
                            }}
                          >
                            {log?.eventType}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontSize: { xs: '11px', sm: '13px' },
                              py: { xs: 2, sm: 2.5 },
                              px: { xs: 2, sm: 3 }
                            }}
                          >
                            {log?.timestamp}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {integrationLogs?.length > 0 && (
                  <Box sx={{
                    mt: '6px',
                    p: 0,
                    flex: '0 0 auto'
                  }}
                  >
                    <InboxPagination
                      page={page}
                      setPage={setPage}
                      total={totalLogs}
                      length={integrationLogs?.length}
                      limit={limit}
                      handleLimitChange={handleLimitChange}
                    />
                  </Box>
                )}
              </Box>
              )
            : (
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                p: { xs: 2, sm: 3, md: 4 },
                textAlign: 'center'
              }}
              >
                <img
                  src='/assets/noLog.jpg'
                  alt='No logs available'
                  style={{
                    width: '100%',
                    maxWidth: '280px',
                    height: 'auto',
                    marginBottom: '24px'
                  }}
                />
                <Box sx={{ maxWidth: '400px' }}>
                  <Typography sx={{
                    fontSize: { xs: '18px', sm: '20px', md: '22px' },
                    fontWeight: 700,
                    mb: 1
                  }}
                  >
                    No logs available
                  </Typography>
                  <Typography sx={{
                    fontSize: { xs: '13px', sm: '14px' },
                    fontWeight: 400,
                    color: 'text.secondary',
                    lineHeight: 1.5
                  }}
                  >
                    Access a detailed history of all your webhook logs here for better tracking and insights
                  </Typography>
                </Box>
              </Box>
              )}
        </DialogContent>

        <DialogActions sx={{
          justifyContent: 'flex-start',
          width: '100%',
          minHeight: { xs: '56px', md: '64px' },
          p: { xs: '12px 16px', sm: '16px 20px', md: '16px 24px' },
          flex: '0 0 auto'
        }}
        >
          <Button
            variant='outlined'
            sx={{
              border: '1px solid #D7D9E6',
              borderRadius: '8px',
              height: { xs: '34px', md: '42px' },
              width: { xs: '100%', sm: '68px' },
              fontSize: { xs: '12px', md: '14px' },
              fontWeight: 600,
              p: { xs: '10px 14px', md: '10px 14px' }
            }}
            onClick={handleCloseWebhookLogsDialog}
          >
            Close
          </Button>
        </DialogActions>

      </Dialog>
    </>
  )
}

export default WebhookLogsDialog
