import { Box, Typography } from '@mui/material'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import DeleteAccountModal from '../../components/emailAccounts/DeleteAccountModal'

const AccountMessage = () => {
  const { messageData } = useParams()
  const location = useLocation()
  const accountID = location.state?.accountID
  const eeId = location.state?.eeId
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [checked, setChecked] = useState(false)
  const [connectedEmail, setConnectedEmail] = useState('')

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    navigate('/accounts')
    setOpen(false)
  }

  const handleCheckboxChange = (event) => {
    setChecked(event.target.checked)
  }

  const handleContinue = () => {
    handleClose()
  }

  const messageMap = {
    created: 'Account is created successfully!',
    reconnected: 'Account is reconnected successfully!'
  }
  const displayMessage = messageMap[messageData] || messageData

  useEffect(() => {
    if (displayMessage.includes('Already exist in another User')) {
      const emailMatch = displayMessage.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/)
      if (emailMatch) {
        setConnectedEmail(emailMatch[0])
      }
      handleClickOpen()
    } else {
      setTimeout(() => {
        window.close()
      }, 30000)
    }
  }, [displayMessage, messageMap])

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      if (messageData === 'reconnected') {
        window.localStorage.removeItem('reconnect')
      }
      window.localStorage.removeItem('iframe')
    }
  }, [messageData])

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column',
            textAlign: 'center'
          }}
        >
          <Typography
            sx={{
              mt: 3,
              fontWeight: 600,
              fontSize: '18px',
              color: 'rgba(0,0,0,0.5)',
              textAlign: 'center'
            }}
          >
            {displayMessage}
          </Typography>
        </Box>
      </Box>
      <DeleteAccountModal
        open={open}
        handleClose={handleClose}
        handleContinue={handleContinue}
        checked={checked}
        handleCheckboxChange={handleCheckboxChange}
        connectedEmail={connectedEmail}
        emailEngineConnection={{
          eeAccountId: accountID,
          eeId
        }}
      />

    </>
  )
}

export default AccountMessage
