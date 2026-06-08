import { toast } from 'react-hot-toast'
import _ from 'lodash'
import { emailRegex } from 'src/utils/util'

export const selections = [
  {
    label: 'Email',
    value: 'email'
  },
  {
    label: 'First Name',
    value: 'firstName'
  },
  {
    label: 'Last Name',
    value: 'lastName'
  },
  {
    label: 'Company Name',
    value: 'companyName'
  },
  {
    label: 'Phone',
    value: 'phone'
  },
  {
    label: 'Website',
    value: 'website'
  },
  {
    label: 'Location',
    value: 'location'
  },
  {
    label: 'iceBreaker',
    value: 'iceBreaker'
  },
  {
    label: 'Title',
    value: 'title'
  },
  {
    label: 'Linkedin Url',
    value: 'linkedInUrl'
  },
  {
    label: 'Link',
    value: 'link'
  },
  {
    label: 'Custom Variable',
    value: 'Custom_Variable'
  },
  {
    label: 'Do not import',
    value: 'DO_NOT_IMPORT'
  }
]

export const selectionsList = [
  {
    label: 'Name',
    value: 'name'
  },
  {
    label: 'Email',
    value: 'email'
  },
  {
    label: 'First Name',
    value: 'first_name'
  },
  {
    label: 'Last Name',
    value: 'last_name'
  },
  {
    label: 'Company Name',
    value: 'company'
  },
  {
    label: 'Phone',
    value: 'phone_numbers'
  },
  {
    label: 'Location',
    value: 'location'
  },
  {
    label: 'Title',
    value: 'title'
  },
  {
    label: 'Industry',
    value: 'industry'
  },
  {
    label: 'Linkedin Url',
    value: 'linkedin_url'
  },
  {
    label: 'Do not import',
    value: 'DO_NOT_IMPORT'
  }
]
export const selectionsFilters = [
  {
    label: 'Compnay',
    value: 'company'
  },
  {
    label: 'Do not import',
    value: 'DO_NOT_IMPORT'
  }
]

export const handleDialogUploadAllClick = async ({
  setOpen,
  isUploading,
  setSnackbarOpen,
  setSnackbarMsg,
  leads,
  checkDuplicates,
  bounceCheck,
  verifyLeads,
  bounceCredits,
  stats,
  onLeadsCreate,
  campaign,
  createLeads,
  invalidEmails,
  totalLeads,
  workspaceId,
  createLeadSource = null
}) => {
  if (leads[0]?.email === undefined) {
    toast.error('Email parameter is mandatory...')
    return
  }
  setOpen(false)
  if (isUploading) return
  try {
    let totalCreatedLeads = []
    let blockLeads = 0
    let globalBlockedLeads = 0
    let statusLeadWorker = false

    if (verifyLeads && totalLeads?.length > bounceCredits) {
      toast.error('You don\'t have enough lead verification credits.')
      return
    }
    setSnackbarOpen(true)

    setSnackbarMsg('Uploading leads...')
    const limit = 5000
    const total = totalLeads?.length
    for (let i = 0; i < total; i += limit) {
      const start = i
      const end = i + limit > total ? i + (total % limit) : i + limit

      const { createdLeads, blockLeadsCount, globalBlockedLeadsCount, leadWorker } = await createLeads({
        id: campaign._id,
        data: {
          leads: checkDuplicates ? stats.leads.slice(start, end) : leads.slice(start, end),
          checkDuplicates,
          bounceCheck,
          verifyLeads,
          workspaceId,
          source: createLeadSource
        }
      }).unwrap()
      blockLeads = blockLeads + blockLeadsCount
      globalBlockedLeads = globalBlockedLeads + globalBlockedLeadsCount
      totalCreatedLeads = [...totalCreatedLeads, ...createdLeads]
      statusLeadWorker = leadWorker
      setSnackbarMsg(`${end} / ${total} leads uploading`)
    }
    onLeadsCreate(true)

    setTimeout(() => {
      setSnackbarOpen(false)
      if (!statusLeadWorker) {
        toast.success(`${totalCreatedLeads.length} out of ${total} uploaded successfully!`)
      } else {
        toast.success('Leads are being verified. This may take 5-10 minutes.', { autoClose: 6000 })
      }

      if (blockLeads > 0) {
        toast.error(`${blockLeads} contacts were blocked by your blocklist.`, {
          duration: 5000
        })
      }
      if (globalBlockedLeads > 0) {
        toast.error(`${globalBlockedLeads} bounced leads skipped.`, {
          duration: 5000
        })
      }
      if (invalidEmails?.length > 0) {
        toast.error(`${invalidEmails?.length} email(s) are invalid.`, {
          duration: 5000
        })
      }
      if (statusLeadWorker && totalCreatedLeads.length > 0) {
        setTimeout(() => {
          onLeadsCreate(true)
        }, 4000)
      }
    }, 1500)
  } catch (error) {
    setSnackbarOpen(false)
    toast.error(error.data.error.message)
  }
}

export const handleUploadAllClick = async ({
  checkDuplicates,
  bounceCheck,
  verifyLeads,
  bounceCredits,
  leads,
  duplicateCheck,
  setStats,
  setOpen,
  campaign,
  workspaceId
}) => {
  try {
    const { createdLeads } = await duplicateCheck({
      id: campaign._id,
      data: {
        leads,
        checkDuplicates,
        bounceCheck,
        verifyLeads,
        stats: true,
        workspaceId
      }
    }).unwrap()
    setStats(createdLeads)
    setOpen(true)
  } catch (error) {
    toast.error(error.data.error.message)
  }
}

export const handleSelectTypeChange = ({
  column,
  selection,
  index,
  selectionValue,
  setSelectionValue,
  csvData,
  filter,
  setCsvData,
  onLeadsUpdate
}) => {
  const newSelectionValue = [...selectionValue]
  let textTitle
  if (selection.textTitle) {
    textTitle = selection.textTitle
    delete selection.textTitle
  }
  newSelectionValue[index] = selection
  setSelectionValue(newSelectionValue)
  let newData = {}
  const updatedCsvData = csvData.map((row) =>
    row.map((cell) => {
      if (textTitle) {
        if (cell.column === column) {
          newData = { ...cell, type: selection.value }
          row.map((innerCell) => {
            if (innerCell.column === textTitle) {
              newData = { ...newData, textValue: innerCell.value, textType: textTitle }
            }
            return innerCell
          })
        } else {
          return filter ? { ...cell, type: 'DO_NOT_IMPORT' } : cell
        }
        if (newData?.column && newData?.textType) {
          return newData
        }
      } else {
        if (cell.column === column) {
          return { ...cell, type: selection.value }
        } else {
          return filter ? { ...cell, type: 'DO_NOT_IMPORT' } : cell
        }
      }
      return cell
    })
  )
  setCsvData(updatedCsvData)
  onLeadsUpdate(updatedCsvData)
}

export const updateLeads = ({
  data,
  selections,
  filter,
  setLeads
}) => {
  const validFieldNames = new Set(['companyName', 'firstName', 'location', 'title', 'lastName', 'email', 'iceBreaker', 'phone', 'website', 'link', 'linkedInUrl', 'DO_NOT_IMPORT', 'Custom_Variable'])
  const validColumnNames = new Set(
    selections.map(item => item.value.toLowerCase().trim())
  )

  const updateLeads = data?.map((row) => {
    const extractedLead = {}
    const remainingLead = []
    row.forEach((cell) => {
      const fieldName = cell?.type
      const columnName = cell?.column.toLowerCase().trim()

      if (fieldName !== 'DO_NOT_IMPORT') {
        const isFieldValid = filter ? fieldName === 'company' : validFieldNames.has(fieldName)

        if (isFieldValid) {
          if ((fieldName === 'Custom_Variable' || fieldName === 'link') && !validColumnNames.has(columnName)) {
            const remainingData = {}
            remainingData.variableTitle = columnName
            remainingData.variableValue = cell?.value

            if (cell?.textType && cell?.textValue) {
              remainingData.type = 'link'
              remainingData.textType = cell?.textType
              remainingData.textValue = cell?.textValue
            }
            remainingLead.push(remainingData)
          } else {
            extractedLead[fieldName] = cell?.value
          }
        }
      }
    })
    return {
      ...extractedLead,
      remainingData: remainingLead
    }
  })

  setLeads(updateLeads)
}

export const updateLeadsList = ({
  data,
  selectionsList,
  filter,
  setLeads
}) => {
  const validFieldNames = new Set(['company', 'first_name', 'location', 'title', 'last_name', 'email', 'name', 'phone', 'linkedin_url', 'industry', 'DO_NOT_IMPORT'])
  const validColumnNames = new Set(
    selectionsList.map(item => item.value.toLowerCase().trim())
  )

  const updateLeads = data?.map((row) => {
    const extractedLead = {}
    const remainingLead = []
    row.forEach((cell) => {
      const fieldName = cell?.type
      const columnName = cell?.column.toLowerCase().trim()

      if (fieldName !== 'DO_NOT_IMPORT') {
        const isFieldValid = filter ? fieldName === 'company' : validFieldNames.has(fieldName)

        if (isFieldValid) {
          if ((fieldName === 'Custom_Variable' || fieldName === 'link') && !validColumnNames.has(columnName)) {
            const remainingData = {}
            remainingData.variableTitle = columnName
            remainingData.variableValue = cell?.value

            if (cell?.textType && cell?.textValue) {
              remainingData.type = 'link'
              remainingData.textType = cell?.textType
              remainingData.textValue = cell?.textValue
            }
            remainingLead.push(remainingData)
          } else {
            extractedLead[fieldName] = cell?.value
          }
        }
      }
    })
    return {
      ...extractedLead,
      remainingData: remainingLead
    }
  })

  setLeads(updateLeads)
}

export const filterLeads = (leads) => {
  const validLeads = []
  const invalidEmails = []

  _.forEach(leads, (lead) => {
    if (
      !_.isNull(lead.email) &&
      !_.isEmpty(lead.email) &&
      emailRegex.test(lead.email)
    ) {
      validLeads.push(lead)
    } else {
      invalidEmails.push(lead.email)
    }
  })

  return {
    validLeads,
    invalidEmails
  }
}

export const handlePaste = (e, quillEditorRef, FILE_SIZE_LIMIT, toast) => {
  e.preventDefault()
  const clipboardData = e.clipboardData
  const items = clipboardData.items

  let imageFound = false

  for (let i = 0; i < items.length; i++) {
    const item = items[i]

    if (item.type.indexOf('image') !== -1) {
      const blob = item.getAsFile()
      imageFound = true

      if (blob.size > FILE_SIZE_LIMIT) {
        toast.error('Pasted image exceeds 4.5 MB. Please use a smaller image.')
        return
      }
      if (typeof window !== 'undefined' && typeof FileReader !== 'undefined') {
        const reader = new window.FileReader()
        reader.onload = (event) => {
          const range = quillEditorRef.current.getEditor().getSelection()
          quillEditorRef.current.getEditor().insertEmbed(range.index, 'image', event.target.result)
        }
        reader.readAsDataURL(blob)
      }
    }
  }

  if (!imageFound) {
    const html = clipboardData.getData('text/html')
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = html

    const images = tempDiv.getElementsByTagName('img')
    for (const img of images) {
      const src = img.src
      if (src.startsWith('data:image/')) {
        const base64Data = src.split(',')[1]
        const byteLength = (base64Data.length * (3 / 4)) - (base64Data.endsWith('==') ? 2 : base64Data.endsWith('=') ? 1 : 0)

        if (byteLength > 4.5 * 1024 * 1024) {
          toast.error('Pasted image exceeds 4.5 MB. Please use a smaller image.')
          return
        }
      }
    }
  }
}

export const handleDrop = (e, quillEditorRef, FILE_SIZE_LIMIT, toast) => {
  e.preventDefault()
  const items = e.dataTransfer.items

  for (let i = 0; i < items.length; i++) {
    const item = items[i]

    if (item.kind === 'file' && item.type.indexOf('image') !== -1) {
      const file = item.getAsFile()
      if (file && file.size > FILE_SIZE_LIMIT) {
        toast.error('Dropped image exceeds 4.5 MB. Please use a smaller image.')
        return
      }
      if (typeof window !== 'undefined' && typeof FileReader !== 'undefined') {
        const reader = new window.FileReader()
        reader.onload = (event) => {
          const range = quillEditorRef.current.getEditor().getSelection()
          quillEditorRef.current.getEditor().insertEmbed(range.index, 'image', event.target.result)
        }
        reader.readAsDataURL(file)
      }
      return
    }
  }
}
