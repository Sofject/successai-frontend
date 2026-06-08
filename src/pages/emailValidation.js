import React, { useState } from 'react'
import {
  Box,
  Container,
  Tabs,
  Tab
} from '@mui/material'
import SingleEmailPage from 'src/components/emailValidation/singleEmailPage'
import VerifyListPage from 'src/components/emailValidation/verifyListPage'
import { styled } from '@mui/system'
import { useGetMeAndWorkspaceQuery } from 'src/services/user-service'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'

const StyledTabs = styled(Tabs)(({ theme }) => ({
  backgroundColor: '#E1E3EC',
  borderRadius: theme.shape.borderRadius,
  minHeight: '48px',
  padding: '4px',
  '& .MuiTabs-indicator': {
    height: '100%',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: 'white',
    zIndex: 0
  }
}))

const StyledTab = styled(Tab)(({ theme }) => ({
  color: theme.palette.text.secondary,
  minHeight: '40px',
  zIndex: 1,
  textTransform: 'none',
  fontWeight: 500,
  '&.Mui-selected': {
    color: theme.palette.primary.main
  }
}))

const Page = () => {
  const [, setWorkspace] = useState(null)

  const handleWorkspaceChange = (newWorkspace) => {
    setWorkspace(newWorkspace)
  }

  const { data } = useGetMeAndWorkspaceQuery()
  const [value, setValue] = useState(0)

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }


  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        width: '100%',
        height: '100%',
        overflowY: 'scroll',
        '&::-webkit-scrollbar': {
          display: 'none' // Hide scrollbar for WebKit browsers
        }
      }}
    >
      <Box
        sx={{
          width: '96%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center'
        }}
      >
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexDirection: 'row',
            pb: 2
          }}
        >
          <HeaderWithPopoverUpdated
            title='Email Validation'
            onWorkspaceChange={handleWorkspaceChange}
            selectedTimeline={data?.workspace}
          />
        </Box>

        <Container maxWidth='lg'>
          {/* types of verification  */}
          <Box sx={{ width: '100%' }}>
            <StyledTabs
              value={value}
              onChange={handleChange}
              variant='fullWidth'
              aria-label='subscription tabs'
            >
              <StyledTab
                label='Single Email'
              />
              <StyledTab
                label='Verify List'
              />
              {/* <StyledTab
                label='API'
              /> */}
            </StyledTabs>

            <Box sx={{ mt: 3 }}>
              {
                value === 0
                  ? (
                    <SingleEmailPage />
                    )
                  : (
                    <VerifyListPage />
                    )
              }
            </Box>
          </Box>

        </Container>
      </Box>
    </Box>

  )
}

export default Page
