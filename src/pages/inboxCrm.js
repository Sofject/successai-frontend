import React, { useState, useEffect } from 'react'
import UniboxPage from './unibox.js'
import { Tab, Tabs, Box } from '@mui/material'
import DealPipeline from './deal-pipeline.js'

const InboxCrm = () => {
  const [selectedTab, setSelectedTab] = useState(0)

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue)
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const storedTab = window.localStorage.getItem('selectedTab')
      if (storedTab) {
        setSelectedTab(parseInt(storedTab, 10))
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem('selectedTab', selectedTab)
    }
  }, [selectedTab])

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs value={selectedTab} onChange={handleTabChange}>
        <Tab
          sx={{
            fontSize: '20px',
            fontWeight: 'bold'
          }}
          label='InboxHub'
        />
        <Tab
          sx={{
            fontSize: '20px',
            fontWeight: 'bold'
          }}
          label='CRM'
        />
      </Tabs>
      <Box>
        {selectedTab === 0 && <UniboxPage />}
        {selectedTab === 1 && <DealPipeline />}
      </Box>
    </Box>
  )
}

export default InboxCrm
