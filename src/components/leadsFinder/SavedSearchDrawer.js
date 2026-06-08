import {
  Box,
  Drawer,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress
} from '@mui/material'
import { Close as CloseIcon } from '@mui/icons-material'
import FavoriteIcon from '@mui/icons-material/Favorite'
import { EditIcon } from 'src/assets/general/EditIcon'
import { DeleteIcon } from 'src/assets/general/DeleteIcon'
import { toast } from 'react-hot-toast'
import { useState, forwardRef, useImperativeHandle } from 'react'
import { useDeleteSearchMutation, useLazyGetAllSavedSearchesQuery } from 'src/services/leads-service.js'

const SavedSearchDrawer = forwardRef(({
  alignment,
  onSearchSelect,
  onEditSearch,
  onOpen,
  onClose
}, ref) => {
  const [isOpen, setIsOpen] = useState(false)
  const [deleteSearch, { isLoading: isDeleteSearchLoading }] = useDeleteSearchMutation()
  const [
    triggerGetAllSavedSearches,
    { data: savedSearches, isFetching }
  ] = useLazyGetAllSavedSearchesQuery()

  // Expose methods to parent components
  const openDrawer = () => {
    setIsOpen(true)
    triggerGetAllSavedSearches(alignment)
    onOpen?.()
  }

  const closeDrawer = () => {
    setIsOpen(false)
    onClose?.()
  }

  useImperativeHandle(ref, () => ({
    openDrawer,
    closeDrawer
  }))

  const formatQueryString = (query) => {
    if (typeof query === 'string') return query
    if (typeof query === 'object') {
      const parts = []
      if (query.current_title) parts.push(query.current_title)
      if (query.geo) parts.push(query.geo)
      return parts.join(', ') || 'No description'
    }
    return 'No description'
  }

  const handleSearchDelete = async (searchId, event) => {
    event.stopPropagation()
    try {
      const { message } = await deleteSearch(searchId).unwrap()
      toast.success(message)
    } catch (error) {
      toast.error('Failed to delete search')
    }
  }

  const handleSearchClick = (query) => {
    closeDrawer()
    onSearchSelect?.(query)
  }

  const handleSearchEdit = (searchId, event) => {
    event.stopPropagation()
    onEditSearch?.(searchId)
  }

  return (
    <Drawer
      anchor='right'
      open={isOpen}
      onClose={closeDrawer}
      PaperProps={{
        sx: {
          width: { xs: '80%', sm: '600px' },
          maxWidth: '600px',
          height: '100%',
          boxShadow: '-12px 0 20px 0px #E1E3EC',
          overflowX: 'hidden',
          p: 2
        }
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <FavoriteIcon sx={{ marginRight: '12px', color: '#101010' }} />
          <Typography
            variant='h6' sx={{
              fontWeight: { xs: 600, sm: 700 },
              color: '#101010',
              fontSize: { xs: '16px', sm: '18px', md: '20px' }
            }}
          >
            All Saved Searches
          </Typography>
        </Box>
        <IconButton onClick={closeDrawer} size='small'>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Content */}
      {isFetching
        ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={25} thickness={5} />
          </Box>
          )
        : (
          <List sx={{ width: '100%', p: 0 }}>
            {!savedSearches?.length
              ? (
                <Typography
                  sx={{
                    fontSize: { xs: '12px', sm: '14px' },
                    color: '#667085',
                    textAlign: 'center',
                    py: 2
                  }}
                >
                  No saved searches
                </Typography>
                )
              : (
                  savedSearches.map((search, index) => (
                    <div key={search._id}>
                      <ListItem
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 0',
                          cursor: 'pointer',
                          gap: 2
                        }}
                        onClick={() => handleSearchClick(search.query)}
                      >
                        <ListItemText
                          primary={
                            <Typography
                              sx={{
                                fontSize: { xs: '12px', sm: '14px' },
                                fontWeight: { xs: 400, sm: 500 },
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                              title={formatQueryString(search.query)}
                            >
                              <Typography
                                component='span'
                                sx={{
                                  color: 'blue',
                                  fontWeight: { xs: 500, sm: 600 },
                                  fontSize: { xs: '12px', sm: '14px' },
                                  marginRight: 1
                                }}
                              >
                                {search.name}:
                              </Typography>{' '}
                              {formatQueryString(search.query)}
                            </Typography>
                        }
                          sx={{ minWidth: 0 }}
                        />
                        <Box sx={{
                          display: 'flex',
                          gap: 1,
                          flexShrink: 0
                        }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              width: 18,
                              height: 18
                            }}
                          >
                            <IconButton
                              size='small'
                              onClick={(e) => handleSearchEdit(search._id, e)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Box>
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              width: 18,
                              height: 18
                            }}
                          >
                            {isDeleteSearchLoading
                              ? (
                                <CircularProgress size={20} sx={{ color: 'rgb(253, 30, 54)' }} />
                                )
                              : (
                                <IconButton
                                  size='small'
                                  onClick={(e) => handleSearchDelete(search._id, e)}
                                >
                                  <DeleteIcon />
                                </IconButton>
                                )}
                          </Box>
                        </Box>
                      </ListItem>
                      {index < savedSearches.length - 1 && (
                        <Divider sx={{ my: '5px', borderColor: '#E4E4E5' }} />
                      )}
                    </div>
                  ))
                )}
          </List>
          )}
    </Drawer>
  )
})

SavedSearchDrawer.displayName = 'SavedSearchDrawer'

export default SavedSearchDrawer
