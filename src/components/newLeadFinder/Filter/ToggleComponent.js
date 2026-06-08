import useWindowWidth from '@components/useWindowWidth'
import { Box, styled, Tab, Tabs } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'

const StyledTabs = styled(Tabs)(({ theme, customWidth }) => ({
  backgroundColor: '#E1E3EC',
  minHeight: '44px',
  padding: 4,
  width: customWidth || '100%',
  maxWidth: customWidth ? { xs: '100%', md: customWidth } : { xs: '100%', md: '496px' },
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
  fontWeight: 700,
  borderRadius: '6px',
  fontSize: { xs: '12px', md: '14px' },
  flex: 1,
  whiteSpace: 'nowrap',
  '& .MuiTab-wrapper': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: '4px'
  },
  '&.Mui-selected': {
    color: theme.palette.primary.main
  }
}))

function a11yProps (index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

export default function ToggleComponent ({ alignment, handleChange, tabValues, tabTitles, customWidth, showSearchIcon = false, onClick }) {
  const singleTabValue = tabValues.split('|')
  const singleTabTitle = tabTitles.split('|')
  const windowWidth = useWindowWidth()
  return (
    <StyledTabs value={alignment} onChange={handleChange} onClick={onClick} aria-label='LeadFinder tabs' customWidth={customWidth}>
      {
        singleTabValue.map((item, index) => {
          const title = singleTabTitle[index] // map value with title
          return (
            <StyledTab
              value={item}
              key={item}
              label={
                showSearchIcon
                  ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {title}
                      {windowWidth > 1700
                        ? (
                            ' Finder'
                          )
                        : (
                          <SearchIcon sx={{ height: 18, width: 18 }} />
                          )}
                    </Box>
                    )
                  : (
                      title
                    )
              }
              {...a11yProps(index)}
            />
          )
        })
      }
    </StyledTabs>
  )
};
