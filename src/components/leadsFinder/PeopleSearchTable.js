import {
  Box,
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TableHead,
  Typography,
  useTheme,
  Menu,
  MenuItem,
  TableSortLabel,
  alpha
} from '@mui/material'

import { useState } from 'react'

import PhonePlus from 'src/icons/PhonePlus.svg'
import ArrowLeftIcon from 'src/icons/ArrowLeftIcon.svg'
import ArrowRightIcon from 'src/icons/ArrowRightIcon.svg'
import coinsStacked from 'src/icons/coins-stacked.svg'
import LinkExternalIcon from 'src/icons/LinkExternalIcon.svg'
import LinkIcon from 'src/icons/LinkIcon.svg'
import FacebookIcon from 'src/icons/FacebookIcon.svg'
import VerifiedIcon from 'src/icons/VerifiedIcon.svg'
import CopyIcon from 'src/icons/CopyIcon.svg'
import TwitterIcon from 'src/icons/TwitterIcon.svg'
import DownWhite from 'src/icons/DownWhite.svg'
import filePlus from 'src/icons/file-plus.svg'
import Down from 'src/icons/Down.svg'
import TrashIcon from 'src/icons/TrashIcon.svg'
import BarIcon from 'src/icons/BarIcon.svg'
import dotsHorizontal from 'src/icons/dots-horizontal.svg'
import Google from 'src/icons/google.png'
import 'react-datepicker/dist/react-datepicker.css'
import sortIcon from 'src/icons/sortIcon.svg'
import LinkdineIcon from 'src/icons/LinkdineIcon.svg'

const PeopleSearchTable = () => {
  const theme = useTheme()
  const [anchorEl] = useState(null)
  const open = Boolean(anchorEl)

  const [anchorEl7, setAnchorEl7] = useState(null)
  const [anchorEl8, setAnchorEl8] = useState(null)
  const [anchorEl9, setAnchorEl9] = useState(null)
  const [anchorEl10, setAnchorEl10] = useState(null)
  const [anchorEl13, setAnchorEl13] = useState(null)

  const [anchorEl11, setAnchorEl11] = useState(null)
  const [submenuAnchorEl, setSubmenuAnchorEl] = useState(null)
  const [subMenuContactAnchorEl, setSubMenuContactAnchorEl] = useState(null)

  const handleClick7 = (event) => {
    setAnchorEl7(event.currentTarget)
  }

  const handleClose7 = () => {
    setAnchorEl7(null)
  }

  const handleClose8 = () => {
    setAnchorEl8(null)
  }
  const handleClick9 = (event) => {
    setAnchorEl9(event.currentTarget)
  }

  const handleClose9 = () => {
    setAnchorEl9(null)
  }
  const handleClick10 = (event) => {
    setAnchorEl10(event.currentTarget)
  }

  const handleClose10 = () => {
    setAnchorEl10(null)
  }

  const handleClick13 = (event) => {
    setAnchorEl13(event.currentTarget)
  }

  const handleClose13 = () => {
    setAnchorEl13(null)
  }

  const open11 = Boolean(anchorEl11)
  const submenuOpen = Boolean(submenuAnchorEl)
  const subMenuContactOpen = Boolean(subMenuContactAnchorEl)

  const handleClick11 = (event) => {
    setAnchorEl11(event.currentTarget)
  }

  const handleClose11 = () => {
    setAnchorEl11(null)
    setSubmenuAnchorEl(null)
  }

  const handleSubmenuOpen = (event) => {
    setSubmenuAnchorEl(event.currentTarget)
  }

  const handleSubmenuClose = () => {
    setSubmenuAnchorEl(null)
  }

  const handleSubMenuContactOpen = (event) => {
    setSubMenuContactAnchorEl(event.currentTarget)
  }

  const handleSubMenuContactClose = () => {
    setSubMenuContactAnchorEl(null)
  }

  const [, setAddListOpen] = useState(false)
  const [, setAddCampaignOpen] = useState(false)
  const [, setContactOpen] = useState(false)

  const handleAddListOpen = () => setAddListOpen(true)

  const handleAddCampaignOpen = () => setAddCampaignOpen(true)

  const handleContactOpen = () => setContactOpen(true)

  const [order, setOrder] = useState('asc')
  const [orderBy, setOrderBy] = useState('name')
  const [page] = useState(0)
  const [rowsPerPage] = useState(5)
  const [selected, setSelected] = useState([])

  const rows = [
    {
      name: 'John',
      title: 'Developer',
      company: 'Tech Co',
      email: 'john@techco.com',
      mobile: '123-456-7890',
      companyPhone: '098-765-4321',
      city: 'New York',
      state: 'NY',
      country: 'USA',
      employees: 500,
      industry: 'Software',
      keywords: 'React, JavaScript'
    },
    {
      name: 'Alice',
      title: 'Designer',
      company: 'Design Co',
      email: 'alice@designco.com',
      mobile: '123-555-7890',
      companyPhone: '098-555-4321',
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      employees: 200,
      industry: 'Design',
      keywords: 'UI, UX'
    },
    {
      name: 'Bob',
      title: 'Manager',
      company: 'Biz Inc',
      email: 'bob@bizinc.com',
      mobile: '123-456-1234',
      companyPhone: '098-456-1234',
      city: 'Los Angeles',
      state: 'CA',
      country: 'USA',
      employees: 100,
      industry: 'Consulting',
      keywords: 'Management, Strategy'
    },
    {
      name: 'Charlie',
      title: 'Analyst',
      company: 'Data Co',
      email: 'charlie@dataco.com',
      mobile: '123-456-5678',
      companyPhone: '098-456-7890',
      city: 'Austin',
      state: 'TX',
      country: 'USA',
      employees: 300,
      industry: 'Analytics',
      keywords: 'Data, Analysis'
    },
    {
      name: 'David',
      title: 'Developer',
      company: 'Dev Corp',
      email: 'david@devcorp.com',
      mobile: '123-456-9999',
      companyPhone: '098-123-4567',
      city: 'Seattle',
      state: 'WA',
      country: 'USA',
      employees: 400,
      industry: 'Software',
      keywords: 'Node, Express'
    }
  ]

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc'
    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }



  const sortedRows = [...rows].sort((a, b) => {
    const aValue = a[orderBy]
    const bValue = b[orderBy]

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return order === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
    } else if (typeof aValue === 'number' && typeof bValue === 'number') {
      return order === 'asc' ? aValue - bValue : bValue - aValue
    }
    return 0
  })

  const paginatedRows = sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  const handleCheckboxClick = (event, name) => {
    const selectedIndex = selected.indexOf(name)
    let newSelected = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, name)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1))
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      )
    }

    setSelected(newSelected)
  }

  const CustomSortIcon = ({ direction }) => {
    return (
      <img
        src={direction === 'asc' ? sortIcon : sortIcon}
        alt={direction === 'asc' ? sortIcon : sortIcon}
        style={{ width: 15, height: 15, marginLeft: '5px' }}
      />
    )
  }

  return (
    <>
      <Box>
        <TableContainer
          className='custom-tab-container'
          sx={{
            height: 'calc(-400px + 100vh)'
          }}
        >
          <Table
            sx={{
              overflow: 'hidden',
              borderTopLeftRadius: '10px !important',
              borderTopRightRadius: '10px !important',
              borderRight: '1px solid #E4E4E5'

            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'name'}
                    direction={orderBy === 'name' ? order : 'asc'}
                    onClick={() => handleRequestSort('name')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Name
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'title'}
                    direction={orderBy === 'title' ? order : 'asc'}
                    onClick={() => handleRequestSort('title')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Title
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'company'}
                    direction={orderBy === 'company' ? order : 'asc'}
                    onClick={() => handleRequestSort('company')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize',
                      minWidth: '250px'
                    }}
                  >
                    Company
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'email'}
                    direction={orderBy === 'email' ? order : 'asc'}
                    onClick={() => handleRequestSort('email')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Email
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'mobile'}
                    direction={orderBy === 'mobile' ? order : 'asc'}
                    onClick={() => handleRequestSort('mobile')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Mobile
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'companyPhone'}
                    direction={orderBy === 'companyPhone' ? order : 'asc'}
                    onClick={() => handleRequestSort('companyPhone')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize',
                      minWidth: '150px'
                    }}
                  >
                    Company Phone
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'city'}
                    direction={orderBy === 'city' ? order : 'asc'}
                    onClick={() => handleRequestSort('city')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    City
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'state'}
                    direction={orderBy === 'state' ? order : 'asc'}
                    onClick={() => handleRequestSort('state')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    State
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'country'}
                    direction={orderBy === 'country' ? order : 'asc'}
                    onClick={() => handleRequestSort('country')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Country
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'employees'}
                    direction={orderBy === 'employees' ? order : 'asc'}
                    onClick={() => handleRequestSort('employees')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Employees
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'industry'}
                    direction={orderBy === 'industry' ? order : 'asc'}
                    onClick={() => handleRequestSort('industry')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Industry
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'keywords'}
                    direction={orderBy === 'keywords' ? order : 'asc'}
                    onClick={() => handleRequestSort('keywords')}
                    IconComponent={() => <CustomSortIcon direction={order} />}
                    sx={{
                      color: '#101010',
                      fontWeight: '500',
                      fontSize: '15px',
                      textTransform: 'capitalize'
                    }}
                  >
                    Keywords
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRows.map((row, index) => {
                const isItemSelected = selected.indexOf(row.name) !== -1
                return (
                  <TableRow
                    key={index}
                    selected={isItemSelected}
                    onClick={() => handleCheckboxClick(null, row.name)}
                    sx={{
                      '&:hover': {
                        backgroundColor: '#F2F4F6 !important'
                      }
                    }}
                  >

                    <TableCell
                      sx={{
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}

                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <Checkbox
                          checked={isItemSelected}
                          onClick={(event) => {
                            event.stopPropagation()
                            handleCheckboxClick(event, row.name)
                          }}
                          inputProps={{ 'aria-labelledby': `checkbox-${index}` }}
                          sx={{
                            color: alpha(theme.palette.primary.main, 0.8),
                            px: '0px',
                            '&.Mui-checked': {
                              color: '#000',
                              '& .MuiSvgIcon-root': {
                                color: alpha(theme.palette.primary.main, 0.8)
                              }
                            },
                            '& .MuiSvgIcon-root': {
                              fontSize: '25px'
                            },
                            py: '5px',
                            '&:hover': {
                              backgroundColor: '#fff'
                            }
                          }}
                        />
                        {row.name}
                        <img height='18px' src={LinkdineIcon} />
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row.title}
                    </TableCell>
                    <TableCell
                      sx={{
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <img src={Google} />
                          {row.company}
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <Box
                            sx={{
                              border: '2px solid #D7D9E6',
                              borderRadius: '4px',
                              height: '30px',
                              minHeight: '30px',
                              width: '30px',
                              minWidth: '30px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                          >

                            <img height='25px' src={BarIcon} />
                          </Box>
                          <Box>
                            <Button
                              aria-controls='simple-menu7'
                              aria-haspopup='true'
                              onClick={handleClick7}
                              sx={{
                                border: '2px solid #D7D9E6',
                                borderRadius: '4px',
                                height: '30px',
                                minHeight: '30px',
                                width: '30px',
                                minWidth: '30px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                py: '0px',
                                px: '0px'
                              }}
                            >
                              <img height='6px' src={Down} />
                            </Button>
                            <Menu
                              id='simple-menu7'
                              anchorEl={anchorEl7}
                              keepMounted
                              open={Boolean(anchorEl7)}
                              onClose={handleClose7}
                            >
                              <MenuItem
                                onClick={handleClose7}
                                sx={{
                                  borderRadius: '8px',
                                  margin: '2px',
                                  color: '#101010',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  '&.Mui-selected': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                    color: '#fff'
                                  },
                                  '&.Mui-selected:hover': {
                                    backgroundColor: '#F2F4F6',
                                    color: '#101010',
                                    borderRadius: '8px',
                                    margin: '2px'
                                  }
                                }}
                              >
                                <img src={LinkIcon} />
                                Company website link
                                <img src={LinkExternalIcon} />
                              </MenuItem>

                              <MenuItem
                                onClick={handleClose7}
                                sx={{
                                  borderRadius: '8px',
                                  margin: '2px',
                                  color: '#101010',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  '&.Mui-selected': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                    color: '#fff'
                                  },
                                  '&.Mui-selected:hover': {
                                    backgroundColor: '#F2F4F6',
                                    color: '#101010',
                                    borderRadius: '8px',
                                    margin: '2px'
                                  }
                                }}
                              >
                                <img src={LinkdineIcon} />
                                Company LinkedIn
                                <img src={LinkExternalIcon} />
                              </MenuItem>

                              <MenuItem
                                onClick={handleClose7}
                                sx={{
                                  borderRadius: '8px',
                                  margin: '2px',
                                  color: '#101010',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  '&.Mui-selected': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                    color: '#fff'
                                  },
                                  '&.Mui-selected:hover': {
                                    backgroundColor: '#F2F4F6',
                                    color: '#101010',
                                    borderRadius: '8px',
                                    margin: '2px'
                                  }
                                }}
                              >
                                <img src={FacebookIcon} />
                                Company Facebook
                                <img src={LinkExternalIcon} />
                              </MenuItem>

                              <MenuItem
                                onClick={handleClose7}
                                sx={{
                                  borderRadius: '8px',
                                  margin: '2px',
                                  color: '#101010',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  '&.Mui-selected': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                    color: '#fff'
                                  },
                                  '&.Mui-selected:hover': {
                                    backgroundColor: '#F2F4F6',
                                    color: '#101010',
                                    borderRadius: '8px',
                                    margin: '2px'
                                  }
                                }}
                              >
                                <img src={TwitterIcon} />
                                Company X (ex. Twitter)
                                <img src={LinkExternalIcon} />
                              </MenuItem>
                            </Menu>
                          </Box>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{
                        color: `${alpha(theme.palette.primary.main, 0.8)} !important`,
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Box>
                          {row.email}
                        </Box>

                        <Box>

                          <Menu
                            id='simple-menu8'
                            anchorEl={anchorEl8}
                            keepMounted
                            open={Boolean(anchorEl8)}
                            onClose={handleClose8}
                          >
                            <MenuItem
                              onClick={handleClose8}
                              sx={{
                                borderRadius: '0px',
                                margin: '0px',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                backgroundColor: '#fff !important',
                                '&.Mui-selected:hover': {
                                  backgroundColor: '#fff !important'
                                }
                              }}
                            >
                              <Box
                                sx={{
                                  backgroundColor: '#00AA3833',
                                  border: '1px solid #00AA3866',
                                  borderRadius: '44px',
                                  px: '10px',
                                  py: '4px',
                                  textAlign: 'center',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  color: '#00AA38',
                                  fontSize: '13px',
                                  fontWeight: '500'
                                }}
                              >
                                <img src={VerifiedIcon} />
                                Verified
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  color: '#101010',
                                  fontSize: '14px',
                                  fontWeight: '700',
                                  mt: '5px'
                                }}
                              >
                                DylanLeclercEmail_example1@Success.ai
                                <img src={CopyIcon} />
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  gap: '5px',
                                  alignItems: 'center',
                                  mt: '5px'
                                }}
                              >
                                <Box
                                  sx={{
                                    color: '#8181B0',
                                    fontWeight: '500',
                                    fontSize: '15px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Business
                                </Box>
                                <Box
                                  sx={{
                                    backgroundColor: '#8181B0',
                                    height: '15px',
                                    width: '1px'
                                  }}
                                />
                                <Box
                                  sx={{
                                    color: '#8181B0',
                                    fontWeight: '500',
                                    fontSize: '15px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Primary
                                </Box>
                              </Box>

                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '10px',
                                  mt: '10px'
                                }}
                              >
                                <Box
                                  sx={{
                                    border: '1px solid #E4E4E5',
                                    borderRadius: '6px',
                                    px: '16px',
                                    py: '10px',
                                    color: '#101010',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    '&:hover': {
                                      backgroundColor: '#F2F4F6'
                                    }
                                  }}
                                >
                                  Send Email
                                </Box>

                                <Box>
                                  <Button
                                    aria-controls='simple-menu9'
                                    aria-haspopup='true'
                                    onClick={handleClick9}
                                    sx={{
                                      py: '10px',
                                      px: '16px',
                                      border: `1px solid ${alpha(theme.palette.primary.main, 0.8)}`,
                                      borderRadius: '8px',
                                      backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                      '&:hover': {
                                        backgroundColor: alpha(theme.palette.primary.main, 0.8)
                                      }
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        gap: '5px',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          gap: '5px',
                                          alignItems: 'center'
                                        }}
                                      >
                                        <Typography
                                          sx={{
                                            color: '#fff',
                                            fontSize: '14px',
                                            fontWeight: '700'
                                          }}
                                        >  Add to Campaign
                                        </Typography>
                                      </Box>
                                      <img height='6px' src={DownWhite} />
                                    </Box>
                                  </Button>
                                  <Menu
                                    id='simple-menu9'
                                    anchorEl={anchorEl9}
                                    keepMounted
                                    open={Boolean(anchorEl9)}
                                    onClose={handleClose9}
                                  >
                                    <MenuItem
                                      onClick={handleClose9}
                                      sx={{
                                        borderRadius: '8px',
                                        margin: '2px',
                                        color: '#101010',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        '&.Mui-selected': {
                                          backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                          color: '#fff'
                                        },
                                        '&.Mui-selected:hover': {
                                          backgroundColor: '#F2F4F6',
                                          color: '#101010',
                                          borderRadius: '8px',
                                          margin: '2px'
                                        }
                                      }}
                                    >
                                      Campaign 1
                                    </MenuItem>

                                  </Menu>
                                </Box>
                                <Box>
                                  <Button
                                    aria-controls='simple-menu10'
                                    aria-haspopup='true'
                                    onClick={handleClick10}
                                    sx={{
                                      py: '0px',
                                      px: '0px',
                                      border: '1px solid #E4E4E5',
                                      borderRadius: '8px',
                                      height: '45px',
                                      minHeight: '45px',
                                      width: '45px',
                                      minWidth: '45px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    <img height='20px' src={dotsHorizontal} />
                                  </Button>
                                  <Menu
                                    id='simple-menu10'
                                    anchorEl={anchorEl10}
                                    keepMounted
                                    open={Boolean(anchorEl10)}
                                    onClose={handleClose10}
                                  >
                                    <MenuItem
                                      onClick={handleClose10}
                                      sx={{
                                        borderRadius: '8px',
                                        margin: '2px',
                                        color: '#101010',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        '&.Mui-selected': {
                                          backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                          color: '#fff'
                                        },
                                        '&.Mui-selected:hover': {
                                          backgroundColor: '#F2F4F6',
                                          color: '#101010',
                                          borderRadius: '8px',
                                          margin: '2px'
                                        }
                                      }}
                                    >
                                      <img src={filePlus} />
                                      Download Summary
                                    </MenuItem>
                                    <MenuItem
                                      onClick={handleClose10}
                                      sx={{
                                        borderRadius: '8px',
                                        margin: '2px',
                                        color: '#101010',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        '&.Mui-selected': {
                                          backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                          color: '#fff'
                                        },
                                        '&.Mui-selected:hover': {
                                          backgroundColor: '#F2F4F6',
                                          color: '#101010',
                                          borderRadius: '8px',
                                          margin: '2px'
                                        }
                                      }}
                                    >
                                      <img src={coinsStacked} />
                                      View Leads Usage
                                    </MenuItem>
                                  </Menu>
                                </Box>
                              </Box>
                            </MenuItem>
                          </Menu>

                          <Button
                            id='basic-button'
                            aria-controls={open ? 'basic-menu' : undefined}
                            aria-haspopup='true'
                            aria-expanded={open ? 'true' : undefined}
                            onClick={handleClick11}
                            sx={{
                              border: '2px solid #D7D9E6',
                              borderRadius: '4px',
                              height: '30px',
                              minHeight: '30px',
                              width: '30px',
                              minWidth: '30px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              py: '0px',
                              px: '0px'
                            }}
                          >
                            <img height='6px' src={Down} />
                          </Button>
                          <Menu
                            id='basic-menu'
                            anchorEl={anchorEl11}
                            open={open11}
                            onClose={handleClose11}
                            MenuListProps={{
                              'aria-labelledby': 'basic-button'
                            }}
                            sx={{

                            }}
                          >
                            <MenuItem
                              onClick={handleClose11}
                              sx={{
                                borderRadius: '0px',
                                margin: '0px',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                backgroundColor: '#fff !important',
                                '&.Mui-selected:hover': {
                                  backgroundColor: '#fff !important'
                                }
                              }}
                            >
                              <Box
                                sx={{
                                  backgroundColor: '#00AA3833',
                                  border: '1px solid #00AA3866',
                                  borderRadius: '44px',
                                  px: '10px',
                                  py: '4px',
                                  textAlign: 'center',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  color: '#00AA38',
                                  fontSize: '13px',
                                  fontWeight: '500'
                                }}
                              >
                                <img src={VerifiedIcon} />
                                Verified
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  color: '#101010',
                                  fontSize: '14px',
                                  fontWeight: '700',
                                  mt: '5px'
                                }}
                              >
                                DylanLeclercEmail_example1@Success.ai
                                <img src={CopyIcon} />
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  gap: '5px',
                                  alignItems: 'center',
                                  mt: '5px'
                                }}
                              >
                                <Box
                                  sx={{
                                    color: '#8181B0',
                                    fontWeight: '500',
                                    fontSize: '15px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Business
                                </Box>
                                <Box
                                  sx={{
                                    backgroundColor: '#8181B0',
                                    height: '15px',
                                    width: '1px'
                                  }}
                                />
                                <Box
                                  sx={{
                                    color: '#8181B0',
                                    fontWeight: '500',
                                    fontSize: '15px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Primary
                                </Box>

                              </Box>
                            </MenuItem>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '5px',
                                px: '10px',
                                py: '10px'
                              }}
                            >
                              {/* Nested Dropdown Menu */}
                              <MenuItem
                                aria-haspopup='true'
                                aria-controls='nested-menu'
                                sx={{
                                  py: '0px',
                                  px: '0px',
                                  margin: '0px',
                                  backgroundColor: 'transparent',
                                  '&:hover': {
                                    backgroundColor: 'transparent'
                                  }
                                }}
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '5px'
                                  }}
                                >
                                  <Box
                                    sx={{
                                      border: '1px solid #E4E4E5',
                                      borderRadius: '6px',
                                      px: '10px',
                                      py: '10px',
                                      color: '#101010',
                                      fontSize: '14px',
                                      fontWeight: '600',
                                      '&:hover': {
                                        backgroundColor: '#F2F4F6'
                                      }
                                    }}
                                  >
                                    Send Email
                                  </Box>
                                </Box>
                              </MenuItem>

                              {/* Nested Dropdown Menu */}
                              <MenuItem
                                aria-haspopup='true'
                                aria-controls='nested-menu'
                                onClick={handleSubmenuOpen}
                                sx={{
                                  border: '1px solid #E4E4E5',
                                  borderRadius: '6px',
                                  px: '10px',
                                  py: '10px',
                                  '&:hover': {
                                    backgroundColor: '#F2F4F6'
                                  }
                                }}
                              >
                                <Typography
                                  sx={{
                                    color: '#101010',
                                    fontSize: '14px',
                                    fontWeight: '600'
                                  }}
                                >  Add to list
                                </Typography>
                              </MenuItem>
                              <Menu
                                id='nested-menu11'
                                anchorEl={submenuAnchorEl}
                                open={submenuOpen}
                                onClose={handleSubmenuClose}
                                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                              >
                                <MenuItem
                                  onClick={handleSubmenuClose}
                                  sx={{
                                    color: '#8181B0',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                  }}
                                >
                                  <strong>'Dylan Leclerc’</strong> isn't in any lists
                                </MenuItem>
                                <MenuItem
                                  onClick={handleSubmenuClose}
                                  sx={{
                                    color: alpha(theme.palette.primary.main, 0.8),
                                    fontSize: '14px',
                                    fontWeight: '600'
                                  }}
                                >
                                  <Box
                                    onClick={handleAddListOpen}
                                  >
                                    Add to List
                                  </Box>
                                </MenuItem>
                              </Menu>

                              {/* Nested Dropdown Menu */}

                              <MenuItem
                                onClick={handleAddCampaignOpen}
                                aria-haspopup='true'
                                aria-controls='nested-menu'
                                sx={{
                                  py: '0px',
                                  px: '0px',
                                  margin: '0px',
                                  backgroundColor: 'transparent',
                                  '&:hover': {
                                    backgroundColor: 'transparent'
                                  }
                                }}
                              >
                                <Box
                                  sx={{
                                    py: '10px',
                                    px: '10px',
                                    border: `1px solid ${alpha(theme.palette.primary.main, 0.8)}`,
                                    borderRadius: '8px',
                                    backgroundColor: alpha(theme.palette.primary.main, 0.8),
                                    color: '#fff',
                                    fontSize: '14px',
                                    fontWeight: '700',
                                    '&:hover': {
                                      backgroundColor: alpha(theme.palette.primary.main, 0.8)
                                    }
                                  }}
                                >
                                  Add to Campaign
                                </Box>
                              </MenuItem>

                              {/* Nested Dropdown Menu */}

                              <MenuItem
                                aria-haspopup='true'
                                aria-controls='nested-menu'
                                onClick={handleSubMenuContactOpen}
                                sx={{
                                  py: '0px',
                                  px: '0px',
                                  border: '1px solid #E4E4E5',
                                  borderRadius: '8px',
                                  height: '45px',
                                  minHeight: '45px',
                                  width: '45px',
                                  minWidth: '45px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                <img height='20px' src={dotsHorizontal} />
                              </MenuItem>
                              <Menu
                                id='nested-menu11'
                                anchorEl={subMenuContactAnchorEl}
                                open={subMenuContactOpen}
                                onClose={handleSubMenuContactClose}
                                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                              >

                                <MenuItem
                                  onClick={handleContactOpen}
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    color: '#101010'
                                  }}
                                >
                                  Edit contact
                                </MenuItem>
                                <MenuItem
                                  onClick={handleSubMenuContactClose}
                                  sx={{
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    color: '#FF4545',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                  }}
                                >
                                  <img src={TrashIcon} />
                                  Delete
                                </MenuItem>
                              </Menu>

                            </Box>
                          </Menu>

                        </Box>
                      </Box>
                      {/* <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                border: '1px solid #E4E4E5',
                                borderRadius: '8px',
                                justifyContent: 'center',
                                px: '16px',
                                py: '8px',
                                cursor: 'pointer',
                              }}
                            >
                              <Box
                                sx={{
                                  position: 'relative',
                                  padding: '0px !important',
                                  margin: '0px !important',
                                  lineHeight: '0px !important',

                                }}
                              >
                                <img width={'20px'} src={EmailIcon} />
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    right: '-4px',
                                    top: '-8px',
                                  }}
                                >
                                  <img width={'12px'} src={BadgeIcon} />
                                </Box>
                              </Box>
                              <Typography
                                sx={{
                                  color: '#101010 !important',
                                  fontWeight: '500 !important',
                                  fontSize: '15px !important',
                                }}
                              >
                                Access email
                              </Typography>
                            </Box> */}
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: '220px',
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {/* <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                            >
                              {row.mobile}
                              <img width={'20px'} src={CopyIcon} />
                            </Box> */}
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          border: '1px solid #E4E4E5',
                          borderRadius: '8px',
                          justifyContent: 'center',
                          px: '16px',
                          py: '8px',
                          cursor: 'pointer'
                        }}
                      >
                        <Box
                          sx={{
                            padding: '0px !important',
                            margin: '0px !important',
                            lineHeight: '0px !important'
                          }}
                        >
                          <img width='20px' src={PhonePlus} />
                        </Box>
                        <Typography
                          sx={{
                            color: '#101010 !important',
                            fontWeight: '500 !important',
                            fontSize: '15px !important'
                          }}
                        >
                          Access Mobile
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: '220px',
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        {row.companyPhone}
                        <Typography
                          sx={{
                            cursor: 'pointer'
                          }}
                        >
                          <img width='20px' src={CopyIcon} />
                        </Typography>
                      </Box>

                    </TableCell>
                    <TableCell
                      sx={{
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize',
                        minWidth: '150px'
                      }}
                    >
                      {row.city}
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: '150px',
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row.state}
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: '150px',
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row.country}
                    </TableCell>
                    <TableCell
                      sx={{
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row.employees}
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: '220px',
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row.industry}
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: '220px',
                        color: '#101828 !important',
                        fontWeight: '500 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row.keywords}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            backgroundColor: '#F2F4F6',
            border: '1px solid #E4E4E5',
            borderBottomRightRadius: '8px',
            borderBottomLeftRadius: '8px',
            px: '10px',
            py: '8px'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <Typography
              sx={{
                color: '#101010',
                fontWeight: '500',
                fontSize: '13px'
              }}
            >
              1 - 25 of 88,050
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Box
                sx={{
                  cursor: 'pointer',
                  border: '1px solid #E4E4E5',
                  backgroundColor: '#fff',
                  borderRadius: '6px',
                  height: '35px',
                  minHeight: '35px',
                  width: '35px',
                  minWidth: '35px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img src={ArrowLeftIcon} />
              </Box>
              <Box
                sx={{
                  cursor: 'pointer',
                  border: '1px solid #E4E4E5',
                  backgroundColor: '#fff',
                  borderRadius: '6px',
                  height: '35px',
                  minHeight: '35px',
                  width: '35px',
                  minWidth: '35px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img src={ArrowRightIcon} />
              </Box>
            </Box>

            {/* <TablePagination
                  sx={{
                    color: '#101010',
                    fontWeight: '500',
                    fontSize: '13px',
                  }}
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={rows.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                /> */}
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <Typography
              sx={{
                color: '#101010',
                fontWeight: '500',
                fontSize: '13px'
              }}
            >
              Rows per page
            </Typography>
            <Box>
              <Button
                aria-controls='simple-menu5'
                aria-haspopup='true'
                onClick={handleClick13}
                sx={{
                  py: '10px',
                  px: '16px',
                  border: '1px solid #E4E4E5',
                  borderRadius: '8px',
                  backgroundColor: '#fff'
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    gap: '5px',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '5px',
                      alignItems: 'center'
                    }}
                  >
                    <Typography
                      sx={{
                        color: '#101010',
                        fontSize: '14px',
                        fontWeight: '700'
                      }}
                    >  100
                    </Typography>
                  </Box>
                  <img height='6px' src={Down} />
                </Box>
              </Button>
              <Menu
                id='simple-menu1'
                anchorEl={anchorEl13}
                keepMounted
                open={Boolean(anchorEl13)}
                onClose={handleClose13}
              >
                <MenuItem
                  onClick={handleClose13}
                  sx={{
                    borderRadius: '8px',
                    margin: '2px',
                    color: '#101010',
                    fontSize: '13px',
                    fontWeight: '500',
                    '&.Mui-selected': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.8),
                      color: '#fff'
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: '#F2F4F6',
                      color: '#101010',
                      borderRadius: '8px',
                      margin: '2px'
                    }
                  }}
                >
                  10
                </MenuItem>
                <MenuItem
                  onClick={handleClose13}
                  sx={{
                    borderRadius: '8px',
                    margin: '2px',
                    color: '#101010',
                    fontSize: '13px',
                    fontWeight: '500',
                    '&.Mui-selected': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.8),
                      color: '#fff'
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: '#F2F4F6',
                      color: '#101010',
                      borderRadius: '8px',
                      margin: '2px'
                    }
                  }}
                >
                  20
                </MenuItem>
                <MenuItem
                  onClick={handleClose13}
                  sx={{
                    borderRadius: '8px',
                    margin: '2px',
                    color: '#101010',
                    fontSize: '13px',
                    fontWeight: '500',
                    '&.Mui-selected': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.8),
                      color: '#fff'
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: '#F2F4F6',
                      color: '#101010',
                      borderRadius: '8px',
                      margin: '2px'
                    }
                  }}
                >
                  30
                </MenuItem>
                <MenuItem
                  onClick={handleClose13}
                  sx={{
                    borderRadius: '8px',
                    margin: '2px',
                    color: '#101010',
                    fontSize: '13px',
                    fontWeight: '500',
                    '&.Mui-selected': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.8),
                      color: '#fff'
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: '#F2F4F6',
                      color: '#101010',
                      borderRadius: '8px',
                      margin: '2px'
                    }
                  }}
                >
                  40
                </MenuItem>
                <MenuItem
                  onClick={handleClose13}
                  sx={{
                    borderRadius: '8px',
                    margin: '2px',
                    color: '#101010',
                    fontSize: '13px',
                    fontWeight: '500',
                    '&.Mui-selected': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.8),
                      color: '#fff'
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: '#F2F4F6',
                      color: '#101010',
                      borderRadius: '8px',
                      margin: '2px'
                    }
                  }}
                >
                  50
                </MenuItem>
              </Menu>
            </Box>
          </Box>
        </Box>
      </Box>

    </>
  )
}

export default PeopleSearchTable
