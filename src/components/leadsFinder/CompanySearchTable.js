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

import ArrowLeftIcon from 'src/icons/ArrowLeftIcon.svg'
import ArrowRightIcon from 'src/icons/ArrowRightIcon.svg'
import LinkExternalIcon from 'src/icons/LinkExternalIcon.svg'
import LinkIcon from 'src/icons/LinkIcon.svg'
import FacebookIcon from 'src/icons/FacebookIcon.svg'
import CopyIcon from 'src/icons/CopyIcon.svg'
import TwitterIcon from 'src/icons/TwitterIcon.svg'
import Down from 'src/icons/Down.svg'
import 'react-datepicker/dist/react-datepicker.css'
import sortIcon from 'src/icons/sortIcon.svg'
import LinkdineIcon from 'src/icons/LinkdineIcon.svg'

const CompanySearchTable = () => {
  const theme = useTheme()
  const [anchorEl7, setAnchorEl7] = useState(null)
  const [anchorEl13, setAnchorEl13] = useState(null)

  const handleClick7 = (event) => {
    setAnchorEl7(event.currentTarget)
  }

  const handleClose7 = () => {
    setAnchorEl7(null)
  }

  const handleClick13 = (event) => {
    setAnchorEl13(event.currentTarget)
  }

  const handleClose13 = () => {
    setAnchorEl13(null)
  }

  const [order, setOrder] = useState('asc')
  const [orderBy, setOrderBy] = useState('name')
  const [page] = useState(0)
  const [rowsPerPage] = useState(5)
  const [selected, setSelected] = useState([])

  const rows = [
    {
      companyName: 'Acme - acme Corporate',
      employees: '25586',
      industry: 'information technology & management',
      keywords: 'e-commerce, fashion',
      companyLocation: 'Mountain View',
      companyPhone: '098-765-4321'
    },
    {
      companyName: 'Acme - acme Corporate',
      employees: '25586',
      industry: 'information technology & management',
      keywords: 'e-commerce, fashion',
      companyLocation: 'Mountain View',
      companyPhone: '098-765-4321'
    },
    {
      companyName: 'Acme - acme Corporate',
      employees: '25586',
      industry: 'information technology & management',
      keywords: 'e-commerce, fashion',
      companyLocation: 'Mountain View',
      companyPhone: '098-765-4321'
    },
    {
      companyName: 'Acme - acme Corporate',
      employees: '25586',
      industry: 'information technology & management',
      keywords: 'e-commerce, fashion',
      companyLocation: 'Mountain View',
      companyPhone: '098-765-4321'
    },
    {
      companyName: 'Acme - acme Corporate',
      employees: '25586',
      industry: 'information technology & management',
      keywords: 'e-commerce, fashion',
      companyLocation: 'Mountain View',
      companyPhone: '098-765-4321'
    },
    {
      companyName: 'Acme - acme Corporate',
      employees: '25586',
      industry: 'information technology & management',
      keywords: 'e-commerce, fashion',
      companyLocation: 'Mountain View',
      companyPhone: '098-765-4321'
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
                      textTransform: 'capitalize',
                      minWidth: '260px'
                    }}
                  >
                    Company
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
                      textTransform: 'capitalize',
                      minWidth: '100px'
                    }}
                  >
                    #Employees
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
                      minWidth: '300px'
                    }}
                  >
                    Industry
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
                      textTransform: 'capitalize',
                      minWidth: '220px'
                    }}
                  >
                    Keywords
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
                    Company Location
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
                        fontWeight: '700 !important',
                        fontSize: '15px !important',
                        textTransform: 'capitalize'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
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
                          {row.companyName}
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
                          {row.industry}
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        />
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
                      <Box
                        sx={{
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Box>
                          {row.keywords}
                        </Box>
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
                          gap: '10px',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Box>
                          {row.companyLocation}
                        </Box>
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

export default CompanySearchTable
