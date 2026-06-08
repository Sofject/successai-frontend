import React, { useState } from 'react'
import {
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import MoreVertIcon from '@mui/icons-material/MoreVert'

const PipelineHeaderActions = ({
  onModalOpen,
  onAddNewDealModalOpen,
  onPipelineHeaderAction,
  SelectedPipeline,
  onDeletePipeline
}) => {
  const theme = useTheme()
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)

  const [anchorEl, setAnchorEl] = useState(null)

  // Reference for the three dots button
  const threeDotsRef = React.useRef(null)

  const handleMenuOpen = (event, useThreeDotsPosition = false) => {
    // Dynamically set anchorEl
    setAnchorEl(useThreeDotsPosition ? threeDotsRef.current : event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }


  const handleDeleteClick = () => {
    setConfirmDialogOpen(true)
    handleMenuClose()
  }

  const handleConfirmDelete = () => {
    setConfirmDialogOpen(false)
    onDeletePipeline(SelectedPipeline.id) // Trigger delete from parent
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      {/* Button reflects the applied sort option */}
      {/* <Button
        startIcon={<AccessTimeIcon />}
        onClick={(e) => handleMenuOpen(e, true)} // Opens menu at the three dots
        sx={{
          backgroundColor: 'white',
          borderRadius: '10px',
          padding: '5px 15px',
          color: '#111927',
          fontWeight: '500',
          textTransform: 'none',
          border: '1px solid #d1d5db'
        }}
      >
        {appliedSortOption} ({appliedOrderOption})
      </Button> */}
      {/* <Button
        startIcon={<TuneIcon />}
        sx={{
          backgroundColor: "white",
          borderRadius: "10px",
          padding: "5px 15px",
          color: "#111927",
          fontWeight: "500",
          textTransform: "none",
          border: "1px solid #d1d5db",
        }}
        onClick={onModalOpen}
      >
        Manage Columns
      </Button> */}
      <Button
        startIcon={<AddIcon />}
        onClick={onAddNewDealModalOpen}
        sx={{
          borderRadius: '10px',
          padding: '5px 15px',
          fontWeight: '500',
          textTransform: 'none',
          color: 'white',
          backgroundColor: theme.palette.primary.main,
          '&:hover': {
            backgroundColor: theme.palette.primary.dark,
            boxShadow: 10
          }
        }}
      >
        Add New Deal
      </Button>
      {SelectedPipeline?.type === 'custom' && (
        <>
          <IconButton
            sx={{ border: '1px solid #d1d5db', borderRadius: '8px' }}
            id='sort-leads-by'
            onClick={(e) => handleMenuOpen(e)}
            ref={threeDotsRef}
          >
            <MoreVertIcon />
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                color: 'red'
              }
            }}
          >
            <MenuItem onClick={handleDeleteClick}>Delete Pipeline</MenuItem>
            {/* <Typography variant='subtitle1' sx={{ fontWeight: 'bold' }}>
          Sort pipeline by...
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <FormControl fullWidth>
            <Select
              labelId='sort-by-label'
              value={menuSortOption}
              onChange={(e) => setMenuSortOption(e.target.value)}
            >
              <MenuItem value='Last Activity'>Last Activity</MenuItem>
              <MenuItem value='Name'>Name</MenuItem>
              <MenuItem value='Date Created'>Date Created</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <Select
              labelId='order-label'
              value={menuOrderOption}
              onChange={(e) => setMenuOrderOption(e.target.value)}
            >
              <MenuItem value='Ascending'>Ascending</MenuItem>
              <MenuItem value='Descending'>Descending</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Button
          variant='contained'
          sx={{
            backgroundColor: '#3F50F8',
            color: '#fff',
            borderRadius: '8px',
            fontWeight: '600',
            marginTop: '10px',
            width: '100%'
          }}
          onClick={handleApply}
        >
          Apply
        </Button> */}
          </Menu>
        </>
      )}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the pipeline? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color='error' variant='contained'>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default PipelineHeaderActions
