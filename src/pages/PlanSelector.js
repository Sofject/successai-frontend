import React, { useState } from 'react'
import { MenuItem, Select, TableCell } from '@mui/material'
import { useRemoveSubUserPlanMutation, useUpdateAssignedPlanMutation } from 'src/services/partnerUser-service'
import { useGetCustomPlansQuery } from 'src/services/customPlan-service'
import toast from 'react-hot-toast'
import ConfirmActionModal from './confirmActionModal'

const PlanSelector = ({ row, setRefetchUser }) => {
  const { data: planNames } = useGetCustomPlansQuery()
  const [updateAssignedPlan] = useUpdateAssignedPlanMutation()
  const [removePlan] = useRemoveSubUserPlanMutation()
  const [openPlanConfirmModal, setOpenPlanConfirmModal] = useState(false)
  const [currentPlan, setCurrentPlan] = useState(row.plan?.customPlanId || '')
  const [confirmAction, setConfirmAction] = useState('update')

  const handleOpenConfirmModal = (event) => {
    const value = event.target.value
    if (value === 'remove') {
      setConfirmAction('remove')
    } else {
      setConfirmAction('update')
      setCurrentPlan(value)
    }
    setOpenPlanConfirmModal(true)
  }

  const handleCloseConfirmModal = () => {
    setOpenPlanConfirmModal(false)
    setRefetchUser(true)
  }

  const handlePlanChange = async () => {
    try {
      let id = row.id
      if (row.isTeamMember) id = row.userId

      if (confirmAction === 'remove') {
        await removePlan({ userId: id }).unwrap()
        toast.success('Plan removed')
        setCurrentPlan('')
      } else {
        const { message } = await updateAssignedPlan({
          userId: id,
          planId: currentPlan
        }).unwrap()
        toast.success(message || 'Plan assigned')
      }

      handleCloseConfirmModal()
    } catch (err) {
      const error = err?.data || {}
      toast.error(`${error.status || 'Error'}: ${error.message || 'Failed to update plan!'}`)
    }
  }

  return (
    <TableCell align='center'>
      <Select
        value={currentPlan || ''}
        onChange={handleOpenConfirmModal}
        size='small'
        displayEmpty
        sx={{
          fontSize: '14px',
          minWidth: '120px',
          '& .MuiSelect-select': { padding: '6px 10px' }
        }}
      >
        <MenuItem value='' sx={{ fontSize: '14px' }} disabled>
          Choose Plan
        </MenuItem>
        {planNames?.customPlan?.map((plan) => (
          <MenuItem
            key={plan._id}
            value={plan._id}
            sx={{ fontSize: '14px' }}
          >
            {plan.planName}
          </MenuItem>
        ))}

        {currentPlan && (
          <MenuItem value='remove' sx={{ fontSize: '14px', color: 'red' }}>
            Remove Plan
          </MenuItem>
        )}
      </Select>

      <ConfirmActionModal
        open={openPlanConfirmModal}
        onClose={handleCloseConfirmModal}
        title='Confirmation'
        description={
          confirmAction === 'remove'
            ? 'Are you sure you want to remove this plan?'
            : 'Are you sure you want to update the plan?'
        }
        confirmButtonText='Confirm'
        onConfirm={handlePlanChange}
      />
    </TableCell>
  )
}

export default PlanSelector
