import React, { useState } from 'react'
import { Drawer, Box, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { PersonCompanyTab } from './PersonCompanyTab'
import ToggleComponent from '../newLeadFinder/Filter/ToggleComponent'
const LeadDetailModal = ({
  isOpen, onClose, user, labels, onUpdateComplete,
  handleAddToListClick, isConfirmingLeads,
  handleAddToCampaignClick,
  tab,
  handleEmployeesSearchClick,
  shouldUnmask
}) => {
  const [activeTab, setActiveTab] = useState('person')
  return (
    <Drawer
      anchor='right'
      open={isOpen}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '80%', sm: '600px' },
          maxWidth: '600px',
          height: '100%',
          boxShadow: '-12px 0 20px 0px #E1E3EC',
          overflowX: 'hidden'
        }
      }}
      ModalProps={{
        keepMounted: true,
        BackdropProps: {
          sx: {
            background: 'none'
          }
        }
      }}
    >
      <IconButton
        onClick={onClose}
        sx={{
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <CloseIcon sx={{ color: '#101010' }} />
      </IconButton>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, padding: '0px 20px', position: 'relative' }}>
        {tab !== 'companies' && (
          <ToggleComponent
            alignment={activeTab}
            handleChange={(event, newValue) => setActiveTab(newValue)}
            tabValues='person|company'
            tabTitles='Person|Company'
          />
        )}
      </Box>
      <PersonCompanyTab
        user={user}
        activeTab={activeTab}
        companiesTab={tab === 'companies'}
        labels={labels}
        onUpdateComplete={onUpdateComplete}
        handleAddToListClick={handleAddToListClick}
        handleAddToCampaignClick={handleAddToCampaignClick}
        isConfirmingLeads={isConfirmingLeads}
        handleEmployeesSearchClick={handleEmployeesSearchClick}
        shouldUnmask={shouldUnmask}
      />
    </Drawer>
  )
}
export default LeadDetailModal
