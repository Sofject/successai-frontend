import { alpha, Box, Button, Checkbox, Chip, CircularProgress, Menu, MenuItem, Typography } from '@mui/material'
import { useState } from 'react'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import { DataGrid, GridColumnMenuFilterItem, GridColumnMenuManageItem } from '@mui/x-data-grid'
import CustomPaginationFooter from 'src/components/customPaginationFooter.js'
import { LinkdineIcon } from 'src/assets/social/LinkdinIcon.js'
import { Close } from '@mui/icons-material'
import { OffCheckboxCustomIcon } from '@assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from '@assets/general/OnCheckboxCustomIcon'

const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

const CustomCheckbox = (props) => (
  <Checkbox {...props} icon={checkboxOfIcon} checkedIcon={checkboxOnIcon} />
)
const CustomColumnMenu = (props) => {
  const itemProps = {
    colDef: props.colDef,
    onClick: props.hideMenu
  }
  return (
    <>
      <GridColumnMenuFilterItem {...itemProps} />
      <GridColumnMenuManageItem {...itemProps} />
    </>
  )
}
const listColumns = (theme, alignment = 'People') => {
  // Common columns shared between People and Companies views
  const commonColumns = [
    {
      field: 'name',
      headerName: 'Name',
      width: 250,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'flex-start'
          }}
        >
          <Typography
            sx={{
              color: `${theme?.palette.primary.primaryText}`,
              fontSize: '13px',
              fontWeight: '500',
              lineHeight: '16px',
              letterSpacing: '0em',
              cursor: 'pointer',
              mr: '3px',
              maxWidth: '160px',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {params.row.name}
          </Typography>
          <Box
            sx={{ height: '14px', cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation()
              window.open(params.row.linkedin_url, '_blank')
            }}
          >
            <LinkdineIcon />
          </Box>
        </Box>
      )
    },
    {
      field: 'industry',
      headerName: 'Industry',
      width: 200,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start'
          }}
        >
          <Typography
            sx={{
              color: `${theme?.palette.primary.primaryText}`,
              fontSize: '13px',
              fontWeight: '500',
              lineHeight: '16px',
              letterSpacing: '0em',
              cursor: 'pointer',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              width: '180px'
            }}
          >
            {params?.row?.industry}
          </Typography>
        </Box>
      )
    },
    {
      field: 'city',
      headerName: 'City',
      width: 150,
      renderCell: (params) => (
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start'
        }}
        >
          <Typography sx={{
            color: theme?.palette.primary.primaryText,
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '16px',
            letterSpacing: '0em',
            cursor: 'pointer',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            width: '140px'
          }}
          >
            {params.row.city || 'N/A'}
          </Typography>
        </Box>
      )
    },
    {
      field: 'state',
      headerName: 'State',
      width: 150,
      renderCell: (params) => (
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start'
        }}
        >
          <Typography sx={{
            color: theme?.palette.primary.primaryText,
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '16px',
            letterSpacing: '0em',
            cursor: 'pointer',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            width: '140px'
          }}
          >
            {params.row.state || 'N/A'}
          </Typography>
        </Box>
      )
    },
    {
      field: 'country',
      headerName: 'Country',
      width: 150,
      renderCell: (params) => (
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start'
        }}
        >
          <Typography sx={{
            color: theme?.palette.primary.primaryText,
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '16px',
            letterSpacing: '0em',
            cursor: 'pointer',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            width: '140px'
          }}
          >
            {params.row.country || 'N/A'}
          </Typography>
        </Box>
      )
    }
  ]

  // People-specific columns
  const peopleColumns = [
    {
      field: 'title',
      headerName: 'Title',
      width: 250
    },
    {
      field: 'company',
      headerName: 'Company',
      width: 200
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 200
    },
    {
      field: 'phone_numbers',
      headerName: 'Phone',
      width: 200
    },
    {
      field: 'company_location',
      headerName: 'Company Location',
      width: 200,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start'
          }}
        >
          <Typography
            sx={{
              color: `${theme?.palette.primary.primaryText}`,
              fontSize: '13px',
              fontWeight: '500',
              lineHeight: '16px',
              letterSpacing: '0em',
              cursor: 'pointer',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              width: '180px'
            }}
          >
            {params?.row?.company_location}
          </Typography>
        </Box>
      )
    }
  ]

  // Company-specific columns
  const companyColumns = [
    {
      field: 'website',
      headerName: 'Website',
      width: 200,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start'
          }}
        >
          <Typography
            sx={{
              color: `${theme?.palette.primary.primaryText}`,
              fontSize: '13px',
              fontWeight: '500',
              lineHeight: '16px',
              letterSpacing: '0em',
              cursor: 'pointer',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              width: '180px'
            }}
            onClick={(e) => {
              e.stopPropagation()
              if (params.row.website) window.open(params.row.website, '_blank')
            }}
          >
            {params?.row?.website || 'N/A'}
          </Typography>
        </Box>
      )
    },
    {
      field: 'employee_count',
      headerName: 'Employees',
      width: 150,
      type: 'number'
    },
    {
      field: 'founded_year',
      headerName: 'Founded Year',
      width: 150,
      type: 'number',
      renderCell: (params) => (
        <Typography sx={{
          color: theme?.palette.primary.primaryText,
          fontSize: '13px',
          fontWeight: '500',
          lineHeight: '16px',
          letterSpacing: '0em'
        }}
        >
          {params.row.founded_year || 'N/A'}
        </Typography>
      )
    }
  ]

  // Return columns based on alignment
  return alignment === 'Companies'
    ? [...commonColumns, ...companyColumns]
    : [...commonColumns, ...peopleColumns]
}

// component to display master list leads
export default function MasterListLeadsTab ({
  masterListLeads,
  masterLeadsLoading,
  paginationModel,
  setPaginationModel,
  theme,
  className,
  dataGridStyles,
  handleRowClick,
  canEdit,
  handleOpenFilter,
  handleOpenColumnMenuForManagement,
  handleClickToggleButton,
  toggleButton,
  handleCloseToggleButton,
  setLeadCreditDialogOpen,
  setLeadCreditTab,
  alignment,
  currentQueryHashName,
  onClearFilter
}) {
  const [selectedRows, setSelectedRows] = useState([])


  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1
      }}
    >
      {
        masterLeadsLoading
          ? (
            <CircularProgress />
            )
          : masterListLeads?.docs?.length === 0
            ? (
              <Typography variant='body1' color='textSecondary'>
                No saved leads found
              </Typography>
              )
            : (
              <>
                <Box
                  sx={{
                    width: '100%',
                    display: 'flex',
                    mb: 1,
                    gap: 1,
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: { xs: 'wrap', sm: 'nowrap' }
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      background: '#F2F4F6',
                      borderRadius: '6px',
                      padding: '10px 10px 10px 0px',
                      gap: '2px',
                      maxHeight: '39px',
                      p: '10px',
                      flexWrap: { xs: 'wrap', sm: 'nowrap' }
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '14px',
                        fontWeight: 600,
                        lineHeight: '17.64px',
                        letterSpacing: '0px',
                        color: alpha(theme.palette.primary.primaryText, 0.8),
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {new Intl.NumberFormat('en-US').format(masterListLeads?.total || 0)} Results
                    </Typography>

                  </Box>

                  {currentQueryHashName && (
                    <Chip
                      label={currentQueryHashName}
                      onDelete={onClearFilter}
                      deleteIcon={<Close sx={{ fontSize: '16px !important' }} />}
                      sx={{
                        backgroundColor: theme?.palette.primary.main,
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 500,
                        height: '39px',
                        '& .MuiChip-label': {
                          paddingLeft: '12px',
                          paddingRight: '8px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        },
                        '& .MuiChip-deleteIcon': {
                          color: 'white',
                          fontSize: '16px',
                          '&:hover': {
                            color: 'rgba(255, 255, 255, 0.8)'
                          }
                        }
                      }}
                    />
                  )}
                  <Button
                    variant='text'
                    sx={{
                      textTransform: 'none',
                      minWidth: '40px',
                      ml: 'auto',
                      border: '1px solid  #D7D9E6',
                      borderRadius: '6px'
                    }}
                    onClick={handleClickToggleButton}
                  >
                    <MoreVertIcon sx={{ color: 'black' }} />
                  </Button>
                  <Menu
                    anchorEl={toggleButton}
                    open={Boolean(toggleButton)}
                    onClose={handleCloseToggleButton}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right'
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right'
                    }}
                    sx={{
                      overflow: 'visible',
                      filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                      mt: 1,
                      '& .MuiListItemIcon-root': {
                        mr: 0
                      },
                      '& .MuiAvatar-root': {
                        width: 32,
                        height: 32,
                        ml: -0.5,
                        mr: 1
                      },
                      '& .MuiPaper-root': {
                        width: '200px',
                        padding: '8px'
                      },
                      '&:before': {
                        content: '""',
                        display: 'block',
                        position: 'absolute',
                        top: 0,
                        right: 14,
                        width: 10,
                        height: 10,
                        bgcolor: 'background.paper',
                        transform: 'translateY(-50%) rotate(45deg)',
                        zIndex: 0
                      }
                    }}
                  >
                    <MenuItem
                      disableRipple
                      sx={{
                        p: 0,
                        '&:hover': { backgroundColor: 'transparent' }
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          width: '100%',
                          gap: 1
                        }}
                      >
                        <Button
                          variant='text'
                          fullWidth
                          size='small'
                          sx={{
                            fontSize: '13px',
                            fontWeight: 700,
                            lineHeight: '20px'
                          }}
                          onClick={() => {
                            setLeadCreditDialogOpen(true)
                            setLeadCreditTab('usage')
                          }}
                        >
                          View Leads Usage
                        </Button>
                      </Box>
                    </MenuItem>
                  </Menu>
                </Box>

                <DataGrid
                  rows={masterListLeads?.docs || []}
                  columns={listColumns(theme, alignment)}
                  // checkboxSelection
                  loading={masterLeadsLoading}
                  pagination
                  paginationMode='server'
                  pageSizeOptions={[25, 50, 100]}
                  paginationModel={paginationModel}
                  rowCount={masterListLeads?.total || 0}
                  onPaginationModelChange={setPaginationModel}
                  getRowId={(row) => row._id}
                  onRowClick={(params) => handleRowClick(params.row._id)}
                  disableRowSelectionOnClick
                  rowSelectionModel={selectedRows}
                  onRowSelectionModelChange={setSelectedRows}
                  className={className}
                  sx={{
                    ...dataGridStyles,
                    // Prevent horizontal shifting when scrolling
                    overflowX: 'hidden'
                  }}
                  slots={{
                    baseCheckbox: CustomCheckbox,
                    columnMenu: CustomColumnMenu,
                    columnMenuIcon: () => null,
                    footer: () => (
                      <CustomPaginationFooter
                        paginationModel={paginationModel}
                        onPaginationModelChange={setPaginationModel}
                        rowCount={masterListLeads?.total || 0}
                      />
                    )
                  }}
                />
              </>
              )
      }
    </Box>
  )
};
