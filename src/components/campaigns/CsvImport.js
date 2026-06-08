import { CloseTwoTone, CloudUploadTwoTone, TaskAlt } from '@mui/icons-material'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme
} from '@mui/material'
import LinearProgress from '@mui/material/LinearProgress'
import Papa from 'papaparse'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon.js'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon.js'
import { UploadColoredIcon } from 'src/assets/general/UploadColoredIcon.js'
import {
  useCreateLeadsMutation,
  useDuplicateCheckMutation
} from 'src/services/campaign-service.js'
import FileUploadCsv from '../emailAccounts/FileUploadCsv.js'
import {
  filterLeads,
  handleDialogUploadAllClick,
  handleSelectTypeChange,
  handleUploadAllClick,
  selections,
  selectionsFilters,
  updateLeads
} from './commonFunctions.js'
import { useSelector } from 'react-redux'
import { useBillingUsageQuery } from 'src/services/billing-service.js'
import { useGetCustomAttributesQuery } from 'src/services/intercom-service.js'
import { LEAD_SOURCE } from './enums/leadSource.js'

const CsvImport = ({
  campaign,
  onLeadsCreate,
  setSnackbarMsg,
  setSnackbarOpen,
  filter = null,
  onChange = null,
  setOpenModal = null
}) => {
  const theme = useTheme()
  const fileInputRef = useRef(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [closeButtonMouseEnter, setCloseButtonMouseEnter] = useState(false)
  const [samples, setSamples] = useState([])
  const [fileColumns, setFileColumns] = useState([])
  const [progress, setProgress] = useState(0)
  const [csvData, setCsvData] = useState([])
  const [leads, setLeads] = useState([])
  const [checkDuplicates, setCheckDuplicates] = useState(true)
  const [verifyLeads, setVerifyLeads] = useState(false)
  const [bounceCheck, setBounceCheck] = useState(true)
  const [open, setOpen] = useState(false)
  const [stats, setStats] = useState({})
  const maxSizeInBytes = 20 * 1024 * 1024
  const [createLeads, { isLoading: isUploading }] = useCreateLeadsMutation()
  const [duplicateCheck, { isLoading: isDupUploading }] = useDuplicateCheckMutation()
  const { data: usage } = useBillingUsageQuery()
  const [workspaceId, setWorkspaceId] = useState()
  const workspace = useSelector((state) => state.workspace)
  const bounceCredits = usage?.bounceCredit
  const userData = useSelector((state) => state.user)
  const { refetch } = useGetCustomAttributesQuery(undefined, {
    skip: userData.isWhiteLabelUser
  })

  useEffect(() => {
    setWorkspaceId(workspace?._id)
  }, [workspace])
  const [selectionValue, setSelectionValue] = useState([])

  const handleDragEnter = (e) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = (e) => {
    handleDragLeave(e)
    const file = e.dataTransfer.files[0]
    handleFileUpload(file)
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files[0]
    handleFileUpload(file)
  }

  const onLeadsUpdate = (data) => {
    updateLeads({
      data,
      selections,
      filter,
      setLeads
    })
  }

  const onTypeChange = (column, selection, index) => {
    handleSelectTypeChange({
      column,
      selection,
      index,
      selectionValue,
      setSelectionValue,
      csvData,
      filter,
      setCsvData,
      onLeadsUpdate
    })
  }
















  const handleFileUpload = (file) => {
    setProgress(0)
    if (file) {
      const allowedTypes = ['text/csv']

      if (file.size > maxSizeInBytes) {
        if (typeof window !== 'undefined' && typeof alert !== 'undefined') {
          window.alert('File length should be less than 20MB')
        }
      } else {
        if (allowedTypes.includes(file.type)) {
          setSelectedFile(file)
          if (typeof window !== 'undefined' && typeof FileReader !== 'undefined') {
            const reader = new window.FileReader()
            const chunkSize = 10 * 1024 // 1 MB chunks (you can adjust this based on your needs)
            let offset = 0
            let totalChunkLoaded = 0
            let content = ''
            reader.onloadend = function () {
              if (reader.error) {
                return
              }
              const snippet1 = new TextDecoder('utf-8').decode(reader.result)
              // Append the chunk data to the content element
              content += snippet1
              // Continue reading the next chunk
              if (offset < file.size) {
                readNextChunk()
                totalChunkLoaded = offset
              } else {
                Papa.parse(content, {
                  header: true, // Treat the first row as headers
                  skipEmptyLines: true,
                  dynamicTyping: true, // Automatically convert numbers and booleans
                  complete: (results) => {
                    const columns = results.meta.fields
                    setFileColumns(columns)
                    const samples = {}
                    for (const col of columns) {
                      const sampleValue = results.data[0][col]
                      samples[col] = sampleValue
                    }
                    setSamples(samples)
                    const leadsArray = []
                    for (const result of results.data) {
                      const lead = []
                      for (const key in result) {
                        if (Object.hasOwnProperty.call(result, key)) {
                          const value = result[key]
                          const datatype = filter
                            ? selectionsFilters.find((filter) => filter.label === key)
                            : selections.find((filter) => filter.label === key)

                          lead.push({
                            column: key,
                            type: datatype ? datatype.value : 'DO_NOT_IMPORT',
                            value
                          })
                        }
                      }
                      leadsArray.push(lead)
                    }
                    setCsvData(leadsArray)
                    onLeadsUpdate(leadsArray)
                  },
                  error: (error) => {
                  }
                })
              }
            }
            reader.onprogress = function (event) {
              if (event.lengthComputable) {
                let progress = Math.round((totalChunkLoaded / file.size) * 100)
                if (file.size <= chunkSize) progress = 100
                progress = progress >= 100 ? 100 : progress
                setProgress(progress)
              }
            }
            function readNextChunk () {
              const blob = file.slice(offset, offset + chunkSize)
              reader.readAsArrayBuffer(blob)
              offset += chunkSize
            }
            // Start reading the first chunk
            readNextChunk()
          }
        } else {
          if (typeof window !== 'undefined' && typeof alert !== 'undefined') {
            window.alert('Only .csv files are allowed.')
          }
        }
      }
    }
  }
  const handleDeleteFile = () => {
    fileInputRef.current.value = ''
    setSelectedFile(null)
    setCloseButtonMouseEnter(false)
    setProgress(0)
    setFileColumns([])
    setCsvData([])
    setLeads([])
    setSelectionValue([])
  }

  const onUploadAllClick = async () => {
    const { validLeads, invalidEmails } = filterLeads(leads)
    await handleUploadAllClick({
      checkDuplicates,
      bounceCheck,
      bounceCredits,
      verifyLeads,
      leads: validLeads,
      duplicateCheck,
      setStats,
      setOpen,
      campaign,
      invalidEmails,
      totalLeads: leads,
      workspaceId
    })
  }

  const handleInitialSelection = (selection) => {
    setSelectionValue((prevSelections) => [...prevSelections, selection])
  }

  const handleCompanies = async () => {
    const allCompanyNames = leads.map((obj) => obj.company)

    if (allCompanyNames.includes(undefined)) {
      toast.error('Select Company Names to import')
      return
    }

    onChange('company_name', allCompanyNames)
    setOpenModal(false)
  }

  const onUploadClick = () => {
    const { validLeads, invalidEmails } = filterLeads(leads)
    handleDialogUploadAllClick({
      setOpen,
      isUploading,
      setSnackbarOpen,
      setSnackbarMsg,
      leads: validLeads,
      checkDuplicates,
      bounceCheck,
      bounceCredits,
      verifyLeads,
      stats,
      onLeadsCreate,
      campaign,
      createLeads,
      invalidEmails,
      totalLeads: leads,
      workspaceId,
      createLeadSource: LEAD_SOURCE.CSV
    })
    if (!userData?.isWhiteLabelUser) refetch()
  }

  const handleClose = () => {
    setOpen(false)
  }

  const filteredFileColumns = fileColumns.filter((column) => column.trim() !== '')

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        width: '100%'
      }}
    >
      <Paper
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        sx={{
          width: '100%',
          height: '260px',
          borderRadius: '12px',
          border: `1px dashed ${theme.palette.primary.main}`,
          mt: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          cursor: 'pointer',
          position: 'relative',
          boxShadow: '0px 12px 15px 0px #4B71970D',
          backgroundColor: '#F2F4F6',
          padding: '0 10px'
        }}
        onClick={() => {
          !closeButtonMouseEnter && fileInputRef.current.click()
        }}
      >
        <input
          type='file'
          multiple
          style={{ display: 'none' }}
          onChange={handleFileInputChange}
          ref={fileInputRef}
          accept='.csv'
          disabled={isUploading}
        />
        {selectedFile
          ? (
            <>
              <Typography
                sx={{
                  fontSize: '20px',
                  fontWeight: 700,
                  lineHeight: '25px',
                  color: `${theme.palette.primary.main}`
                }}
              >
                Size: {(selectedFile.size / 1000).toFixed(2)} KB
              </Typography>
            </>
            )
          : (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2 }}>
              <UploadColoredIcon />
            </Box>
            )}

        <Typography
          sx={{
            fontSize: '20px',
            fontWeight: 700,
            lineHeight: '25px',
            color: `${theme.palette.primary.main}`
          }}
        >
          {selectedFile
            ? selectedFile.name
            : isDragActive
              ? 'Drop the files here ...'
              : 'Drag files to this area or click to pick files.'}
        </Typography>
        {selectedFile && (
          <IconButton
            onMouseEnter={() => {
              setCloseButtonMouseEnter(true)
            }}
            onMouseLeave={() => {
              setCloseButtonMouseEnter(false)
            }}
            sx={{ position: 'absolute', right: 0, top: 0, m: 1 }}
            onClick={handleDeleteFile}
            disabled={isUploading}
          >
            <CloseTwoTone sx={{ color: 'black' }} />
          </IconButton>
        )}
        {selectedFile && (
          <Box sx={{ width: '80%', mt: 2, display: progress === 100 && 'none' }}>
            <LinearProgress variant='determinate' value={progress} />
          </Box>
        )}
      </Paper>
      {selectedFile && progress === 100 && (
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%',
              mt: 2
            }}
          >
            <TaskAlt sx={{ color: 'rgb(33, 111, 237)', mr: 1 }} />
            <Typography sx={{ fontWeight: 600, color: 'rgb(33, 111, 237)' }}>
              Files Processed
            </Typography>
          </Box>
          <TableContainer sx={{ mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell width={360}>Column Name</TableCell>
                  <TableCell width={360}>Select Type</TableCell>
                  <TableCell>Samples</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredFileColumns.map((column, index) => (
                  <FileUploadCsv
                    key={index}
                    column={column}
                    sample={samples[column]}
                    selections={filter === true ? selectionsFilters : selections}
                    onChange={(s) => onTypeChange(column, s, index)}
                    isUploading={isUploading}
                    alreadySelectionValues={selectionValue}
                    setSelectionValue={setSelectionValue}
                    filter={filter}
                    isSelected={
                      csvData?.length > 0 &&
                      Boolean(
                        csvData[0]?.find(
                          (cur) => cur.type !== 'DO_NOT_IMPORT' && cur.column === column
                        )
                      )
                    }
                    samples={samples}
                    onInitialSelection={handleInitialSelection}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {!filter
            ? (
              <Box
                sx={{
                  textAlign: 'center'
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      icon={<OffCheckboxCustomIcon />}
                      checkedIcon={<OnCheckboxCustomIcon />}
                      checked={checkDuplicates}
                      onChange={(e, value) => setCheckDuplicates(value)}
                    />
                }
                  label='Remove Duplicates Across Campaigns'
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '13px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: `${theme.palette.primary.primaryText}`
                    },
                    mt: 2
                  }}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      icon={<OffCheckboxCustomIcon />}
                      checkedIcon={<OnCheckboxCustomIcon />}
                      checked={bounceCheck}
                      onChange={(e, value) => setBounceCheck(value)}
                    />
                  }
                  label='Skip Bounced Leads'
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '13px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: `${theme.palette.primary.primaryText}`
                    },
                    mt: 2
                  }}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      icon={<OffCheckboxCustomIcon />}
                      checkedIcon={<OnCheckboxCustomIcon />}
                      checked={verifyLeads}
                      onChange={(e, value) => setVerifyLeads(value)}
                    />
                }
                  label='Validate Emails'
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '13px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: `${theme.palette.primary.primaryText}`
                    },
                    mt: 2
                  }}
                />
              </Box>
              )
            : (
              <div> </div>
              )}

          <Button
            variant='contained'
            sx={{
              fontSize: '16px',
              px: 3,
              py: 1.5,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: 1
            }}
            onClick={filter ? handleCompanies : checkDuplicates ? onUploadAllClick : onUploadClick}
          >
            {isUploading || isDupUploading
              ? (
                <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                )
              : (
                <CloudUploadTwoTone sx={{ mr: 1 }} />
                )}
            Upload All
          </Button>
        </>
      )}

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle sx={{ fontSize: '25px', color: '#595959', textAlign: 'center' }}>
          Are you sure?
        </DialogTitle>
        <DialogContent sx={{ minWidth: '450px', py: 2, px: 3 }}>
          {stats.uploadedCount > 0 ? (
            <Typography sx={{ fontSize: '16px', fontWeight: '500', mb: 2, color: '#424242' }}>
              This will upload{' '}
              <Typography component='span' sx={{ color: theme.palette.primary.main, fontWeight: '700', fontSize: '18px' }}>
                {stats.uploadedCount}
              </Typography>{' '}
              {stats.uploadedCount === 1 ? 'contact' : 'contacts'} to your campaign.
            </Typography>
          ) : (
            <>
              <Typography sx={{ fontSize: '18px', fontWeight: '600', mb: 1, color: '#d32f2f', textAlign: 'center' }}>
                Cannot upload contacts
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: '500', mb: 2, color: '#757575', textAlign: 'center' }}>
                All contacts had errors and cannot be uploaded:
              </Typography>
            </>
          )}

          {((stats?.emailCampaignCount ?? 0) + (stats?.duplicateEmailsCount ?? 0) + (stats?.invalidEmailCount ?? 0)) > 0 && (
            <Box
              sx={{
                mt: stats.uploadedCount > 0 ? 3 : 2,
                p: 2,
                bgcolor: stats.uploadedCount > 0 ? '#fff3e0' : '#ffebee',
                borderRadius: '8px',
                border: stats.uploadedCount > 0 ? '1px solid #ffb74d' : '1px solid #ef5350'
              }}
            >
              <Typography sx={{
                fontSize: '15px',
                fontWeight: '600',
                mb: 1.5,
                color: stats.uploadedCount > 0 ? '#e65100' : '#d32f2f'
              }}>
                {stats.uploadedCount > 0
                  ? 'The following contacts had errors and will not be uploaded:'
                  : 'Reasons:'}
              </Typography>
              <Box sx={{ pl: 2 }}>
                {stats?.emailCampaignCount > 0 && (
                  <Typography sx={{ fontSize: '14px', mb: 1, color: '#424242', lineHeight: 1.6 }}>
                    • <Typography component='span' sx={{ color: theme.palette.primary.main, fontWeight: '600' }}>{stats.emailCampaignCount}</Typography> contacts already exist in your campaigns
                  </Typography>
                )}
                {stats?.duplicateEmailsCount > 0 && (
                  <Typography sx={{ fontSize: '14px', mb: 1, color: '#424242', lineHeight: 1.6 }}>
                    • <Typography component='span' sx={{ color: theme.palette.primary.main, fontWeight: '600' }}>{stats.duplicateEmailsCount}</Typography> duplicate emails within your file
                  </Typography>
                )}
                {stats?.invalidEmailCount > 0 && (
                  <Typography sx={{ fontSize: '14px', mb: 1, color: '#424242', lineHeight: 1.6 }}>
                    • <Typography component='span' sx={{ color: theme.palette.primary.main, fontWeight: '600' }}>{stats.invalidEmailCount}</Typography> invalid email addresses
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', pb: 2 }}>
          {stats.uploadedCount > 0 && (
            <Button
              onClick={onUploadClick}
              variant='contained'
              sx={{
                fontSize: '16px',
                borderRadius: '12px',
                px: 2.5,
                py: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mt: 1
              }}
              disabled={isUploading || isDupUploading}
            >
              {isUploading || isDupUploading ? (
                'Uploading...'
              ) : (
                <>
                  <CloudUploadTwoTone sx={{ mr: 1 }} />
                  Upload
                </>
              )}
            </Button>
          )}
          <Button
            variant='outlined'
            onClick={handleClose}
            sx={{
              color: 'Black',
              fontSize: '16px',
              borderRadius: '12px',
              px: 3.2,
              py: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: 1,
              '&:hover': {
                backgroundColor: '#f5f5f5',
                color: 'black'
              }
            }}
          >
            {stats.uploadedCount > 0 ? 'Cancel' : 'Close'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CsvImport
