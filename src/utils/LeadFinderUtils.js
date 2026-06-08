import { makeStyles } from '@mui/styles'

export const useStyles = makeStyles((theme) => ({
  customDataGrid: {
    '& .MuiDataGrid-root': {
      backgroundColor: '#fff',
      border: '1px solid #E4E4E5'
    },

    '& .MuiDataGrid-columnHeader': {
      backgroundColor: '#F2F4F6',
      '&:focus': { outline: 'none' },
      '&:focus-within': { outline: 'none' },
      borderBottom: '1px solid #E4E4E5',
      '& .MuiDataGrid-columnHeaderTitle': {
        fontSize: '13px',
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: '0em',
        color: `${theme?.palette.primary.primaryText}`
      }
    },
    '& .MuiDataGrid-row': {
      border: '1px solid #E4E4E5'
    },
    '& .MuiDataGrid-cell': {
      padding: '8px',
      '&:focus': { outline: 'none' },
      '&:focus-within': { outline: 'none' },
      '& .MuiDataGrid-cellContent': {
        fontSize: '13px',
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: '0em',
        color: `${theme?.palette.primary.primaryText}`
      }
    }
  }
}))

export function formatDurations (ms) {
  if (ms < 0) {
    throw new Error('Duration cannot be negative.')
  }

  const hours = Math.floor(ms / (1000 * 60 * 60))
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((ms % (1000 * 60)) / 1000)

  const parts = []
  if (hours > 0) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`)
  if (minutes > 0) parts.push(`${minutes} min${minutes > 1 ? 's' : ''}`)
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds} sec${seconds > 1 ? 's' : ''}`)

  return parts.join(' ')
}

export const buildQueryParams = (params) => {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([_, value]) => value !== '' && value !== null && value !== undefined
    )
  )
}

export const calculateEstimatedTime = (totalLeads, totalLeadsAdded) => {
  if (!totalLeads || totalLeads <= 0) return 'N/A'
  if (totalLeadsAdded >= totalLeads) return ''

  const processingRatePerLead = 5 / 100
  const remainingLeads = totalLeads - totalLeadsAdded

  if (totalLeadsAdded === 0) return '30 min'

  let estimatedTime = remainingLeads * processingRatePerLead

  const minTime = Math.max(30, 60 - Math.floor(Math.max(0, (35000 - totalLeads) / 1000)))
  estimatedTime = Math.max(estimatedTime, minTime)

  if (estimatedTime >= 60) {
    const hours = Math.floor(estimatedTime / 60)
    const minutes = Math.ceil(estimatedTime % 60)
    return minutes > 0 ? `${hours}h ${minutes} min` : `${hours}h`
  }
  return `${Math.ceil(estimatedTime)} min`
}
