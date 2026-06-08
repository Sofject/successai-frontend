import { useRef, useState } from 'react'
import Papa from 'papaparse'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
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
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  useTheme
} from '@mui/material'
import { CloseTwoTone, CloudUploadTwoTone, TaskAlt } from '@mui/icons-material'
import LinearProgress from '@mui/material/LinearProgress'
import FileUploadRow from './FileUploadRow.js'
import { UploadColoredIcon } from 'src/assets/general/UploadColoredIcon.js'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon.js'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon.js'
import { useAddBlocklistMutation, useDuplicateCheckMutation } from 'src/services/account-service.js'
import { handleDialogUploadAllClick, handleUploadAllClick, updateData } from 'src/utils/util.js'
import { toast } from 'react-hot-toast'
const selectionsEmails = [
  {
    label: 'Email',
    value: 'email'
  },
  {
    label: 'LinkedIn',
    value: 'linkedin'
  },
  {
    label: 'Do not import',
    value: 'DO_NOT_IMPORT'
  }
]

const selectionsDomains = [
  {
    label: 'Domain',
    value: 'domain'
  },
  {
    label: 'Do not import',
    value: 'DO_NOT_IMPORT'
  }
]

const selectionsLeadFinder = [
  {
    label: 'Email',
    value: 'email'
  },
  {
    label: 'LinkedIn',
    value: 'linkedin'
  },
  {
    label: 'Do not import',
    value: 'DO_NOT_IMPORT'
  }
]
const CsvImport = ({ listType, setSnackbarOpen, setSnackbarMsg, onLeadsCreate, leadFinder, setLeadsData, bounceCredits, workspaceId }) => {
  const fileInputRef = useRef(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [closeButtonMouseEnter, setCloseButtonMouseEnter] = useState(false)
  const [samples, setSamples] = useState([])
  const [fileColumns, setFileColumns] = useState([])
  const [progress, setProgress] = useState(0)
  const [csvData, setCsvData] = useState([])
  const [leads, setLeads] = useState([])
  const [domains, setDomains] = useState([])
  const [open, setOpen] = useState(false)
  const [stats, setStats] = useState({})
  const [checkDuplicates, setCheckDuplicates] = useState(true)
  const [addBlocklist, { isLoading: isUploading }] = useAddBlocklistMutation()
  const [duplicateCheck] = useDuplicateCheckMutation()
  const [verifyLeads, setVerifyLeads] = useState(false)
  const theme = useTheme()

  const [selectedColumns, setSelectedColumns] = useState([])
  const [columnMappings, setColumnMappings] = useState({})
  const [activeRow, setActiveRow] = useState(null)

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const isValidLinkedIn = (url) => {
    // Basic LinkedIn URL validation
    const linkedinRegex = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w-]+\/?$/
    return linkedinRegex.test(url)
  }

  const getImportTypes = () => {
    if (leadFinder) {
      return selectionsLeadFinder.filter(type => type.value !== 'DO_NOT_IMPORT')
    } else if (listType === 'email') {
      return selectionsEmails.filter(type => type.value !== 'DO_NOT_IMPORT')
    } else {
      return selectionsDomains.filter(type => type.value !== 'DO_NOT_IMPORT')
    }
  }

  const handleColumnSelect = (columnName, importType, rowIndex) => {
    if (columnName) {
      setActiveRow(importType)
    } else {
      setActiveRow(null)
    }

    // Create a copy of the current selected columns
    const newSelectedColumns = [...selectedColumns]

    const prevColumn = columnMappings[importType]

    if (prevColumn) {
      const prevIndex = newSelectedColumns.indexOf(prevColumn)
      if (prevIndex >= 0) {
        newSelectedColumns.splice(prevIndex, 1)
      }
    }

    // If selecting an email or linkedin column, clear the other type
    if (importType === 'email' || importType === 'linkedin') {
      const otherType = importType === 'email' ? 'linkedin' : 'email'

      // Remove the other type from mappings
      const otherColumn = columnMappings[otherType]
      if (otherColumn) {
        const otherIndex = newSelectedColumns.indexOf(otherColumn)
        if (otherIndex >= 0) {
          newSelectedColumns.splice(otherIndex, 1)
        }

        // Create a new mapping without the other type
        const newMappingsCopy = { ...columnMappings }
        delete newMappingsCopy[otherType]
        setColumnMappings(newMappingsCopy)
      }
    }

    // Add the new column selection
    if (columnName) {
      newSelectedColumns.push(columnName)
    }

    // Update the selected columns
    setSelectedColumns(newSelectedColumns)

    // Update the mappings
    const newMappings = { ...columnMappings }
    if (columnName) {
      newMappings[importType] = columnName
    } else {
      delete newMappings[importType]
    }

    setColumnMappings(newMappings)

    // Process the data with the new mappings
    processDataWithMappings(newMappings)
  }

  // Process the CSV data with the current mappings
  const processDataWithMappings = (mappings) => {
    // Skip processing if mappings are empty
    if (!mappings || Object.keys(mappings).length === 0) return

    if (listType === 'email' || leadFinder) {
      const processedLeads = []

      csvData.forEach(row => {
        const lead = {}
        let isValid = true
        let currentImportType = ''

        // Apply each mapping
        Object.entries(mappings).forEach(([importType, columnName]) => {
          const cellData = row.find(cell => cell.column === columnName)
          if (cellData) {
            // Validate based on import type
            if (importType === 'email' && !isValidEmail(cellData.value)) {
              isValid = false
            } else if (importType === 'linkedin' && !isValidLinkedIn(cellData.value)) {
              isValid = false
            }

            lead[importType] = cellData.value
            currentImportType = importType
          }
        })

        // Only add the lead if it has at least one property and all validations passed
        if (Object.keys(lead).length > 0 && isValid) {
          if (currentImportType === 'email') {
            processedLeads.push(lead.email)
          } else if (currentImportType === 'linkedin') {
            processedLeads.push(lead.linkedin)
          }
        }
      })

      setLeads(processedLeads)
    } else {
      // Process for domains
      const processedDomains = []

      csvData.forEach(row => {
        const domain = {}
        let isValid = true

        // Apply each mapping
        Object.entries(mappings).forEach(([importType, columnName]) => {
          const cellData = row.find(cell => cell.column === columnName)
          if (cellData) {
            // Validate based on import type
            if (importType === 'email' && !isValidEmail(cellData.value)) {
              isValid = false
            } else if (importType === 'linkedin' && !isValidLinkedIn(cellData.value)) {
              isValid = false
            }

            domain[importType] = cellData.value
          }
        })

        // Only add the domain if it has at least one property and all validations passed
        if (Object.keys(domain).length > 0 && isValid) {
          processedDomains.push(domain)
        }
      })

      setDomains(processedDomains)
    }
  }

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
    handleDragEnter(e)
    const file = e.dataTransfer.files[0]
    handleFileUpload(file)
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files[0]
    handleFileUpload(file)
  }

  const handleFileUpload = (file) => {
    setProgress(0)
    setSelectedColumns([])
    setColumnMappings({})
    setActiveRow(null)
    setIsButtonDisabled(false)
    if (file) {
      const allowedTypes = ['text/csv']
      if (allowedTypes.includes(file.type)) {
        setSelectedFile(file)
        if (typeof window !== 'undefined' && typeof FileReader !== 'undefined') {
          const reader = new window.FileReader()
          const chunkSize = 10 * 1024 // 10 KB chunks
          let offset = 0
          let content = ''

          reader.onprogress = (event) => {
            const { total, loaded } = event
            setProgress((loaded / total) * 100)
          }
          reader.onload = (event) => {
            if (reader.error) {
              throw new Error('Error reading file: ' + reader.error)
            }

            const snippet = new TextDecoder('utf-8').decode(reader.result)
            content += snippet

            if (offset < file.size) {
              readNextChunk()
            } else {
              Papa.parse(content, {
                header: true, // Treat the first row as headers
                skipEmptyLines: true,
                complete: (results) => {
                  const columns = results.meta.fields
                  setFileColumns(columns)
                  let isSampleSet = false
                  const csvData = []

                  results.data.forEach((result, i) => {
                    if (!isSampleSet) {
                      setSamples(Object.values(result))
                      isSampleSet = true
                    }

                    const row = columns.map((key) => {
                      const value = result[key]
                      const type = !leadFinder
                        ? (listType === 'email' ? selectionsEmails : selectionsDomains)
                        : selectionsLeadFinder.find((s) => s.label === key)?.value ||
                        (!leadFinder
                          ? (listType === 'email' ? selectionsEmails : selectionsDomains)
                          : selectionsLeadFinder[
                            !leadFinder
                              ? (listType === 'email' ? selectionsEmails.length : selectionsDomains.length)
                              : selectionsLeadFinder.length - 1
                          ].value)
                      return value ? { type, column: key, value } : null
                    }).filter(Boolean)

                    csvData.push(row)
                  })

                  setCsvData(csvData)
                  updateData(csvData, listType, setLeads, setDomains)
                },
                error: (error) => {
                  throw new Error('CSV parsing error: ' + error.message)
                }
              })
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
        if (typeof window !== 'undefined' && typeof window.alert !== 'undefined') {
          window.alert('Only .csv files are allowed.')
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
    setDomains([])

    setSelectedColumns([])
    setColumnMappings({})
    setActiveRow(null)
    setIsButtonDisabled(false)
  }

  const onUploadClick = () => {
    handleDialogUploadAllClick({
      listType,
      leads,
      domains,
      isUploading,
      checkDuplicates,
      stats,
      addBlocklist,
      setOpen,
      setSnackbarOpen,
      setSnackbarMsg,
      onLeadsCreate,
      workspaceId
    })
  }

  const onUploadAllClick = async () => {
    await handleUploadAllClick(checkDuplicates, listType, leads, domains, duplicateCheck, setStats, setOpen, workspaceId)
  }

  const handleClose = () => {
    setOpen(false)
  }
  const [isButtonDisabled, setIsButtonDisabled] = useState(false)
  const handleClick = () => {
    let isValid = true
    let validData = []

    if (columnMappings.email) {
      validData = leads.filter(email => isValidEmail(email))
      if (validData.length === 0) {
        toast.error('No valid emails found in the selected column.')
        isValid = false
      }
    } else if (columnMappings.linkedin) {
      validData = leads.filter(linkedin => isValidLinkedIn(linkedin))
      if (validData.length === 0) {
        toast.error('No valid LinkedIn URLs found in the selected column.')
        isValid = false
      }
    } else {
      toast.error('Please select either Email or LinkedIn column.')
      isValid = false
    }

    if (verifyLeads && validData.length > bounceCredits) {
      toast.error('Insufficient Lead Verification Credits: Please add more credits')
      return
    }

    if (isValid) {
      setLeadsData(leads, verifyLeads, activeRow)
      setIsButtonDisabled(true)
    }
  }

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
          border: '1px dashed #0071F6',
          mt: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          cursor: 'pointer',
          position: 'relative',
          boxShadow: '0px 12px 15px 0px #4B71970D',
          backgroundColor: '#F2F4F6'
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
                  color: '#0071F6'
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
          sx={{ fontSize: '20px', fontWeight: 700, lineHeight: '25px', color: '#0071F6' }}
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
                  <TableCell width={240}>Import Type</TableCell>
                  <TableCell width={360}>CSV Column</TableCell>
                  <TableCell>Sample Data</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {/* Filter to only show Email */}
                {getImportTypes()
                  .filter(type => type.value === 'email')
                  .map((importType, index) => (
                    <FileUploadRow
                      key={`email-${index}`}
                      importType={importType}
                      availableColumns={fileColumns}
                      samples={samples}
                      onChange={handleColumnSelect}
                      isUploading={isUploading}
                      selectedColumns={selectedColumns}
                      rowIndex={index}
                      isRowDisabled={activeRow === 'linkedin'}
                    />
                  ))}

                {/* OR divider */}
                <FileUploadRow
                  isOr
                />

                {/* Filter to only show LinkedIn */}
                {getImportTypes()
                  .filter(type => type.value === 'linkedin')
                  .map((importType, index) => (
                    <FileUploadRow
                      key={`linkedin-${index}`}
                      importType={importType}
                      availableColumns={fileColumns}
                      samples={samples}
                      onChange={handleColumnSelect}
                      isUploading={isUploading}
                      selectedColumns={selectedColumns}
                      rowIndex={index + 1} // Offset index
                      isRowDisabled={activeRow === 'email'}
                    />
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          {!leadFinder &&
            (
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
                  label='Check for duplicates across existing records'
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '13px',
                      fontWeight: 500,
                      lineHeight: '16px',
                      color: theme.palette.primary.primaryText
                    },
                    mt: 2
                  }}
                />
              </Box>)}
          {leadFinder && (
            <>
              <Box
                sx={{
                  textAlign: 'center',
                  marginTop: '10px'
                }}
              >
                <Typography
                  sx={{ fontSize: '13px', lineHeight: '16px', fontWeight: 500, color: theme.palette.primary.primaryText }}
                >
                  Total{' '}
                  <Box component='span' sx={{ color: theme.palette.primary.dark, fontWeight: 'bold' }}>
                    {leads?.length}
                  </Box>{' '}
                  leads selected. We will charge your credits based on the enrichment results.
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
                      color: theme.palette.primary.primaryText
                    },
                    mt: 2
                  }}
                />
              </Box>
            </>
          )}

          <Box
            sx={{
              textAlign: 'center'
            }}
          />
          {!leadFinder
            ? (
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
                onClick={checkDuplicates ? onUploadAllClick : onUploadClick}
              >
                {isUploading
                  ? (
                    <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                    )
                  : (
                    <CloudUploadTwoTone sx={{ mr: 1 }} />
                    )}
                Upload All
              </Button>
              )
            : (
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
                onClick={handleClick}
                disabled={isButtonDisabled}
              >
                {isUploading
                  ? (
                    <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                    )
                  : (
                    <CloudUploadTwoTone sx={{ mr: 1 }} />
                    )}
                Enrichment
              </Button>)}
          <Dialog open={open} onClose={handleClose}>
            <DialogTitle sx={{ fontSize: '25px', color: '#595959', textAlign: 'center' }}>
              Are you sure?
            </DialogTitle>
            <DialogContent>
              <Typography sx={{ fontSize: '16px', fontWeight: '500' }}>
                This will upload{' '}
                <Typography component='span' color='blue'>
                  {stats.uploadedCount}{' '}
                </Typography>{' '}
                records to your blocklist .{' '}
                <Typography component='span' color='blue'>
                  {' '}
                  {(stats?.itemCampaignCount ?? 0) +
                    (stats?.duplicateItemsCount ?? 0) +
                    (stats?.invalidCount ?? 0)}{' '}
                </Typography>{' '}
                contacts had errors.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center' }}>
              <Button
                onClick={() => {
                  onUploadClick()
                }}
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
              >
                {isUploading || isUploading
                  ? (
                      'Uploading...'
                    )
                  : (
                    <>
                      <CloudUploadTwoTone sx={{ mr: 1 }} />
                      Upload
                    </>
                    )}
              </Button>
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
                    backgroundColor: '#787878'
                  }
                }}
              >
                Cancel
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Box>
  )
}

export default CsvImport
