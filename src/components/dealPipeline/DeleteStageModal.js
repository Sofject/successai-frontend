import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  MenuItem,
  Select,
  FormControl,
  IconButton
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'

const DeleteStageModal = ({
  open,
  onClose,
  onConfirm,
  stageName,
  stages,
  selectedStageId,
  setSelectedStageId,
  totalDeals
}) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography fontWeight={600} fontSize='16px'>
          Are you sure you want to delete this deal stage?
        </Typography>
        <IconButton onClick={onClose} size='small'>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {totalDeals > 0 && (
        <DialogContent sx={{ minWidth: 420 }}>
          <Typography fontSize='14px' mb={2}>
            You need to move{' '}
            <Typography component='span' fontWeight='600' color='error.main'>
              {totalDeals} deal{totalDeals !== 1 ? 's' : ''}
            </Typography>{' '}
            currently in this stage to a new one.
            <br />
            Select a stage from the dropdown below to migrate these deals.
          </Typography>

          <FormControl fullWidth size='small'>
            <Select
              displayEmpty
              value={selectedStageId}
              onChange={(e) => setSelectedStageId(e.target.value)}
              sx={{
                '.MuiSelect-select': { py: 1.2, fontSize: '14px' }
              }}
            >
              <MenuItem disabled value=''>
                Select an existing stage...
              </MenuItem>
              {stages.map((stage) => (
                <MenuItem key={stage._id} value={stage._id}>
                  {stage.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
      )}

      <DialogActions sx={{ px: 3, pb: 2, display: 'flex', justifyContent: 'space-between' }}>
        {totalDeals > 0
          ? (
            <>
              <Button
                onClick={onConfirm}
                disabled={!selectedStageId}
                variant='contained'
                color='error'
              >
                Delete stage and move {totalDeals} deal{totalDeals !== 1 ? 's' : ''}
              </Button>
            </>
            )
          : (
            <>
              <Button onClick={onConfirm} variant='contained' color='error'>
                Delete Stage
              </Button>
            </>
            )}
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteStageModal
