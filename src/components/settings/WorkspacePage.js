import React, { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Select,
  MenuItem,
  Typography,
  Avatar,
  Tabs,
  Tab,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  Menu,
  IconButton,
  Autocomplete,
  Chip,
  styled,
  InputAdornment
} from '@mui/material'
import MoreHoriz from '@mui/icons-material/MoreHoriz'
import PropTypes from 'prop-types'
import { useTheme } from '@emotion/react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'

import { useGetMeQuery, useGetWorkSpaceUserMutation } from 'src/services/user-service'
import { timezoneArray } from 'src/assets/data'
import {
  useDeleteMemberMutation,
  useGetCurrentWorkSpaceMutation,
  useGetMembersMutation,
  useSendInvitationMutation,
  useUpdateMemberRoleMutation,
  useUpdateWorkSpaceNameMutation
} from 'src/services/workSpace-service'
import toast from 'react-hot-toast'
import { CopyAll } from '@mui/icons-material'

import { useSelector } from 'react-redux'
import Pagination from '../Pagination'
import CommonUpgradeModal from 'src/components/leadsFinder/filters/commonUpgradeModal'
import { KeywordsIcon } from 'src/icons/Keywords'
import LockIcon from '@mui/icons-material/Lock'
import useUserVerification from 'src/hooks/useUserVerification'
import { stringAvatar } from '@utils/inboxHubUtils'
import { SBSearch } from '@assets/sidebar/SBSearch'
import DeleteDialog from '@components/DeleteDialog'

const StyledTabs = styled(Tabs)(({ theme }) => ({
  backgroundColor: '#E1E3EC',
  minHeight: '44px',
  padding: 4,
  width: '100%',
  maxWidth: '488px',
  border: '1px solid #D7D9E6',
  borderRadius: '8px',
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    maxWidth: '100%'
  },
  '& .MuiTabs-indicator': {
    height: '100%',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: 'white',
    zIndex: 0
  },
  '& .MuiTabs-flexContainer': {
    [theme.breakpoints.down('md')]: {
      justifyContent: 'flex-start'
    }
  },
  '& .MuiTabs-scrollButtons': {
    color: theme.palette.text.secondary,
    '&.Mui-disabled': {
      opacity: 0.3
    }
  }
}))

const StyledTab = styled(Tab)(({ theme }) => ({
  color: theme.palette.text.secondary,
  minHeight: '36px',
  zIndex: 1,
  textTransform: 'none',
  fontWeight: 600,
  borderRadius: '6px',
  fontSize: '14px',
  minWidth: '50%',
  '&.Mui-selected': {
    color: theme.palette.primary.main
  }
}))
function CustomTabPanel (props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
      style={{ width: '100%' }}
    >
      {value === index && (
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minWidthidth: '100%' }}>
          {children}
        </Box>
      )}
    </div>
  )
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
}

const WorkspacePage = ({ tab, setSelectedTimeline, canEdit }) => {
  const workspace = useSelector((state) => state.workspace)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)
  const [getCurrentWorkSpace] = useGetCurrentWorkSpaceMutation()
  const [updateWorkSpaceName] = useUpdateWorkSpaceNameMutation()
  const [getWorkSpaceUser] = useGetWorkSpaceUserMutation()
  const [getMembers] = useGetMembersMutation()
  const [sendInvitation] = useSendInvitationMutation()
  const [deleteMember] = useDeleteMemberMutation()
  const [updateMemberRole] = useUpdateMemberRoleMutation()
  const { data: userData } = useGetMeQuery()
  const [originalWorkspaceName, setOriginalWorkspaceName] = useState('')
  const workspaceID = workspace?._id
  const [timezone, setTimezone] = useState('')
  const [user, setUser] = useState({})
  const [pendingMembers, setPendingMembers] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [teamMembersPage, setTeamMembersPage] = useState(1)
  const [teamMembersTotal, setTeamMembersTotal] = useState(0)
  const [teamMembersLimit, setTeamMembersLimit] = useState(10)
  const [pendingMembersPage, setPendingMembersPage] = useState(1)
  const [pendingMembersTotal, setPendingMembersTotal] = useState(0)
  const [pendingMembersLimit, setPendingMembersLimit] = useState(10)
  const [isUpgradePlanDialogOpen, setIsUpgradePlanDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const { isFreeUser } = useUserVerification()

  const [value, setValue] = useState(
    tab === 'Team Members' ? 0 : tab === 'Pending Invitations' ? 1 : 0
  )
  const [searchQuery, setSearchQuery] = useState('')

  const handleChange = (event, newValue) => {
    setValue(newValue)
    setSearchQuery('') // Reset search when changing tabs
    if (newValue === 0) {
    }
  }

  const filterMembers = (members, query) => {
    if (!query) return members
    const lowercaseQuery = query.toLowerCase()
    return members.filter(member =>
      member.email?.toLowerCase().includes(lowercaseQuery) ||
      (member.displayName || extractNameFromEmail(member?.email))?.toLowerCase().includes(lowercaseQuery) ||
      member.role?.toLowerCase().includes(lowercaseQuery)
    )
  }
  useEffect(() => {
    setValue(tab === 'Team Members' ? 0 : tab === 'Pending Invitations' ? 1 : 0)
  }, [tab])

  const openDialog = () => {
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
  }
  const theme = useTheme()

  const currentWorkspace = async () => {
    if (userData?._id) {
      const currentWorkspace = await getCurrentWorkSpace(userData?.currentWorkspace)
      setOriginalWorkspaceName(currentWorkspace?.data?.name || '')
      setTimezone(currentWorkspace?.data?.timezone)
    }
  }

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(workspaceID).then(() => {
      toast.success('Workspace ID copied to clipboard')
    })
  }

  const getUser = async () => {
    const user = await getWorkSpaceUser(workspace?.createdBy).unwrap()
    setUser(user)
  }
  useEffect(() => {
    currentWorkspace()
    fetchPendingMembers()
  }, [])

  useEffect(() => {
    if (workspace?._id) {
      getUser()
      fetchTeamMembers()
      fetchPendingMembers()
      setTimezone(workspace?.timezone)
    }
  }, [workspace])

  const fetchTeamMembers = async () => {
    try {
      const { data } = await getMembers({ id: workspaceID, status: 'accepted' })
      setTeamMembers(data)
      // Add 1 to account for the owner who is always present
      setTeamMembersTotal(data.length + 1)
    } catch (error) {
      toast.error(`Error fetching members: ${error.message || error}`)
      throw error
    }
  }

  const fetchPendingMembers = async () => {
    try {
      const { data } = await getMembers({ id: workspace?._id, status: 'pending' })
      setPendingMembers(data)
      setPendingMembersTotal(data.length)
    } catch (error) {
      toast.error(`Error fetching members: ${error.message || error}`)
      throw error
    }
  }

  const handleRemoveMemberClick = async (member, isInvitation = false) => {
    if (member._id) {
      await deleteMember(member?._id)
      let message = 'Member deleted from workspace.'
      if (isInvitation) {
        message = 'Invitation cancelled successfully.'
      }
      toast.success(message)
      fetchTeamMembers()
      fetchPendingMembers()
      setIsDeleteDialogOpen(false)
    }
  }

  const extractNameFromEmail = (email) => {
    const name = email.split('@')[0]
    return name.charAt(0).toUpperCase() + name.slice(1)
  }

  const handleViewAccessChange = async (event, memberId) => {
    const role = event?.target?.value
    if (!role) {
      return
    }
    const { message } = await updateMemberRole({
      id: memberId,
      data: {
        role
      }
    }).unwrap()
    toast.success(message)
    const updatedPendingMembers = pendingMembers.map((member) =>
      member._id === memberId ? { ...member, role } : member
    )

    const updatedTeamMembers = teamMembers.map((member) =>
      member._id === memberId ? { ...member, role } : member
    )

    setPendingMembers(updatedPendingMembers)
    setTeamMembers(updatedTeamMembers)
  }

  const handleTeamMembersLimitChange = (event) => {
    setTeamMembersLimit(event.target.value)
    setTeamMembersPage(1)
  }

  const handlePendingMembersLimitChange = (event) => {
    setPendingMembersLimit(event.target.value)
    setPendingMembersPage(1)
  }

  const validationSchema = Yup.object({
    email: Yup.string().email('Invalid email format').required('Email is required'),
    role: Yup.string()
      .oneOf(['Admin', 'Editor', 'Viewer'], 'Invalid role')
      .required('Role is required')
  })

  const handleSubmit = async (values, { setSubmitting, resetForm, setFieldError }) => {
    const { email, role } = values
    const trimmedEmail = email.trim()

    // Check if the user is trying to invite themselves
    if (user?.email === trimmedEmail) {
      toast.error("You can't send an invite to the workspace owner.")
      setSubmitting(false)
      return
    }

    try {
      // Call the API to send an invitation
      const { data } = await sendInvitation({
        id: workspaceID,
        email: trimmedEmail.toLowerCase(),
        role
      })

      if (data?.message === 'Already invited') {
        setFieldError('email', 'This member has already been invited.')
      } else {
        toast.success(data?.message)
        fetchPendingMembers()
        resetForm()
        closeDialog() // Close the dialog
      }
    } catch (error) {
      toast.error('Failed to send the invitation. Please try again.')
    } finally {
      setSubmitting(false) // Stop the submitting state
    }
  }
  const handleResendInvitation = async (member) => {
    const { data } = await sendInvitation({
      id: member?.workspaceId,
      email: member?.email,
      role: member?.role
    })
    toast.success(data?.message)
  }

  const initialValuesWorkSpace = {
    workspaceName: originalWorkspaceName || '',
    timezone: timezoneArray.find((option) => option?.value === timezone) || null
  }

  const validationSchemaWorkSpace = Yup.object({
    workspaceName: Yup.string()
      .trim()
      .required('Workspace name is required')
      .min(3, 'Workspace name must be at least 3 characters long'),
    timezone: Yup.object().nullable().required('Default Timezone is required')
  })

  const handleSubmitWorkSpace = async (values, { setSubmitting, setFieldError }) => {
    const { workspaceName, timezone } = values
    const trimmedName = workspaceName.trim()
    try {
      const { message, workSpace } = await updateWorkSpaceName({
        id: workspaceID,
        data: {
          name: trimmedName === originalWorkspaceName ? '' : trimmedName,
          timezone: timezone?.value
        }
      }).unwrap()

      if (message === 'Workspace with same name already exist') {
        toast.error('Workspace with the same name already exists')
        return
      }
      setSelectedTimeline(workSpace)
      setOriginalWorkspaceName(trimmedName)
      setTimezone(timezone?.value)
      toast.success(message)
    } catch (err) {
      toast.error('An error occurred while updating the workspace')
    } finally {
      setSubmitting(false)
    }
  }

  // Combine owner and team members into a single array
  const allMembers = useMemo(() => {
    const combined = [
      {
        ...user,
        isOwner: true,
        displayName: user?.name?.first && user?.name?.last
          ? `${user.name.first} ${user.name.last}`
          : 'Supr Admin',
        role: 'Owner',
        lastActivity: new Date().toLocaleString() || 'No Date & Time Available'
      },
      ...(teamMembers || []).map((member, index) => ({
        ...member,
        isOwner: false,
        displayName: extractNameFromEmail(member?.email) || `Member Name ${index + 1}`,
        lastActivity: new Date(member?.createdAt).toLocaleString() || 'No Date & Time Available'
      }))
    ]

    // Apply search filter
    const filteredMembers = filterMembers(combined, searchQuery)

    // Calculate pagination slice
    const startIndex = (teamMembersPage - 1) * teamMembersLimit
    const endIndex = startIndex + teamMembersLimit
    return filteredMembers.slice(startIndex, endIndex)
  }, [user, teamMembers, teamMembersPage, teamMembersLimit, searchQuery])

  return (
    <>
      <Box
        sx={{
          padding: { xs: 2, sm: 4 },
          backgroundColor: '#fff',
          minHeight: '100vh',
          border: '1px solid #D7D9E6',
          borderRadius: '8px'
        }}
      >
        <Box sx={{ alignItems: 'center', gap: '8px' }}>
          <Typography variant='h6' sx={{ mb: 2 }}>
            Workspace
          </Typography>
        </Box>

        <Formik
          initialValues={initialValuesWorkSpace}
          validationSchema={validationSchemaWorkSpace}
          onSubmit={handleSubmitWorkSpace}
          enableReinitialize
        >
          {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
            <Form>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'stretch', sm: 'center' },
                  gap: '20px',
                  marginTop: 5
                }}
              >
                <Box sx={{ position: 'relative', width: { xs: '100%', sm: '400px' } }}>
                  <TextField
                    label='Workspace Name'
                    variant='outlined'
                    size='small'
                    name='workspaceName'
                    value={values.workspaceName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    sx={{ width: '100%' }}
                    error={touched.workspaceName && Boolean(errors.workspaceName)}
                    helperText={touched.workspaceName && errors.workspaceName}

                  />

                  <Typography
                    sx={{
                      color: '#8181B0',
                      fontSize: '13px',
                      position: 'absolute',
                      marginTop: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    Workspace ID: {workspaceID}
                    <IconButton size='small' onClick={handleCopyToClipboard}>
                      <CopyAll sx={{ fontSize: '16px' }} />
                    </IconButton>
                  </Typography>
                </Box>

                {/* Timezone Autocomplete */}
                <Autocomplete
                  freeSolo
                  id='timezone-autocomplete'
                  disableClearable
                  options={timezoneArray}
                  getOptionLabel={(option) => option.label}
                  value={
                    timezoneArray.find((option) => option.value === values.timezone?.value) || null
                  }
                  onChange={(event, value) => setFieldValue('timezone', value)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label='Default Timezone'
                      variant='outlined'
                      size='small'
                      sx={{
                        width: { xs: '100%', sm: '400px' },
                        mt: { xs: 4, sm: 0 }
                      }}
                      error={touched.timezone && Boolean(errors.timezone)}
                      helperText={touched.timezone && errors.timezone}
                    />
                  )}
                />
              </Box>
              <Box sx={{ mt: 5 }}>
                <Button
                  type='submit'
                  variant='contained'
                  disabled={
                    isSubmitting ||
                    (values?.workspaceName.trim() === originalWorkspaceName &&
                      values?.timezone?.value === timezone) || !canEdit
                  }
                  sx={{
                    bgcolor: `${theme.palette.primary.main}`,
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: '8px',
                    marginTop: '10px',
                    '&:hover': {
                      backgroundColor: `${theme.palette.primary.main}`
                    },
                    mb: 2
                  }}
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </Box>
            </Form>
          )}
        </Formik>

        <Divider
          sx={{
            my: 4,
            borderColor: '#e0e0e0',
            borderWidth: '1px',
            width: '100%',

            position: 'relative',
            '::before, ::after': {
              borderColor: '#e0e0e0'
            },
            color: '#555',
            fontWeight: 500
          }}
        />
        {/* Header Section */}
        <Box>
          <Typography variant='h6' fontWeight='bold' sx={{ marginBottom: '10px' }}>
            Members
          </Typography>
          <Typography sx={{ fontWeight: 400, fontSize: '13px', color: '#8181B0' }}>
            Manage all workspace members and pending invitations.
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            marginBottom: '16px',
            mt: 2,
            gap: { xs: 2, sm: 0 },
            flexWrap: 'wrap'
          }}
        >
          <StyledTabs
            value={value}
            onChange={handleChange}
            aria-label='Members tabs'
          >
            <StyledTab label='Team Members' />
            <StyledTab label='Pending Invitations' />
          </StyledTabs>
          <Box sx={{
            display: 'flex',
            gap: 2,
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center'
          }}
          >
            <TextField
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <IconButton sx={{ width: 32, height: 32 }}>
                      <SBSearch color='rgba(40, 40, 123, 0.5)' />
                    </IconButton>
                  </InputAdornment>
                )
              }}
              variant='outlined'
              sx={{
                width: { xs: '100%', md: 'auto' },
                height: { xs: '38px', md: '42px' },
                border: 'none',
                backgroundColor: 'white',
                '& .MuiOutlinedInput-root': {
                  height: '100%',
                  '& > fieldset': {
                    borderRadius: '8px',
                    borderColor: theme => theme.palette.primary.main
                  },
                  '&:hover > fieldset': {
                    borderColor: theme => theme.palette.primary.main
                  }
                },
                '& div': { pl: 0.3 },
                '& div input': {
                  py: 1.8,
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '16px',
                  letterSpacing: '0em',
                  '&::placeholder': {
                    color: 'rgba(40, 40, 123, 0.5)'
                  }
                }
              }}
              value={searchQuery}
              placeholder='Search member...'
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button
              variant='contained'
              onClick={isFreeUser ? () => setIsUpgradePlanDialogOpen(true) : openDialog}
              disabled={user.isPartner || user.partnerAccountId || !canEdit}
              sx={{
                bgcolor: `${theme.palette.primary.main}`,
                color: `${theme.palette.primary.contrastText}`,
                '&:hover': {
                  bgcolor: `${theme.palette.primary.main}`
                },
                width: { xs: '100%', sm: 'auto' },
                minWidth: { sm: '120px' },
                whiteSpace: 'nowrap',
                fontSize: { xs: '14px', sm: '16px' },
                padding: { xs: '8px 16px', sm: '8px 24px' },
                gap: '10px'
              }}
            >
              {isFreeUser && <LockIcon sx={{ color: '#fff' }} />}
              Invite Member
            </Button>
          </Box>
        </Box>
        <CustomTabPanel value={value} index={0}>
          {
            allMembers.length
              ? (
                <Table sx={{
                  backgroundColor: theme.palette.primary.contrastText,
                  border: 'none',
                  borderCollapse: 'separate',
                  borderSpacing: 0,
                  width: '100%',
                  '& th, & td': {
                    p: '10px 0px',
                    verticalAlign: 'middle'
                  }
                }}
                >
                  <TableBody>
                    {allMembers.map((member, index) => (
                      <TableRow
                        key={member._id || 'owner'}
                        sx={{
                          display: { xs: '', sm: 'table-row' },
                          bgcolor: theme.palette.primary.contrastText,
                          '&:hover': { bgcolor: '#f8f9fa' }
                        }}
                      >
                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === allMembers.length - 1 ? 'none' : '1px solid #f0f0f0',
                            padding: '16px 24px'
                          }}
                        >
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <Avatar {...stringAvatar(
                                member.isOwner
                                  ? `${user?.name?.first || 'S'}`
                                  : `${extractNameFromEmail(member?.email) || '?'} `
                              )}
                              />
                              <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontWeight: 600, fontSize: '14px', color: '#101010', mb: 0.5 }}>
                                  {member.displayName}
                                  <Typography
                                    component='span'
                                    sx={{ fontWeight: 400, fontSize: '14px', color: '#8181B0', ml: 1 }}
                                  >
                                    • {member?.email}
                                  </Typography>
                                </Typography>
                                <Typography sx={{ color: '#8181B0', fontWeight: 400, fontSize: '12px' }}>
                                  {member.lastActivity}
                                </Typography>
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                display: { xs: 'flex', sm: 'none' },
                                mt: 1,
                                width: '100%'
                              }}
                            >
                              {member.isOwner
                                ? (
                                  <Chip
                                    label='Owner'
                                    sx={{
                                      width: '100%',
                                      backgroundColor: '#F2F4F6',
                                      border: '1px solid #E4E4E5',
                                      color: '#92979C',
                                      fontSize: '14px',
                                      fontWeight: 600,
                                      height: '34px',
                                      borderRadius: '6px'
                                    }}
                                  />
                                  )
                                : (
                                  <>
                                    <Box sx={{ width: '50%', pr: 0.5 }}>
                                      <Select
                                        value={member?.role || ''}
                                        size='small'
                                        disabled={!canEdit}
                                        fullWidth
                                        sx={{
                                          borderRadius: '6px',
                                          fontSize: '14px',
                                          fontWeight: 600,
                                          height: '34px',
                                          '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: '#E4E4E5'
                                          }
                                        }}
                                        onChange={(e) => handleViewAccessChange(e, member._id)}
                                      >
                                        <MenuItem value=''>Select role</MenuItem>
                                        <MenuItem value='Admin'>Administrator</MenuItem>
                                        <MenuItem value='Editor'>Editor</MenuItem>
                                        <MenuItem value='Viewer'>View / VA Access</MenuItem>
                                      </Select>
                                    </Box>
                                    <Box sx={{ width: '50%', pl: 0.5 }}>
                                      <Button
                                        variant='outlined'
                                        color='error'
                                        disabled={!canEdit}
                                        onClick={() => handleRemoveMemberClick(member)}
                                        fullWidth
                                        sx={{
                                          textTransform: 'none',
                                          border: '1px solid #E4E4E5',
                                          color: 'error.main',
                                          fontSize: '14px',
                                          fontWeight: 600,
                                          height: '34px',
                                          borderRadius: '6px',
                                          whiteSpace: 'nowrap'
                                        }}
                                      >
                                        Remove
                                      </Button>
                                    </Box>
                                  </>
                                  )}
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === allMembers.length - 1 ? 'none' : '1px solid #f0f0f0',
                            textAlign: 'right',
                            padding: '16px 24px',
                            display: { xs: 'none', sm: 'table-cell' }
                          }}
                        >
                          {member.isOwner
                            ? (
                              <Chip
                                label='Owner'
                                sx={{
                                  backgroundColor: '#F2F4F6',
                                  border: '1px solid #E4E4E5',
                                  color: '#92979C',
                                  fontSize: '14px',
                                  fontWeight: 600,
                                  height: '34px',
                                  borderRadius: '6px',
                                  mr: '8px'
                                }}
                              />
                              )
                            : (
                              <Select
                                value={member?.role || ''}
                                size='small'
                                disabled={!canEdit}
                                sx={{
                                  borderRadius: '6px',
                                  fontSize: '14px',
                                  fontWeight: 600,
                                  minWidth: '140px',
                                  height: '34px',
                                  mr: '8px',
                                  textAlign: 'center',
                                  '& .MuiSelect-select': {
                                    textAlign: 'center'
                                  },
                                  '& .MuiOutlinedInput-notchedOutline': {
                                    borderColor: '#E4E4E5'
                                  }
                                }}
                                onChange={(e) => handleViewAccessChange(e, member._id)}
                              >
                                <MenuItem value=''>Select role</MenuItem>
                                <MenuItem value='Admin'>Administrator</MenuItem>
                                <MenuItem value='Editor'>Editor</MenuItem>
                                <MenuItem value='Viewer'>View / VA Access</MenuItem>
                              </Select>
                              )}
                        </TableCell>

                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === allMembers.length - 1 ? 'none' : '1px solid #f0f0f0',
                            textAlign: 'right',
                            padding: '16px 24px',
                            width: '84px',
                            display: { xs: 'none', sm: 'table-cell' }
                          }}
                        >
                          {!member.isOwner && (
                            <>
                              <Button
                                variant='outlined'
                                color='error'
                                disabled={!canEdit}
                                onClick={() => { setIsDeleteDialogOpen(true) }}
                                sx={{
                                  textTransform: 'none',
                                  border: '1px solid #E4E4E5',
                                  color: 'error.main',
                                  fontSize: '14px',
                                  fontWeight: 600,
                                  width: '100%',
                                  height: '34px',
                                  borderRadius: '6px',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                Remove
                              </Button>
                              <DeleteDialog
                                open={isDeleteDialogOpen}
                                onClose={() => { setIsDeleteDialogOpen(false) }}
                                handleDeleteUser={(() => handleRemoveMemberClick(member))}
                                header='Confirm Remove Member'
                                title='Delete Member'
                                subtitle='Are you sure want to delete this member  ?'
                                deleteContent='Delete'
                                cancelContent='Cancel'
                              />
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                )
              : (
                <Typography sx={{ mt: 5 }}>No Team Members..</Typography>
                )
          }
          <Box sx={{ mt: 2, width: '100%' }}>
            <Pagination
              page={teamMembersPage}
              setPage={setTeamMembersPage}
              total={teamMembersTotal}
              length={teamMembers?.length}
              limit={teamMembersLimit}
              handleLimitChange={handleTeamMembersLimitChange}
            />
          </Box>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          {
            pendingMembers.length
              ? (
                <Table sx={{
                  backgroundColor: theme.palette.primary.contrastText,
                  border: 'none',
                  borderCollapse: 'separate',
                  borderSpacing: 0,
                  width: '100%',
                  '& th, & td': {
                    p: '10px 0px',
                    verticalAlign: 'middle'
                  }
                }}
                >
                  <TableBody>
                    {filterMembers(pendingMembers, searchQuery).map((member, index) => (
                      <TableRow
                        key={member._id}
                        sx={{
                          display: { xs: '', sm: 'table-row' },
                          bgcolor: theme.palette.primary.contrastText,
                          '&:hover': { bgcolor: '#f8f9fa' }
                        }}
                      >
                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === filterMembers(pendingMembers, searchQuery).length - 1 ? 'none' : '1px solid #f0f0f0',
                            padding: '16px 24px'
                          }}
                        >
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <Avatar {...stringAvatar(`${extractNameFromEmail(member?.email) || '?'} `)} />
                              <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontWeight: 600, fontSize: '14px', color: '#101010', mb: 0.5 }}>
                                  {extractNameFromEmail(member?.email) || `Member Name ${index + 1}`}
                                  <Typography
                                    component='span'
                                    sx={{ fontWeight: 400, fontSize: '14px', color: '#8181B0', ml: 1 }}
                                  >
                                    • {member?.email}
                                  </Typography>
                                </Typography>
                                <Typography sx={{ color: '#8181B0', fontWeight: 400, fontSize: '12px' }}>
                                  {new Date(member?.createdAt).toLocaleString() || 'Date not provided'}
                                </Typography>
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                display: { xs: 'flex', sm: 'none' },
                                mt: 1,
                                width: '100%',
                                gap: '8px'
                              }}
                            >
                              <Box sx={{ flex: 1 }}>
                                <Select
                                  value={member?.role || ''}
                                  size='small'
                                  disabled={!canEdit}
                                  fullWidth
                                  sx={{
                                    borderRadius: '6px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    height: '34px',
                                    textAlign: 'center',
                                    '& .MuiSelect-select': {
                                      textAlign: 'center'
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderColor: '#E4E4E5'
                                    }
                                  }}
                                  onChange={(e) => handleViewAccessChange(e, member._id)}
                                >
                                  <MenuItem value=''>select option</MenuItem>
                                  <MenuItem value='Admin'>Admin</MenuItem>
                                  <MenuItem value='Editor'>Editor</MenuItem>
                                  <MenuItem value='Viewer'>Viewer</MenuItem>
                                </Select>
                              </Box>
                              <Box sx={{ flex: 1 }}>
                                <Button
                                  variant='outlined'
                                  color='error'
                                  disabled={!canEdit}
                                  onClick={() => handleRemoveMemberClick(member)}
                                  fullWidth
                                  sx={{
                                    textTransform: 'none',
                                    border: '1px solid #E4E4E5',
                                    color: 'error.main',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    height: '34px',
                                    borderRadius: '6px',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  Cancel
                                </Button>
                              </Box>
                              <Box sx={{ width: '34px' }}>
                                <IconButton
                                  size='small'
                                  disabled={!canEdit}
                                  onClick={(event) => setAnchorEl(event.currentTarget)}
                                  sx={{
                                    border: '1px solid #E4E4E5',
                                    borderRadius: '6px',
                                    height: '34px',
                                    width: '34px'
                                  }}
                                >
                                  <MoreHoriz />
                                </IconButton>
                              </Box>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === filterMembers(pendingMembers, searchQuery).length - 1 ? 'none' : '1px solid #f0f0f0',
                            textAlign: 'right',
                            padding: '16px 24px',
                            display: { xs: 'none', sm: 'table-cell' }
                          }}
                        >
                          <Select
                            value={member?.role || ''}
                            size='small'
                            disabled={!canEdit}
                            sx={{
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontWeight: 600,
                              minWidth: '140px',
                              height: '34px',
                              mr: '8px',
                              textAlign: 'center',
                              '& .MuiSelect-select': {
                                textAlign: 'center'
                              },
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#E4E4E5'
                              }
                            }}
                            onChange={(e) => handleViewAccessChange(e, member._id)}
                          >
                            <MenuItem value=''>select option</MenuItem>
                            <MenuItem value='Admin'>Administrator</MenuItem>
                            <MenuItem value='Editor'>Editor</MenuItem>
                            <MenuItem value='Viewer'>Viewer</MenuItem>
                          </Select>
                        </TableCell>

                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === filterMembers(pendingMembers, searchQuery).length - 1 ? 'none' : '1px solid #f0f0f0',
                            textAlign: 'right',
                            padding: '16px 24px',
                            width: '84px',
                            display: { xs: 'none', sm: 'table-cell' }
                          }}
                        >
                          <Button
                            variant='outlined'
                            color='error'
                            disabled={!canEdit}
                            onClick={() => { setIsDeleteDialogOpen(true) }}
                            sx={{
                              textTransform: 'none',
                              border: '1px solid #E4E4E5',
                              color: 'error.main',
                              fontSize: '14px',
                              fontWeight: 600,
                              width: '100%',
                              height: '34px',
                              borderRadius: '6px',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            Cancel invitation
                          </Button>
                          <DeleteDialog
                            open={isDeleteDialogOpen}
                            onClose={() => { setIsDeleteDialogOpen(false) }}
                            handleDeleteUser={(() => handleRemoveMemberClick(member, true))}
                            header='Confirm Cancel Invitation'
                            title='Delete Member Invitation'
                            subtitle='Are you sure wanted to cancel this invitation  ?'
                            deleteContent='Delete'
                            cancelContent='Cancel'
                          />
                        </TableCell>

                        <TableCell
                          sx={{
                            border: 'none',
                            borderBottom: index === filterMembers(pendingMembers, searchQuery).length - 1 ? 'none' : '1px solid #f0f0f0',
                            textAlign: 'right',
                            padding: '16px 24px',
                            width: '50px',
                            display: { xs: 'none', sm: 'table-cell' }
                          }}
                        >
                          <IconButton
                            size='small'
                            disabled={!canEdit}
                            onClick={(event) => setAnchorEl(event.currentTarget)}
                            sx={{
                              border: '1px solid #E4E4E5',
                              borderRadius: '6px',
                              height: '34px',
                              width: '34px'
                            }}
                          >
                            <MoreHoriz />
                          </IconButton>
                          <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={() => setAnchorEl(null)}
                            sx={{
                              '& .MuiPaper-root': {
                                border: '1px solid #D7D9E6',
                                borderRadius: '8px',
                                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                              }
                            }}
                          >
                            <MenuItem
                              onClick={() => {
                                handleResendInvitation(member)
                                setAnchorEl(null)
                              }}
                              sx={{ padding: '8px 16px' }}
                            >
                              Resend invitation email
                            </MenuItem>
                          </Menu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                )
              : (
                <Typography sx={{ mt: 5 }}>No pending invitations...</Typography>
                )
          }
          <Box sx={{ mt: 2, width: '100%' }}>
            <Pagination
              page={pendingMembersPage}
              setPage={setPendingMembersPage}
              total={pendingMembersTotal}
              length={pendingMembers?.length}
              limit={pendingMembersLimit}
              handleLimitChange={handlePendingMembersLimitChange}
            />
          </Box>
        </CustomTabPanel>
      </Box>

      <Dialog open={dialogOpen} onClose={closeDialog} maxWidth='xs' fullWidth>
        <DialogTitle>Invite Member</DialogTitle>
        <DialogContent>
          <Formik
            initialValues={{ email: '', role: '' }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values, handleChange, touched, errors }) => (
              <Form>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    maxWidth: 400,
                    margin: 'auto',
                    mt: 2
                  }}
                >
                  <TextField
                    id='email'
                    name='email'
                    label='Email'
                    variant='outlined'
                    fullWidth
                    value={values.email}
                    onChange={handleChange}
                    error={touched.email && Boolean(errors.email)}
                    helperText={touched.email && errors.email}
                  />

                  <TextField
                    id='role'
                    name='role'
                    label='Role'
                    variant='outlined'
                    select
                    fullWidth
                    value={values.role}
                    onChange={handleChange}
                    error={touched.role && Boolean(errors.role)}
                    helperText={touched.role && errors.role}
                  >
                    <MenuItem value='' disabled>
                      Select role
                    </MenuItem>
                    <MenuItem value='Admin'>Admin</MenuItem>
                    <MenuItem value='Editor'>Editor</MenuItem>
                    <MenuItem value='Viewer'>Viewer</MenuItem>
                  </TextField>

                  <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                    {/* Cancel Button */}
                    <Button
                      type='button'
                      sx={{ marginRight: '10px' }}
                      variant='contained'
                      color='primary'
                      onClick={closeDialog}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                    {/* Submit Button */}
                    <Button
                      type='submit'
                      variant='contained'
                      color='primary'
                      disabled={isSubmitting}
                    >
                      Send Invitation
                    </Button>
                  </Box>
                </Box>
              </Form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>

      <CommonUpgradeModal
        open={isUpgradePlanDialogOpen}
        currentPlan='free'
        closeModal={() => setIsUpgradePlanDialogOpen(false)}
        title='invite members'
        icon={<KeywordsIcon sx={{ stroke: `${theme.palette.primary.main}` }} />}
      />
    </>
  )
}

export default WorkspacePage
