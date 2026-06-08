import { Stack, Chip, Button } from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'

const MAX_VISIBLE_ATTACHMENTS = 3

const FileAttachmentBar = ({ attachments }) => {
  const visibleFiles = attachments.slice(0, MAX_VISIBLE_ATTACHMENTS)
  const hiddenCount = attachments.length - visibleFiles.length

  const handleDownloadAll = () => {
    attachments.forEach(file => {
      const link = document.createElement('a')
      link.href = file.url
      link.download = file.name
      link.click()
    })
  }

  return (
    <Stack
      direction='row'
      alignItems='center'
      flexWrap='wrap'
      spacing={1}
      sx={{
        borderTop: '1px solid #e0e0e0',
        pt: 1.5,
        mt: 2,
        gap: 1
      }}
    >
      {visibleFiles.map((file, i) => (
        <Chip
          key={i}
          label={file.name}
          onClick={() => window.open(file.url, '_blank')}
          onDelete={() => window.open(file.url, '_blank')}
          deleteIcon={<DownloadIcon sx={{ fontSize: 18 }} />}
          variant='outlined'
          sx={{ maxWidth: 180 }}
        />
      ))}

      {hiddenCount > 0 && (
        <Chip
          label={`+${hiddenCount}`}
          sx={{ backgroundColor: '#f1f1f1', cursor: 'default' }}
        />
      )}

      {attachments.length > 0 && (
        <Button
          onClick={handleDownloadAll}
          sx={{ ml: 'auto', fontWeight: 500 }}
          variant='text'
          size='small'
        >
          Download all ({attachments.length})
        </Button>
      )}
    </Stack>
  )
}

export default FileAttachmentBar
