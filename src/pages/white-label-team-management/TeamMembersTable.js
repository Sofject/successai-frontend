import React, { useState, useEffect } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Avatar,
  MenuItem,
  Box,
  TablePagination,
  IconButton,
  Menu,
  Button,
  Modal
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import { useTheme } from '@mui/material/styles'
import PermissionDialog from './PermissionDialog'
import toast from 'react-hot-toast'
import DeleteMemberOrCancelRequest from './DeleteMeberOrCancelRequestDialog'
import { getFormaDate } from '@pages/manageAccount'
import { useDisableUserMutation, useEnableUserMutation, useGetAllPartnerUsersQuery, useLazyGetUserAuthTokenQuery, useUpdateUserUsageMutation } from '@services/partnerUser-service'
import PlanSelector from '@pages/PlanSelector'
import { OpenSettingsModal } from './OpenSettinsModal'
import ChangePassword from '@pages/ChangePassword'
import ConfirmActionModal from '@pages/confirmActionModal'
import { ForgetPasswordForm } from '@components/auth/forgetPasswordForm'
import LoaderCircle from '@pages/LoaderCircle'

const TeamMembersTable = ({ fetchTeamMembers, teamMembers, handleRemoveMemberClick }) => {
  const theme = useTheme()
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(5)
  const [members, setMembers] = useState([])
  const [anchorEl, setAnchorEl] = useState(null)
  const [currentMember, setCurrentMember] = useState(null)
  const [openManagePermissionsDialog, setOpenManagePermissionsDialog] = useState(false)
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [refetchUser, setRefetchUser] = useState()
  const [redirect, setRedirect] = useState(false)
  const [openSettingsModal, setOpenSettingsModal] = useState(false)
  const [subUserData, setSubUserData] = useState(null)
  const [userId, setUserId] = useState(null)
  const [modalType, setModalType] = useState(null)
  const [userEmail, setUserEmail] = useState('')
  const [openStatusChangeModal, setOpenStatusChangeModal] = useState(false)
  const [userStatus, setUserStatus] = useState(false)
  const [statusActive] = useEnableUserMutation()
  const [statusDisable] = useDisableUserMutation()
  const [getToken, { data: tokenData }] = useLazyGetUserAuthTokenQuery()
  const [updateUserUsage] = useUpdateUserUsageMutation()
  const [statusLoading, setStatusLoading] = useState(false)

  const { refetch } = useGetAllPartnerUsersQuery()

  useEffect(() => {
    const handleRefetchData = async () => {
      setStatusLoading(true)
      await refetch()
      setStatusLoading(false)
    }

    if (refetchUser) {
      handleRefetchData()
      setRefetchUser(false)
    } else {
      handleRefetchData()
    }

    fetchTeamMembers()
  }, [
    refetchUser
  ])

  const onActionMenuClick = async (id) => {
    setRedirect(true)
    await getToken({ id })
  }

  useEffect(() => {
    if (tokenData?.authToken && redirect) {
      setRedirect(false)
      window.open(
        `${process.env.REACT_APP_FRONTEND_BASE_URL}/verify?token=${tokenData?.authToken}&skipUpdate=true`,
        '_blank'
      )
    }
  }, [tokenData])

  const handleOpenSettingsModal = async (id, data) => {
    setSubUserData(data)
    setUserId(id)
    setOpenSettingsModal(true)
  }

  const handleSubmit = async (data) => {
    try {
      const response = await updateUserUsage({
        id: userId,
        data: { ...data, selectedWorkspace: subUserData?.plan?.workspace }
      })
      setOpenSettingsModal(false)
      return response
    } catch (error) {
    }
  }

  const handleOpenModal = (type, id, email) => {
    setModalType(type)
    setUserId(id)
    setUserEmail(email)
  }

  const handleCloseModal = () => {
    setModalType(null)
    setUserId(null)
    setUserEmail(null)
    refetch()
  }


  const handleOpenStatusModal = (id, status) => {
    setUserId(id)
    setUserStatus(status)
    setOpenStatusChangeModal(true)
  }

  const handleCloseStatusModal = (isDataUpdated = false) => {
    setUserId(null)
    setUserStatus(false)
    setOpenStatusChangeModal(false)
    if (isDataUpdated) {
      fetchTeamMembers()
      refetch()
      handleMenuClose()
    }
  }

  const toggleHandleClick = async () => {
    try {
      if (!userStatus) {
        await statusDisable({
          userId
        }).unwrap()
        toast.success('User is blocked')
      } else {
        await statusActive({
          userId
        }).unwrap()
        toast.success('User is active')
      }
    } catch (error) {
      toast.error(`${error.message || `Falied to ${userStatus ? 'Inactive' : 'Active'} User`}`)
    } finally {
      handleCloseStatusModal(true)
    }
  }


  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleMenuOpen = (event, member) => {
    setAnchorEl(event.currentTarget)
    setCurrentMember(member)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleOpenManagePermissionsDialog = () => {
    setOpenManagePermissionsDialog(true)
    handleMenuClose()
  }

  const handleCloseManagePermissionsDialog = () => {
    setOpenManagePermissionsDialog(false)
  }

  const removeMember = () => {
    setOpenDeleteDialog(true)
  }

  const handleConfirmDelete = async () => {
    const payload = {
      id: currentMember?._id,
      userId: currentMember?.userId
    }

    const callback = (data, error) => {
      setOpenDeleteDialog(false)
      handleMenuClose()

      if (data && data.message) {
        toast.success(data.message)
      } else if (error && error.data) {
        if (error.data?.error) {
          toast.error(error.data?.error?.message)
        } else {
          toast.error(error.data?.message)
        }
      }
      fetchTeamMembers && fetchTeamMembers()
    }
    handleRemoveMemberClick(payload, callback)
  }

  const getPermissionIcon = (hasPermission) => {
    return hasPermission
      ? (
        <CheckCircleIcon sx={{ color: theme.palette.primary.main }} fontSize='small' />
        )
      : (
        <CancelOutlinedIcon color='error' fontSize='small' />
        )
  }

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false)
  }

  useEffect(() => {
    setMembers(teamMembers || [])
  }, [teamMembers])

  return (
    <Box sx={{ width: '100%' }}>
      {
        statusLoading
          ? (
            <LoaderCircle />
            )
          : members && members.length > 0
            ? (
              <Paper elevation={0} sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
                  <Table stickyHeader sx={{ minWidth: 650 }} aria-label='members table'>
                    <TableHead>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Assign Plan</TableCell>
                        <TableCell>warmupTag</TableCell>
                        <TableCell>Manage Sub Users</TableCell>
                        <TableCell align='center'>Manage Branding</TableCell>
                        <TableCell align='center'>Manage Plans</TableCell>
                        <TableCell align='center'>Manage Team Members</TableCell>
                        <TableCell>Invited By</TableCell>
                        <TableCell>Updated By</TableCell>
                        <TableCell>Created At</TableCell>
                        <TableCell>Last Login</TableCell>
                        <TableCell>Manage</TableCell>
                        <TableCell align='right'>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {members
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((member) => (
                          <TableRow
                            key={member._id}
                            sx={{
                              '&:last-child td, &:last-child th': { border: 0 },
                              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                            }}
                          >
                            <TableCell component='th' scope='row'>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar sx={{ mr: 2, bgcolor: 'primary.light' }}>
                                  {
                                    member?.name
                                      ? member?.name?.first?.charAt(0).toUpperCase() +
                                      member?.name?.last?.charAt(0).toUpperCase()
                                      : '?'
                                  }
                                </Avatar>
                                <Typography variant='body2'>
                                  {member?.name ? `${member?.name?.first} ${member?.name?.last}` : ' - '}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant='body2' color='text.secondary'>
                                {member.email}
                              </Typography>
                            </TableCell>
                            <PlanSelector row={member} setRefetchUser={setRefetchUser} />
                            <TableCell>{member.warmupTag}</TableCell>
                            <TableCell align='center'>{getPermissionIcon(member.permissions.manageSubUsers !== 'None')}</TableCell>
                            <TableCell align='center'>
                              {getPermissionIcon(member.permissions.manageBranding)}
                            </TableCell>
                            <TableCell align='center'>
                              {getPermissionIcon(member.permissions.managePlans)}
                            </TableCell>
                            <TableCell align='center'>
                              {getPermissionIcon(member.permissions.manageTeamMembers)}
                            </TableCell>
                            <TableCell align={member.createdBy ? 'left' : 'center'}>
                              {member.createdBy ? member.createdBy : '-'}
                            </TableCell>
                            <TableCell align={member.updatedBy ? 'left' : 'center'}>
                              {member.updatedBy ? member.updatedBy : '-'}
                            </TableCell>
                            <TableCell>{getFormaDate(member.createdAt)}</TableCell>
                            <TableCell>{member.lastLogin ? getFormaDate(member.lastLogin) : '-'}</TableCell>
                            <TableCell align='center'>
                              <Button
                                type='button'
                                disabled={member.isDeleted}
                                onClick={() => {
                                  onActionMenuClick(member.userId)
                                }}
                                sx={{
                                  backgroundColor: theme.palette.primary.main,
                                  color: theme.palette.primary.contrastText,
                                  border: 'none',
                                  padding: '4px 12px',
                                  fontSize: '14px',
                                  cursor: 'pointer',
                                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                                  transition: 'box-shadow 0.3s',
                                  '&:hover': {
                                    boxShadow: '0 6px 12px rgba(0, 0, 0, 0.15)',
                                    backgroundColor: theme.palette.primary.main
                                  },
                                  '&.Mui-disabled': {
                                    backgroundColor: theme.palette.primary.main,
                                    color: theme.palette.primary.contrastText,
                                    opacity: 0.6,
                                    cursor: 'not-allowed'
                                  }
                                }}
                              >
                                Manage
                              </Button>
                            </TableCell>
                            <TableCell align='right'>
                              <IconButton aria-label='actions' onClick={(e) => handleMenuOpen(e, member)}>
                                <MoreVertIcon />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  component='div'
                  count={members.length}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[5, 10, 25]}
                />
              </Paper>
              )
            : (
              <Box marginBlock={2} padding={2} border='1px solid #E4E4E5'>
                <Typography textAlign='center' width='100%' variant='body1'>
                  No Members Found
                </Typography>
              </Box>
              )
      }
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          elevation: 2,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.1))',
            mt: 0.5,
            '& .MuiMenuItem-root': {
              px: 2,
              py: 1.5
            }
          }
        }}
      >
        <MenuItem onClick={() => handleOpenSettingsModal(currentMember?.userId, currentMember)}><Typography>Edit Usage</Typography></MenuItem>
        <MenuItem onClick={() => handleOpenModal('changePassword', currentMember.userId, currentMember.email)}><Typography>Change Password</Typography></MenuItem>
        <MenuItem onClick={() => handleOpenModal('resetPassword', currentMember.userId, currentMember.email)}><Typography>Send Password Reset Email</Typography></MenuItem>
        {/* <MenuItem onClick={() => handleClickUserEmail(currentMember.userId, currentMember)}><Typography>Change User Email</Typography></MenuItem> */}
        <MenuItem onClick={() => handleOpenStatusModal(currentMember?.userId, currentMember.isDeleted)}><Typography>Deactivate/Activate User</Typography></MenuItem>
        <MenuItem onClick={handleOpenManagePermissionsDialog}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography>Manage Permissions</Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => currentMember && removeMember(currentMember._id)}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography>
              Remove
            </Typography>
          </Box>
        </MenuItem>
      </Menu>

      {
        openManagePermissionsDialog &&
          <PermissionDialog
            openManagePermissionsDialog={openManagePermissionsDialog}
            handleCloseManagePermissionsDialog={handleCloseManagePermissionsDialog}
            currentMember={currentMember}
            fetchTeamMembers={() => fetchTeamMembers && fetchTeamMembers()}
          />
      }

      {
        openDeleteDialog &&
          <DeleteMemberOrCancelRequest
            open={openDeleteDialog}
            onClose={handleCloseDeleteDialog}
            onDelete={handleConfirmDelete}
          />
      }
      <OpenSettingsModal
        open={openSettingsModal}
        onClose={() => setOpenSettingsModal(false)}
        planId={subUserData?.plan?.customPlanId}
        handleSubmit={handleSubmit}
        userId={userId}
      />
      <ChangePassword
        id={userId}
        email={userEmail}
        open={modalType === 'changePassword'}
        onClose={handleCloseModal}
      />
      <Modal
        open={modalType === 'resetPassword'}
        onClose={handleCloseModal}
        aria-labelledby='modal-modal-title'
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box sx={{
          position: 'relative',
          width: 400,
          bgcolor: 'background.paper',
          borderRadius: 1,
          boxShadow: 24,
          p: 4,
          outline: 'none'
        }}
        >
          <ForgetPasswordForm whiteLabelTheme={null} onCancel={handleCloseModal} email={userEmail} />
        </Box>
      </Modal>
      {/* <EmailSetting
        open={changeUserEmail}
        onClose={handleCloseUserEmail}
        userId={!isTeamMember ? userId : teamMemberId}
        isTeamMember={isTeamMember}
        userEmail={userEmail}
      /> */}
      <ConfirmActionModal
        open={openStatusChangeModal}
        onClose={() => handleCloseStatusModal(false)}
        title={!userStatus ? 'Deactivate User' : 'Activate User'}
        description={`Are you sure you want to ${!userStatus ? 'deactivate' : 'activate'} this user?`}
        confirmButtonText={!userStatus ? 'Deactivate' : 'Activate'}
        onConfirm={toggleHandleClick}
      />
    </Box>
  )
}

export default TeamMembersTable
