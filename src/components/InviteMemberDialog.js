import React, { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  FormControlLabel,
  Switch,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import toast from 'react-hot-toast'
import { useSendInvitationMutation } from 'src/services/white-label-team-management-service'
import { useGetAllPartnerUsersQuery } from 'src/services/partnerUser-service'

const InviteMemberDialog = ({ open, onClose, user }) => {
  const [sendInvitation] = useSendInvitationMutation()

  // Main state
  const [userSelectionType, setUserSelectionType] = useState('')
  const [selectedUsers, setSelectedUsers] = useState([])

  // Temporary state for handling selection changes
  const [tempUserSelectionType, setTempUserSelectionType] = useState('')
  const [tempSelectedUsers, setTempSelectedUsers] = useState([])

  const [manageSubUserDialogOpen, setManageSubUserDialogOpen] = useState(false)
  const { data: userList = [] } = useGetAllPartnerUsersQuery()

  // Validation schema for Formik
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('Must be a valid email')
      .max(255)
      .required('Email is required')
      .test('no-plus', 'Please add a valid email address', (value) => {
        return !value || !value.includes('+')
      }),
    permissions: Yup.object()
      .shape({
        manageSubUsers: Yup.boolean(),
        manageBranding: Yup.boolean(),
        managePlans: Yup.boolean(),
        manageTeamMembers: Yup.boolean()
      })
      .test('at-least-one-selected', 'At least one permission must be enabled', (permissions) =>
        Object.values(permissions).some((value) => value === true)
      )
  })

  const handleSubmit = async (values, { setSubmitting, resetForm, setFieldError }) => {
    const { email, permissions } = values
    const trimmedEmail = email.trim()

    if (user?.email === trimmedEmail) {
      toast.error("You can't send an invite to the workspace owner.")
      setSubmitting(false)
      return
    }

    try {
      const requestBody = {
        email: trimmedEmail,
        permissions: {
          ...permissions,
          ...(permissions.manageSubUsers && {
            assignedUsers: userSelectionType === 'Assigned' ? selectedUsers : []
          })
        }
      }

      // Uncomment this when integrating API
      const { data, error } = await sendInvitation(requestBody)
      if (error) {
        toast.error(error.data.error.message)
      } else if (data?.message === 'Already invited') {
        setFieldError('email', 'This member has already been invited.')
      } else {
        toast.success(data?.message)
        resetForm()
        onClose()
      }
    } catch (error) {
      toast.error(error.message ?? 'Failed to send the invitation. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // Open dialog with temporary state
  const openManageTeamDialog = () => {
    setTempUserSelectionType(userSelectionType)
    setTempSelectedUsers([...selectedUsers])
    setManageSubUserDialogOpen(true)
  }

  // Apply changes only when confirmed
  const handleConfirmSelection = () => {
    if (!tempUserSelectionType) {
      toast.error('Please select an access option.')
      return
    }
    if (tempUserSelectionType === 'Assigned' && tempSelectedUsers.length === 0) {
      toast.error('At least one user must be selected when "Assigned" is chosen.')
      return
    }

    setUserSelectionType(tempUserSelectionType)
    setSelectedUsers(tempSelectedUsers)
    setManageSubUserDialogOpen(false)
  }

  // Reset selections if second dialog is canceled
  const handleCloseWithoutSaving = (setFieldValue) => {
    setTempUserSelectionType('')
    setTempSelectedUsers([])
    setManageSubUserDialogOpen(false)
    setFieldValue('permissions.manageSubUsers', false)
  }

  // Reset all data when main dialog is closed
  const handleClose = (resetForm) => {
    setUserSelectionType('')
    setSelectedUsers([])
    setManageSubUserDialogOpen(false)
    resetForm()
    onClose()
  }

  return (
    <Formik
      initialValues={{
        email: '',
        permissions: {
          manageSubUsers: false,
          manageBranding: false,
          managePlans: false,
          manageTeamMembers: false
        }
      }}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, values, handleChange, setFieldValue, touched, errors, resetForm }) => (
        <>
          <Dialog open={open} onClose={() => handleClose(resetForm)} maxWidth='xs' fullWidth>
            <DialogTitle>Invite a Member</DialogTitle>
            <DialogContent>
              <Form>
                <Box
                  sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400, mt: 1 }}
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

                  <Typography variant='h6' sx={{ mt: 1 }}>
                    Access to be Provided:
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.permissions.manageSubUsers}
                        onChange={(e) => {
                          setFieldValue('permissions.manageSubUsers', e.target.checked)
                          if (e.target.checked) {
                            openManageTeamDialog()
                          } else {
                            setUserSelectionType('')
                            setSelectedUsers([])
                          }
                        }}
                      />
                    }
                    label='Manage Sub Users'
                  />

                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.permissions.manageBranding}
                        onChange={(e) =>
                          setFieldValue('permissions.manageBranding', e.target.checked)}
                      />
                    }
                    label='Manage Branding / Domain'
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.permissions.managePlans}
                        onChange={(e) => setFieldValue('permissions.managePlans', e.target.checked)}
                      />
                    }
                    label='Manage Plans'
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.permissions.manageTeamMembers}
                        onChange={(e) =>
                          setFieldValue('permissions.manageTeamMembers', e.target.checked)}
                      />
                    }
                    label='Manage Team Members'
                  />

                  {touched.permissions && errors.permissions && (
                    <Typography variant='body2' color='error' sx={{ pl: 2, fontSize: '0.75rem' }}>
                      {errors.permissions}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                    <Button
                      type='button'
                      sx={{ marginRight: '10px' }}
                      variant='contained'
                      color='primary'
                      onClick={() => handleClose(resetForm)}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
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
            </DialogContent>
          </Dialog>

          {/* Second Dialog */}
          <Dialog
            open={manageSubUserDialogOpen}
            onClose={() => handleCloseWithoutSaving(setFieldValue)}
            maxWidth='sm'
            fullWidth
          >
            <DialogTitle>Select Users</DialogTitle>
            <DialogContent>
              <TextField
                label='User Access'
                select
                fullWidth
                value={tempUserSelectionType}
                onChange={(e) => setTempUserSelectionType(e.target.value)}
                sx={{ mt: 2 }}
              >
                <MenuItem value='' disabled>
                  Select an option
                </MenuItem>
                <MenuItem value='Assigned'>Assigned</MenuItem>
                <MenuItem value='All'>All</MenuItem>
              </TextField>

              {tempUserSelectionType === 'Assigned' && (
                <List sx={{ maxHeight: 300, overflowY: 'auto', mt: 2 }}>
                  {userList.users.docs.map((user) => (
                    <ListItem
                      key={user._id}
                      button
                      onClick={() => {
                        setTempSelectedUsers((prev) =>
                          prev.includes(user._id)
                            ? prev.filter((id) => id !== user._id)
                            : [...prev, user._id]
                        )
                      }}
                    >
                      <ListItemIcon>
                        <Checkbox checked={tempSelectedUsers.includes(user._id)} />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${user.name.first} ${user.name.last}`}
                        secondary={user.email}
                      />
                    </ListItem>
                  ))}
                </List>
              )}

              <Box sx={{ display: 'flex', justifyContent: 'end', mt: 2 }}>
                <Button
                  onClick={() => handleCloseWithoutSaving(setFieldValue)}
                  variant='contained'
                  color='primary'
                  sx={{ mr: 1 }}
                >
                  Cancel
                </Button>
                <Button onClick={handleConfirmSelection} variant='contained' color='primary'>
                  Confirm
                </Button>
              </Box>
            </DialogContent>
          </Dialog>
        </>
      )}
    </Formik>
  )
}

export default InviteMemberDialog
