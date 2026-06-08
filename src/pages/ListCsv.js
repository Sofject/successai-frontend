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
import { useCreateLeadsListMutation } from 'src/services/lists-service.js'
import FileUploadCsv from '../components/emailAccounts/FileUploadCsv.js'
import {
  filterLeads,
  handleDialogUploadAllClick,
  handleSelectTypeChange,
  selectionsList,
  selectionsFilters,
  updateLeadsList
} from '../components/campaigns/commonFunctions.js'
import { useSelector } from 'react-redux'
import { useBillingUsageQuery } from 'src/services/billing-service.js'
import { useGetCustomAttributesQuery } from 'src/services/intercom-service.js'
import { LEAD_SOURCE } from '../components/campaigns/enums/leadSource.js'

const ListCsv = ({
  selectedList,
  onLeadsCreate,
  setSnackbarMsg,
  setSnackbarOpen,
  filter = null,
  onChange = null,
  setOpenModal = null,
  setIsImportLeadsDialogOpen,
  exactTotalCount,
  refetchLeads,
  refetchLists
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
  const [open, setOpen] = useState(false)
  const [stats, setStats] = useState({})
  const maxSizeInBytes = 20 * 1024 * 1024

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
    updateLeadsList({
      data,
      selectionsList,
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
                            : selectionsList.find((filter) => filter.label === key)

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
            function readNextChunk() {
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

  const [createLeadsList, { isLoading: isUploading }] = useCreateLeadsListMutation()

  const onUploadAllClick = async () => {
    try {
    const { validLeads, invalidEmails } = filterLeads(leads)

    if (!validLeads || validLeads.length === 0) {
      toast.error('Please select a valid email.');
      return;
    }

      if (verifyLeads && validLeads.length > bounceCredits ){
        toast.error('Insufficient Lead Verification Credits: Please add more credits');
        return;
      }

    if (selectedList && exactTotalCount + validLeads.length > 10000) {
      toast.error('You can add only up to 10,000 leads to a single list.');
      return;
    }

    toast.success(`Number of validLeads leads  ${validLeads.length}`)
    if (invalidEmails.length > 0){
      toast.error(`Number of invalidEmails leads ${invalidEmails.length}`)
    }

    const chunkArray = (array, size) => {
      const result = [];
      for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
      }
      return result;
    };

    let createdLeads = [];

    if (validLeads.length > 5000) {
      const leadChunks = chunkArray(validLeads, 5000);

      for (const chunk of leadChunks) {
        const { createdLeads: batchCreatedLeads } = await createLeadsList({
          id: selectedList,
          data: {
            leads: chunk,
            checkDuplicates,
            verifyLeads,
            stats: true,
            workspaceId,
            selectedList
          }
        }).unwrap();

        createdLeads = createdLeads.concat(batchCreatedLeads);
      }
    } else {
      const response = await createLeadsList({
        id: selectedList,
        data: {
          leads: validLeads,
          checkDuplicates,
          verifyLeads,
          stats: true,
          workspaceId,
          selectedList
        }
      }).unwrap();

      createdLeads = response.createdLeads;
    }

    setOpen(false)
    setSnackbarOpen(false)
    setIsImportLeadsDialogOpen(false)
    toast.success(`Number of leads added in the list is ${createdLeads}`)
    refetchLeads();
    refetchLists();
    } catch (error) {
      toast.error(error?.data?.error?.description)
    }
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
      bounceCredits,
      verifyLeads,
      stats,
      onLeadsCreate,
      // campaign,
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
                    selections={filter === true ? selectionsFilters : selectionsList}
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
                      disabled={true}
                      icon={<OffCheckboxCustomIcon />}
                      checkedIcon={<OnCheckboxCustomIcon />}
                      checked={checkDuplicates}
                      onChange={(e, value) => setCheckDuplicates(value)}
                    />
                  }
                  label='Check for duplicates across all List'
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
            {isUploading 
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
        <DialogContent>
          <Typography sx={{ fontSize: '16px', fontWeight: '500' }}>
            This will upload{' '}
            <Typography component='span' color='blue'>
              {stats.uploadedCount}{' '}
            </Typography>{' '}
            contacts to your campaign .{' '}
            <Typography component='span' color='blue'>
              {' '}
              {(stats?.emailCampaignCount ?? 0) +
                (stats?.duplicateEmailsCount ?? 0) +
                (stats?.invalidEmailCount ?? 0)}{' '}
            </Typography>{' '}
            contacts had errors.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center' }}>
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
          >
            {isUploading 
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
    </Box>
  )
}

export default ListCsv
