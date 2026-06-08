import React from 'react'
import {
  Box,
  IconButton,
  Select,
  MenuItem,
  Typography
  // useTheme
} from '@mui/material'
import {
  ChevronLeftOutlined,
  ChevronRightOutlined
} from '@mui/icons-material'

const Pagination = ({ limit, handleLimitChange, page, length, total, setPage }) => {
  const pageCount = Math.ceil(total / limit)

  if (total === 0) {
    return null
  }

  const startItem = limit * (page - 1) + 1
  const endItem = Math.min(limit * page, total)

  return (
    <Box
      sx={{
        width: '100%',
        maxHeight: '43px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingLeft: '16px',
        paddingRight: '6px',
        paddingTop: '12px',
        paddingBottom: '12px',
        bgcolor: '#F2F4F6',
        borderRadius: '8px',
        border: '1px solid #D7D9E6'
      }}
    >
      {/* Left side - Page info and navigation arrows */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}
      >
        {/* Page info */}
        <Typography
          sx={{
            display: 'flex',
            gap: '2px',
            fontSize: '13px',
            color: '#101010',
            fontWeight: 500
          }}
        >
          <Typography sx={{ fontSize: '13px', color: '#101010', fontWeight: 700 }}>{`${startItem} - ${endItem}`}</Typography> {` of ${total}`}
        </Typography>

        {/* Navigation buttons */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <IconButton
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            sx={{
              backgroundColor: 'white',
              height: '34px',
              width: '34px',
              border: '1px solid #E4E4E5',
              borderRadius: '6px',
              color: page === 1 ? '#ccc' : '#666',
              '&:hover': {
                backgroundColor: 'rgba(0,0,0,0.04)'
              }
            }}
          >
            <ChevronLeftOutlined fontSize='small' />
          </IconButton>

          <IconButton
            onClick={() => setPage(page + 1)}
            disabled={page === pageCount}
            sx={{
              backgroundColor: 'white',
              height: '34px',
              width: '34px',
              border: '1px solid #E4E4E5',
              borderRadius: '6px',
              color: page === pageCount ? '#ccc' : '#666',
              '&:hover': {
                backgroundColor: 'rgba(0,0,0,0.04)'
              }
            }}
          >
            <ChevronRightOutlined fontSize='small' />
          </IconButton>
        </Box>
      </Box>

      {/* Right side - Rows per page */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <Typography
          sx={{
            display: { xs: 'none', sm: 'block' },
            fontSize: '13px',
            color: '#101010',
            fontWeight: 500
          }}
        >
          Rows per page
        </Typography>
        <Box
          sx={{
            backgroundColor: 'white',
            border: '1px solid #E4E4E5',
            borderRadius: '6px',
            padding: '4px 8px'
          }}
        >
          <Select
            value={limit}
            onChange={handleLimitChange}
            variant='standard'
            disableUnderline
            sx={{
              fontSize: '13px',
              color: '#101010',
              fontWeight: 600,
              '& .MuiSelect-select': {
                padding: '0',
                minWidth: '40px'
              }
            }}
          >
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
          </Select>
        </Box>
      </Box>
    </Box>
  )
}

export default Pagination
