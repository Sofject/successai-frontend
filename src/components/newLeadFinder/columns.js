import { Box, Typography, Button, Popover } from '@mui/material'
import { useEffect, useState } from 'react'
import { LinkdineIcon } from '@assets/social/LinkdinIcon'
import { formatNumberCommaSeparator } from 'src/utils/util.js'
import CommonUpgradeModal from 'src/components/leadsFinder/filters/commonUpgradeModal.js'

export const columns = (theme, planName) => [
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
    field: 'title',
    headerName: 'Title',
    width: 250
  },
  {
    field: 'company',
    headerName: 'company',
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
    width: 200,
    sortable: true,
    valueGetter: (params) => {
      const phoneNumbers = params.row.phone_numbers || []
      const phoneNumbersString = phoneNumbers
        .map(phone => phone?.raw_number || phone?.sanitized_number)
        .filter(Boolean)
        .join(' ')
      return phoneNumbersString || ''
    },
    renderCell: (params) => {
      const phoneNumbers = params.row.phone_numbers || []
      const [anchorEl, setAnchorEl] = useState(null)
      const [isPlanCommonUpgradeModalOpen, setIsPlanCommonUpgradeModalOpen] = useState(false)
      useEffect(() => {
        if (isPlanCommonUpgradeModalOpen) {
          setAnchorEl(null) // Close the popover when modal opens
        }
      }, [isPlanCommonUpgradeModalOpen])

      const closeModal = (event) => {
        event.stopPropagation()
        setIsPlanCommonUpgradeModalOpen(false)
      }
      const openModal = (event) => {
        event.stopPropagation()
        setIsPlanCommonUpgradeModalOpen(true)
      }
      const handlePopoverOpen = (event) => {
        setAnchorEl(event.currentTarget)
      }

      const handlePopoverClose = () => {
        setAnchorEl(null)
      }

      const openPopover = Boolean(anchorEl)
      if (planName === 'free') {
        return (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: '5px',
              borderRadius: '4px',
              width: 'fit-content'
            }}
            onMouseEnter={handlePopoverOpen}
            onMouseLeave={handlePopoverClose}
          >
            <Typography
              sx={{
                color: `${theme?.palette.primary.primaryText}`,
                fontSize: '13px',
                fontWeight: '500',
                lineHeight: '16px',
                letterSpacing: '0em',
                filter: 'blur(4px)',
                userSelect: 'none'
              }}
            >
              +1****89
            </Typography>
            <Popover
              open={openPopover}
              anchorEl={anchorEl}
              onClose={handlePopoverClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'center'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'center'
              }}
              sx={{ pointerEvents: 'none' }}
            >
              <Button
                variant='contained'
                sx={{
                  backgroundColor: `${theme?.palette.primary.primaryText}`,
                  color: 'white',
                  padding: '5px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  pointerEvents: 'auto',
                  '&:hover': {
                    backgroundColor: `${theme?.palette.primary.primaryText}`
                  }
                }}
                onClick={openModal}
              >
                Upgrade to Unlock
              </Button>
            </Popover>
            <CommonUpgradeModal
              currentPlan={planName}
              closeModal={closeModal}
              open={isPlanCommonUpgradeModalOpen}
            />
          </Box>
        )
      }

      return (
        <Box
          sx={{
            color: `${theme?.palette.primary.primaryText}`,
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '16px',
            letterSpacing: '0em',
            cursor: 'pointer'
          }}
        >
          {phoneNumbers.map((phone, index) => (
            <Typography
              sx={{
                color: `${theme?.palette.primary.primaryText}`,
                fontSize: '13px',
                fontWeight: '500',
                lineHeight: '16px',
                letterSpacing: '0em',
                filter: 'blur(4px)',
                userSelect: 'none'
              }}
              key={index}
            >
              {phone?.raw_number
                ? phone?.raw_number
                : phone?.sanitized_number
                  ? phone?.sanitized_number
                  : 'N/A'}
            </Typography>
          ))}
        </Box>
      )
    }
  },
  {
    field: 'location',
    headerName: 'Location',
    width: 250,
    renderCell: (params) => {
      const city = params.row.city || ''
      const state = params.row.state || ''
      const country = params.row.country || ''

      // location string based on available data
      const locationParts = [city, state, country].filter((part) => part)
      const locationString = locationParts.length > 0 ? locationParts.join(', ') : 'N/A'

      return (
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
              color: theme?.palette.primary.primaryText,
              fontSize: '13px',
              fontWeight: '500',
              lineHeight: '16px',
              letterSpacing: '0em',
              cursor: 'pointer',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              width: '240px'
            }}
          >
            {locationString}
          </Typography>
        </Box>
      )
    },
    valueGetter: (params) => {
      const city = params.row.city || ''
      const state = params.row.state || ''
      const country = params.row.country || ''
      const locationParts = [city, state, country].filter((part) => part)
      return locationParts.length > 0 ? locationParts.join(', ') : 'N/A'
    }
  },
  {
    field: 'employees',
    headerName: '# Employees',
    width: 200,
    renderCell: (params) => {
      const employeeCount = formatNumberCommaSeparator(
        params?.row?.organization?.estimated_num_employees
      )
      const [anchorEl, setAnchorEl] = useState(null)
      const [isPlanCommonUpgradeModalOpen, setIsPlanCommonUpgradeModalOpen] = useState(false)
      const closeModal = (event) => {
        event.stopPropagation()
        setIsPlanCommonUpgradeModalOpen(false)
      }
      const openModal = (event) => {
        event.stopPropagation()
        setIsPlanCommonUpgradeModalOpen(true)
      }
      const handlePopoverOpen = (event) => {
        setAnchorEl(event.currentTarget)
      }

      const handlePopoverClose = () => {
        setAnchorEl(null)
      }

      const openPopover = Boolean(anchorEl)
      if (planName === 'free') {
        return (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: '5px',
              borderRadius: '4px',
              width: 'fit-content'
            }}
            onMouseEnter={handlePopoverOpen}
            onMouseLeave={handlePopoverClose}
          >
            <Typography
              sx={{
                color: `${theme?.palette.primary.primaryText}`,
                fontSize: '13px',
                fontWeight: '500',
                lineHeight: '16px',
                letterSpacing: '0em',
                filter: 'blur(4px)',
                userSelect: 'none'
              }}
            >
              N/A
            </Typography>
            <Popover
              open={openPopover}
              anchorEl={anchorEl}
              onClose={handlePopoverClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'center'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'center'
              }}
              sx={{ pointerEvents: 'none' }}
            >
              <Button
                variant='contained'
                sx={{
                  backgroundColor: `${theme?.palette.primary.primaryText}`,
                  color: 'white',
                  padding: '5px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  pointerEvents: 'auto',
                  '&:hover': {
                    backgroundColor: `${theme?.palette.primary.primaryText}`
                  }
                }}
                onClick={openModal}
              >
                Upgrade to Unlock
              </Button>
            </Popover>
            <CommonUpgradeModal
              currentPlan={planName}
              closeModal={closeModal}
              open={isPlanCommonUpgradeModalOpen}
            />
          </Box>
        )
      }
      return (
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
              cursor: 'pointer'
            }}
          >
            {employeeCount}
          </Typography>
        </Box>
      )
    }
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
          {params?.row?.organization?.industry}
        </Typography>
      </Box>
    )
  },
  {
    field: 'organization.intent.composite_score',
    headerName: 'Intent Composite Score',
    width: 200,
    renderCell: (params) => {
      const intentData = params.row.organization?.intent
      if (!intentData?.[0]) return 'N/A'

      const score = intentData[0].composite_score
      let scoreLevel = 'N/A'

      if (score >= 76 && score <= 100) {
        scoreLevel = 'High'
      } else if (score >= 63 && score <= 75) {
        scoreLevel = 'Medium'
      } else if (score >= 0 && score <= 62) {
        scoreLevel = 'Low'
      }

      return (
        <Typography
          sx={{
            color: theme?.palette.primary.primaryText,
            fontSize: '13px',
            fontWeight: '500'
          }}
        >
          {scoreLevel}
        </Typography>
      )
    }
  },
  {
    field: 'organization.intent.topic',
    headerName: 'Intent Topic',
    width: 200,
    renderCell: (params) => {
      const intentData = params.row.organization?.intent
      const topic = intentData?.[0]?.topic

      return (
        <Typography
          sx={{
            color: theme?.palette.primary.primaryText,
            fontSize: '13px',
            fontWeight: '500'
          }}
        >
          {topic || 'N/A'}
        </Typography>
      )
    }
  },
  {
    field: 'organization.intent.category',
    headerName: 'Intent Category',
    width: 200,
    renderCell: (params) => {
      const intentData = params.row.organization?.intent
      const category = intentData?.[0]?.category

      return (
        <Typography
          sx={{
            color: theme?.palette.primary.primaryText,
            fontSize: '13px',
            fontWeight: '500'
          }}
        >
          {category || 'N/A'}
        </Typography>
      )
    }
  },
  {
    field: 'keywords',
    headerName: 'Keywords',
    width: 200,
    renderCell: (params) => {
      const keywords = params?.row?.organization?.keywords || []
      const [anchorEl, setAnchorEl] = useState(null)
      const [isPlanCommonUpgradeModalOpen, setIsPlanCommonUpgradeModalOpen] = useState(false)
      const closeModal = (event) => {
        event.stopPropagation()
        setIsPlanCommonUpgradeModalOpen(false)
      }
      const openModal = (event) => {
        event.stopPropagation()
        setIsPlanCommonUpgradeModalOpen(true)
      }
      const handlePopoverOpen = (event) => {
        setAnchorEl(event.currentTarget)
      }

      const handlePopoverClose = () => {
        setAnchorEl(null)
      }

      const openPopover = Boolean(anchorEl)
      if (planName === 'free') {
        return (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: '5px',
              borderRadius: '4px',
              width: 'fit-content'
            }}
            onMouseEnter={handlePopoverOpen}
            onMouseLeave={handlePopoverClose}
          >
            <Typography
              sx={{
                color: `${theme?.palette.primary.primaryText}`,
                fontSize: '13px',
                fontWeight: '500',
                lineHeight: '16px',
                letterSpacing: '0em',
                filter: 'blur(4px)',
                userSelect: 'none'
              }}
            >
              N/A
            </Typography>
            <Popover
              open={openPopover}
              anchorEl={anchorEl}
              onClose={handlePopoverClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'center'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'center'
              }}
              sx={{ pointerEvents: 'none' }}
            >
              <Button
                variant='contained'
                sx={{
                  backgroundColor: `${theme?.palette.primary.primaryText}`,
                  color: 'white',
                  padding: '5px 16px',
                  fontSize: '14px',
                  pointerEvents: 'auto',
                  fontWeight: '600',
                  '&:hover': {
                    backgroundColor: `${theme?.palette.primary.primaryText}`
                  }
                }}
                onClick={openModal}
              >
                Upgrade to Unlock
              </Button>
            </Popover>
            <CommonUpgradeModal
              currentPlan={planName}
              closeModal={closeModal}
              open={isPlanCommonUpgradeModalOpen}
            />
          </Box>
        )
      }

      return (
        <Box
          sx={{
            color: `${theme?.palette.primary.primaryText}`,
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '16px',
            letterSpacing: '0em',
            cursor: 'pointer'
          }}
        >
          {keywords.map((keyword, index) => (
            <Typography
              sx={{
                color: `${theme?.palette.primary.primaryText}`,
                fontSize: '13px',
                fontWeight: '500',
                lineHeight: '16px',
                letterSpacing: '0em',
                filter: 'blur(4px)',
                userSelect: 'none'
              }}
              key={index}
            >
              {keyword || 'N/A'}
            </Typography>
          ))}
        </Box>
      )
    }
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
          {params?.row?.organization?.raw_address}
        </Typography>
      </Box>
    )
  },
  {
    field: 'status',
    headerName: 'Status',
    width: 200,
    renderCell: (params) => {
      const emailStatus = params?.row?.email_status

      const getColor = (status) => {
        switch (status) {
          case 'reject':
            return theme?.palette.error.main
          case 'pending':
            return theme?.palette.warning.main
          case 'verified':
            return theme?.palette.success.main
          default:
            return theme?.palette.text.main
        }
      }
      return (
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
              color: getColor(emailStatus),
              fontSize: '13px',
              fontWeight: '500',
              lineHeight: '16px',
              letterSpacing: '0em',
              cursor: 'pointer'
            }}
          >
            {emailStatus}
          </Typography>
        </Box>
      )
    }
  }
]
