import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Link,
  Table,
  TableSortLabel,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  Typography,
  useTheme,
  Modal
} from '@mui/material'
import { visuallyHidden } from '@mui/utils'
import GlobalStyles from '@mui/material/GlobalStyles'
import { useSelector } from 'react-redux'
import ActionMenu from '../../src/components/Menu'
import Popover from '@mui/material/Popover'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ChangePassword from './ChangePassword'
import { Plus } from 'src/assets/general/Plus'
import AddUser from 'src/components/AddUser'
import { useEnableUserMutation, useGetAllPartnerUsersQuery, useDisableUserMutation, useLazyGetUserAuthTokenQuery, useUpdateUserUsageMutation } from 'src/services/partnerUser-service'
import LoaderCircle from './LoaderCircle'
import PlanSelector from './PlanSelector'
import TeamSelector from './TeamSelector'
import DeleteConformation from './deleteConformation'
import UserSearch from './userSearch'
import toast from 'react-hot-toast'
import { ForgetPasswordForm } from 'src/components/auth/forgetPasswordForm'
import ConfirmActionModal from './confirmActionModal'
import { VerticalMore } from 'src/assets/general/VerticalMore'
import { useGetMeQuery } from '../services/user-service'
import { useGetMembersMutation } from 'src/services/white-label-team-management-service'
import { OpenSettingsModal } from './white-label-team-management/OpenSettinsModal'

function createData (email, name, plan, managePlan, warmupTag, createdAt, lastLogin, status, action, id, isTeamMember = false, teamMemberId = '') {
  return {
    email,
    name,
    plan,
    managePlan,
    warmupTag,
    createdAt,
    lastLogin,
    status,
    action,
    id,
    isTeamMember,
    teamMemberId
  }
}

function descendingComparator (a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1
  }
  if (b[orderBy] > a[orderBy]) {
    return 1
  }
  return 0
}

export function getFormaDate (dateTimeString) {
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ]
  const date = new Date(dateTimeString)
  const formattedDate = `${monthNames[String(date.getMonth())]} ${String(
    date.getDate()
  ).padStart(2, '0')}, ${date.getFullYear()}`
  return formattedDate
}

function getComparator (order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy)
}

function stableSort (array, comparator) {
  const stabilizedThis = array.map((el, index) => [el, index])
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0])
    if (order !== 0) {
      return order
    }
    return a[1] - b[1]
  })
  return stabilizedThis.map((el) => el[0])
}

const headCells = [
  {
    id: 'email',
    align: 'left',
    disablePadding: false,
    label: 'E-MAIL'
  },
  {
    id: 'name',
    align: 'left',
    disablePadding: true,
    label: 'NAME'
  },
  {
    id: 'teamMembers',
    align: 'center',
    disablePadding: true,
    label: 'Team Members'
  },
  {
    id: 'assignPlan',
    align: 'center',
    disablePadding: true,
    label: 'ASSIGN PLAN'
  },
  {
    id: 'warmupTag',
    align: 'left',
    disablePadding: false,
    label: 'WARMUPTAG'
  },
  {
    id: 'createdAt',
    align: 'left',
    disablePadding: false,
    label: 'CREATED AT'
  },
  {
    id: 'lastLogin',
    align: 'left',
    disablePadding: false,
    label: 'LAST LOGIN'
  },
  {
    id: 'manage',
    align: 'center',
    disablePadding: true,
    label: 'MANAGE'
  },
  {
    id: 'action',
    align: 'center',
    disablePadding: true,
    label: 'ACTION'
  }
]

function OrderTableHead ({ order, orderBy, onRequestSort, isPartner, isTeamMember }) {
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property)
  }
  return (
    <TableHead>
      <TableRow>
        {headCells.filter(h => h.id === 'teamMembers' ? !!isPartner && !isTeamMember : true).map((headCell) => (
          <TableCell
            key={headCell.id}
            align={headCell.align}
            padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
            sx={{
              backgroundColor: 'rgb(242, 244, 246)',
              color: 'rgb(40, 40, 123)',
              fontSize: '13px',
              fontWeight: '500'
            }}
          >
            {headCell.id !== 'action' &&
              headCell.id !== 'warmupTag' &&
              headCell.id !== 'plan' &&
              headCell.id !== 'managePlan' &&
              headCell.id !== 'appSumo'
              ? (
                <TableSortLabel
                  active={orderBy === headCell.id}
                  direction={orderBy === headCell.id ? order : 'asc'}
                  onClick={createSortHandler(headCell.id)}
                >
                  {headCell.label}
                  {orderBy === headCell.id && (
                    <Box component='span' sx={visuallyHidden}>
                      {order === 'desc'
                        ? 'sorted descending'
                        : 'sorted ascending'}
                    </Box>
                  )}
                </TableSortLabel>
                )
              : (
                  headCell.label
                )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  )
}

OrderTableHead.propTypes = {
  order: PropTypes.string,
  orderBy: PropTypes.string
}

export default function OrderTable () {
  const theme = useTheme()
  const [statusActive] = useEnableUserMutation()
  const [statusDisable] = useDisableUserMutation()
  const [orderBy, setOrderBy] = useState('email')
  const [order, setOrder] = useState('asc')
  const [page, setPage] = useState(0)
  const [totalUser, setTotaluser] = useState(0)
  const { searchData } = useSelector((state) => state.search)
  const [userId, setUserId] = useState(null)
  const [refetchUser, setRefetchUser] = useState()
  const [anchorEl, setAnchorEl] = useState(null)
  const [name, setName] = useState('All')
  const [statusLoading, setStatusLoading] = useState(false)
  const [rows, setRows] = useState([])
  const [pagePerRows, setPagePerRows] = useState(15)
  const [deleteConformation, setDeleteConformation] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [openAddUserModal, setOpenAddUserModal] = useState(false)
  const [modalType, setModalType] = useState(null)
  const [openStatusChangeModal, setOpenStatusChangeModal] = useState(false)
  const [userStatus, setUserStatus] = useState(null)
  const [redirect, setRedirect] = useState(false)
  const [getToken, { data: tokenData }] = useLazyGetUserAuthTokenQuery()
  const [teamMemberId, setMemberId] = useState('')
  const [isTeamMember] = useState(false)
  const [openSettingsModal, setOpenSettingsModal] = useState(false)
  const [subUserData, setSubUserData] = useState(null)
  const [teamMembers, setTeamMembers] = useState([])
  const [refetchTeamMembers, setRefetchTeamMembers] = useState(true)
  const [updateUserUsage] = useUpdateUserUsageMutation()
  const [getMembers] = useGetMembersMutation()

  const { data: user } = useGetMeQuery()

  const {
    data,
    refetch,
    isLoading: refetchLoader
  } = useGetAllPartnerUsersQuery({
    sortBy: orderBy,
    page: page + 1,
    limit: pagePerRows,
    order,
    userType: name,
    ...(rows.dateRange?.start && { start: rows.dateRange?.start }),
    ...(rows.dateRange?.end && { end: rows.dateRange?.end }),
    ...(searchData?.length && { search: searchData })
  })

  const handleClickOpenAddDialog = (plan) => {
    setOpenAddUserModal(true)
  }

  const handleCloseAddDialog = () => {
    setOpenAddUserModal(false)
    refetch()
  }

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClosePopover = () => {
    setAnchorEl(null)
  }
  const opened = Boolean(anchorEl)

  const handleChangePage = (_event, newPage) => {
    setPage(newPage)
  }

  const handleRequestSort = (_event, property) => {
    const isAsc = orderBy === property && order === 'asc'
    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }



  const handleDeleteAction = (deleteId, data) => {
    setDeleteConformation(true)
    if (isTeamMember) { setMemberId(data?.teamMemberId) }
    setUserId(deleteId)
  }

  const handleCloseDeleteConformation = () => {
    setDeleteConformation(false)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleRowsPerPageChange = (event) => {
    setPagePerRows(event.target.value)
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
      refetch()
      handleMenuClose()
    }
  }

  const toggleHandleClick = async () => {
    try {
      if (userStatus) {
        // true
        setStatusLoading(true)
        await statusDisable({
          userId
        }).unwrap()
        toast.success('User is blocked')
      } else {
        // false
        setStatusLoading(true)
        await statusActive({
          userId
        }).unwrap()
        toast.success('User is active')
      }
    } catch (error) {
      setStatusLoading(false)
      toast.error(`${error.message || `Falied to ${userStatus ? 'Inactive' : 'Active'} User`}`)
    } finally {
      handleCloseStatusModal(true)
    }
  }

  const onActionMenuClick = async (id) => {
    setRedirect(true)
    await getToken({ id })
  }

  const handleOpenSettingsModal = async (id, data) => {
    setOpenSettingsModal(true)
    setSubUserData(data)
    setUserId(id)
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

  const actionMenuData = [
    {
      name: 'Edit Usage',
      onChange: (id, data) => handleOpenSettingsModal(id, data)
    },
    {
      name: 'Delete User',
      onChange: (id, data) => handleDeleteAction(id, data)
    },
    {
      name: 'Change Password',
      onChange: (id, data) => handleOpenModal('changePassword', id, data.email)
    },
    {
      name: 'Send Password Reset Email',
      onChange: (id, data) => handleOpenModal('resetPassword', id, data.email)
    },
    {
      name: 'Deactivate/Activate User',
      onChange: (id, data) => handleOpenStatusModal(id, !data.status)
    }
  ]

  useEffect(() => {
    const handleRefetchData = async () => {
      setStatusLoading(true)
      await refetch()
      setStatusLoading(false)
    }

    // Only refetch when refetchUser is true
    if (refetchUser) {
      handleRefetchData()
      setRefetchUser(false)
    }
  }, [refetchUser, refetch]) // Simplified dependencies

  useEffect(() => {
    const fetchInitialData = async () => {
      setStatusLoading(true)
      await refetch()
      setStatusLoading(false)
    }

    fetchInitialData()
  }, [name, page, orderBy, order, searchData?.length > 0, isTeamMember])

  useEffect(() => {
    if (data?.users?.docs?.length && !isTeamMember) {
      const rows = data?.users?.docs?.map((cur) => {
        return createData(
          cur.email,
          cur?.name?.first + ' ' + cur?.name?.last,
          cur.plan,
          cur.managePlan,
          cur.warmupTag,
          cur.createdAt,
          cur.lastLogin,
          cur.isDeleted,
          cur.action,
          cur._id
        )
      })
      setRows(rows)

      setTotaluser(Number(data?.users?.totalDocs) || 0)
    }
  }, [data, isTeamMember])

  useEffect(() => {
    if (tokenData?.authToken && redirect) {
      setRedirect(false)
      window.open(
        `${process.env.REACT_APP_FRONTEND_BASE_URL}/verify?token=${tokenData?.authToken}&skipUpdate=true`,
        '_blank'
      )
    }
  }, [tokenData, redirect])

  useEffect(() => {
    if (user?.isPartner && refetchTeamMembers) {
      getMembers({ status: 'accepted' })
        .unwrap()
        .then((teamMemberData) => {
          if (teamMemberData?.data?.docs) {
            const memberData = teamMemberData.data.docs.filter((member) => {
              return member.permissions.manageSubUsers === 'Assigned'
            })
            setTeamMembers(memberData || [])
          }
        })
        .catch((error) => {
        })
      setRefetchTeamMembers(false)
    }
  }, [user?.isPartner, refetchTeamMembers])

  if (refetchLoader) {
    return <LoaderCircle />
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          width: '100%',
          height: '100%'
        }}
      >
        <Box
          sx={{
            width: '90%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'center',
            rowGap: 3
          }}
        >
          <Box
            sx={{
              width: { xs: '100%', xl: 'calc(100% + 90px)' },
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #E4E4E5',
              pb: 2,
              ml: { xs: '0px', lg: '-10px' },
              mb: 3
            }}
          >
            <Typography
              sx={{
                color: theme.palette.primary.primaryText,
                fontSize: '32px',
                fontWeight: 700,
                lineHeight: '40px',
                letterSpacing: '0px'
              }}
            >
              Manage Users
            </Typography>
          </Box>
          <Box
            sx={{
              width: { xs: '100%', xl: 'calc(100% + 90px)' },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2
            }}
          >
            <Box sx={{ width: { xs: '97%', sm: '20%' } }}>
              <UserSearch />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
              <Box sx={{ px: 1 }}>
                <Box
                  id='outlined-basic'
                  label='Outlined'
                  variant='outlined'
                  onClick={handleClick}
                  sx={{
                    width: 150,
                    height: '40px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: 'pointer',
                    p: 1,
                    border: `2px solid ${theme?.palette.primary.dark}`,
                    fontSize: '15px',
                    borderRadius: '12px',
                    color: theme.palette.primary.primaryText,
                    fontWeight: '600'
                  }}
                >
                  <Box>{name}</Box>
                  <Box sx={{ display: 'flex' }}>
                    {opened ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                  </Box>
                </Box>

              </Box>
              <Box sx={{ marginLeft: 'auto', position: 'relative' }}>
                <Button
                  id='Add User'
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.dark,
                      boxShadow: 10
                    },
                    textAlign: 'left',
                    fontSize: '14',
                    fontWeight: 70,
                    letterSpacing: '0em',
                    color: 'white',
                    backgroundColor: `${theme.palette.primary.main}`,
                    borderRadius: '8',
                    px: 0.5,
                    py: 0.8,
                    pr: '18'
                  }}
                  variant='outlined'
                  size='small'
                  onClick={() => handleClickOpenAddDialog(null)}
                >
                  <Box
                    sx={{ mr: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Plus />
                  </Box>
                  Add User
                </Button>
              </Box>
            </Box>
            <Popover
              sx={{ mt: 0.7 }}
              open={opened}
              anchorEl={anchorEl}
              onClose={handleClosePopover}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'bottom'
              }}
            >
              <Box sx={{ width: 150, p: 1, gap: 1 }}>
                <Typography
                  onClick={() => {
                    handleClosePopover()
                    setName('All')
                  }}
                  sx={{
                    border: `2px solid ${theme?.palette.primary.light}`,
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    p: 0.5,
                    mb: 0.3,
                    '&:hover': {
                      backgroundColor: `${theme.palette.primary.main}`,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                >
                  All
                </Typography>
                <Typography
                  onClick={() => {
                    handleClosePopover()
                    setName('Active')
                  }}
                  sx={{
                    border: '1px solid #E4E4E5',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    p: 0.5,
                    mb: 0.3,
                    '&:hover': {
                      backgroundColor: `${theme.palette.primary.main}`,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                >
                  Active
                </Typography>
                <Typography
                  onClick={() => {
                    handleClosePopover()
                    setName('Not Active')
                  }}
                  sx={{
                    border: '1px solid #E4E4E5',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    p: 0.5,
                    mb: 0.3,
                    '&:hover': {
                      backgroundColor: `${theme.palette.primary.main}`,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                >
                  Not Active
                </Typography>
              </Box>
            </Popover>
          </Box>
          {
            statusLoading
              ? (
                <LoaderCircle />
                )
              : totalUser === 0
                ? (
                  <>
                    <Box
                      sx={{
                        width: 1,
                        height: '70vh',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: '2rem'
                      }}
                    >
                      No {name === 'All' ? '' : name === 'Not Active' ? 'In Active' : name}{' '}
                      Users Available
                    </Box>
                  </>
                  )
                : (
                  <>
                    <Box
                      sx={{
                        border: '1px solid #ebebeb',
                        borderRadius: '12px',
                        width: { xs: '100%', xl: 'calc(100% + 90px)' }
                      }}
                    >
                      <TableContainer
                        sx={{
                          width: '100%',
                          overflowx: 'auto',
                          maxHeight: '100vh', // 80vh
                          transition:
                            'box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
                          boxShadow:
                            'rgb(234, 236, 240) 0px 0px 1px, rgba(29, 41, 57, 0.08) 0px 1px 2px',
                          borderRadius: '6px',
                          color: 'rgb(16, 24, 40)',
                          '& td, & th': { whiteSpace: 'nowrap' }
                        }}
                      >
                        <GlobalStyles
                          styles={{
                            '*::-webkit-scrollbar': {
                              width: '8px',
                              height: '8px'
                            },
                            '*::-webkit-scrollbar-thumb': {
                              backgroundColor: 'rgb(228, 228, 229)',
                              borderRadius: '10px',
                              border: '1px solid rgba(0, 0, 0, 0)'
                            },
                            '*::-webkit-scrollbar-track': {
                              borderRadius: '60px',
                              width: '4px',
                              backgroundColor: 'rgb(242, 244, 246)'
                            }
                          }}
                        />
                        <Table
                          aria-labelledby='tableTitle'
                          sx={{
                            '& .MuiTableCell-root:first-of-type': {
                              pl: 2
                            },
                            '& .MuiTableCell-root:last-of-type': {
                              pr: 3
                            }
                          }}
                          stickyHeader
                        >
                          <OrderTableHead
                            order={order}
                            orderBy={orderBy}
                            onRequestSort={handleRequestSort}
                            isPartner={user?.isPartner}
                            isTeamMember={isTeamMember}
                          />
                          <TableBody>
                            {stableSort(rows, getComparator(order, orderBy)).map(
                              (row, index) => {
                                const labelId = `enhanced-table-checkbox-${index}`

                                return (
                                  <TableRow
                                    hover
                                    role='checkbox'
                                    sx={{
                                      '&:last-child td, &:last-child th': {
                                        border: 0
                                      }
                                    }}
                                    tabIndex={-1}
                                    key={row.email}
                                  >
                                    <TableCell
                                      component='th'
                                      id={labelId}
                                      scope='row'
                                      align='left'
                                    >
                                      <Link
                                        color={theme.palette.primary.primaryText}
                                        component={RouterLink}
                                        to=''
                                      >
                                        {row.email}
                                      </Link>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        pl: '0px !important',
                                        align: 'left'
                                      }}
                                    >
                                      {row.name}
                                    </TableCell>
                                    {
                                      user?.isPartner && !isTeamMember &&
                                        <TeamSelector row={row} setRefetchUser={setRefetchUser} teamMembers={teamMembers} setRefetchTeamMembers={setRefetchTeamMembers} />
                                    }
                                    <PlanSelector row={row} setRefetchUser={setRefetchUser} />
                                    <TableCell align='left'>{row.warmupTag}</TableCell>
                                    <TableCell align='left'>
                                      {getFormaDate(row.createdAt)}
                                    </TableCell>
                                    <TableCell align='left'>
                                      {row.lastLogin ? getFormaDate(row.lastLogin) : '-'}
                                    </TableCell>
                                    <TableCell align='center'>
                                      <Button
                                        type='button'
                                        disabled={row.status}
                                        onClick={() => {
                                          onActionMenuClick(row.id)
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
                                    <TableCell align='left'>
                                      <ActionMenu
                                        options={actionMenuData}
                                        actionId={row.id}
                                        data={row}
                                        icon={VerticalMore}
                                      />

                                    </TableCell>
                                  </TableRow>
                                )
                              }
                            )}
                          </TableBody>
                        </Table>
                      </TableContainer>

                      <TablePagination
                        sx={{
                          border: '1px solid #f0f0f0',
                          borderRadius: 2
                        }}
                        component='div'
                        rowsPerPageOptions={[15, 25, 50, 100]}
                        rowsPerPage={pagePerRows}
                        onRowsPerPageChange={handleRowsPerPageChange}
                        count={totalUser}
                        page={page}
                        onPageChange={handleChangePage}
                      />
                    </Box>
                  </>
                  )
          }
        </Box>
      </Box>
      <DeleteConformation
        open={deleteConformation}
        onClose={handleCloseDeleteConformation}
        userId={userId}
        isTeamMember={isTeamMember}
        teamMemberId={teamMemberId}
        setRefetchUser={setRefetchUser}
      />
      {/* <EmailSetting
        open={changeUserEmail}
        onClose={handleCloseUserEmail}
        userId={!isTeamMember ? userId : teamMemberId}
        isTeamMember={isTeamMember}
        userEmail={userEmail}
      /> */}
      <AddUser
        open={openAddUserModal}
        onClose={handleCloseAddDialog}
        title='Add User'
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
      <ConfirmActionModal
        open={openStatusChangeModal}
        onClose={handleCloseStatusModal}
        title={userStatus ? 'Deactivate User' : 'Activate User'}
        description={`Are you sure you want to ${userStatus ? 'deactivate' : 'activate'} this user?`}
        confirmButtonText={userStatus ? 'Deactivate' : 'Activate'}
        onConfirm={toggleHandleClick}
      />
      <OpenSettingsModal
        open={openSettingsModal}
        onClose={() => setOpenSettingsModal(false)}
        planId={subUserData?.plan?.customPlanId}
        handleSubmit={handleSubmit}
        userId={userId}
      />
    </>
  )
}
