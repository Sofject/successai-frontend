import DeleteDialog from '../../components/DeleteDialog'

const DeleteMemberOrCancelRequest = ({ open, onClose, onDelete }) => {
  return (
    <DeleteDialog
      handleDeleteUser={onDelete}
      open={open}
      onClose={onClose}
      header='Confirmation'
      title=' Deleting this Member delete any existing data related to Member.'
      subtitle='This action cannot be undone'
    />
  )
}

export default DeleteMemberOrCancelRequest
