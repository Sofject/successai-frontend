import RecentSearchBlock from '@components/leadsFinder/RecentSearchBlockNew'
import SavedSearchBlock from '@components/leadsFinder/SavedSearchBlockNew'
import { Box, Divider, Typography, useTheme } from '@mui/material'
import { useGetSearchesQuery } from '@services/leads-service'
import { setSeachData } from '@store/reducers/search'
import { useDispatch, useSelector } from 'react-redux'
import { FilterFunnel } from 'src/icons/filterFunnel.js'

export default function FilterDescriptionComponent ({
  setSearchName,
  setSearchId,
  setIsSavedSearchDialogOpen,
  triggerGetAllSavedSearches,
  setActiveSavedTab,
  handleShowAllSavedSearchClick,
  isMobile,
  handleDrawerToggle
}) {
  const searchDataFromRedux = useSelector((state) => state?.search)
  const { alignment } = searchDataFromRedux || {}
  const theme = useTheme()
  const { data: searches, isLoading: isGetSearchesLoading } = useGetSearchesQuery({
    alignment
  })

  const dispatch = useDispatch()
  const handleSearchClick = (query) => {
    // The drawer will be closed by the MainComponent's handleSearchClick
    setActiveSavedTab('all')
    dispatch(
      setSeachData({
        ...searchDataFromRedux,
        [alignment === 'Companies' ? 'companyFilter' : 'filter']: query,
        shouldTrigger: true,
        selectedRows: [],
        alignment
      })
    )
  }

  const handleRecentSearchSave = (recentSearch) => {
    const defaultName = recentSearch.name?.trim() || `Recent Search ${new Date().toLocaleString()}`

    setSearchName(defaultName)
    setSearchId(null)

    dispatch(
      setSeachData({
        ...searchDataFromRedux,
        [alignment === 'Companies' ? 'companyFilter' : 'filter']: recentSearch.query,
        alignment
      })
    )
    setIsSavedSearchDialogOpen(true)
  }
  const handleEditSearchClick = (id) => {
    const search = searches.saved.find((s) => s._id === id)
    setSearchName(search.name.trim())
    setSearchId(id)
    setIsSavedSearchDialogOpen(true)
  }
  const handleShowAllSavedSearchClickLocal = () => {
    if (handleShowAllSavedSearchClick) {
      handleShowAllSavedSearchClick()
    } else {
    }
  }
  return (
    <>
      <Box
        sx={{
          backgroundColor: '#F2F4F6',
          borderRadius: '8px',
          width: '100%',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, md: '30px 0px' },
          overflowY: 'auto',
          boxSizing: 'border-box',
          gap: '5px'
        }}
      >
        <Box
          onClick={isMobile ? handleDrawerToggle : undefined}
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: '6px',
            backgroundColor: 'white',
            borderRadius: '8px',
            p: { xs: 2, sm: '20px' },
            boxShadow: '0px 8px 34px 0px rgba(40, 40, 123, 0.01)',
            maxHeight: { xs: 'auto', md: '10%' },
            width: '520px',
            maxWidth: { xs: '100%', sm: '480px' },
            mx: 'auto',
            cursor: isMobile ? 'pointer' : 'default'
          }}
        >
          <FilterFunnel sx={{ fontSize: { xs: '14px', sm: '16px' } }} />
          <Typography
            variant='body1'
            sx={{
              fontWeight: 700,
              fontSize: { xs: '14px', sm: '16px' },
              color: theme.palette.primary.primaryText
            }}
          >
            {isMobile ? 'Click to apply filters' : 'Apply filters on the left to start your search'}
          </Typography>
        </Box>
        <Box sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: { xs: '100%', sm: '480px' },
          gap: 2
        }}
        >
          <Divider
            sx={{
              borderColor: '#D7D9E6',
              flex: 1,
              '&::before, &::after': { borderColor: '#D7D9E6' }
            }}
          />
          <Typography sx={{ fontSize: { xs: 12, sm: 13 }, fontWeight: 500, px: 1 }}>or</Typography>
          <Divider
            sx={{
              borderColor: '#D7D9E6',
              flex: 1,
              '&::before, &::after': { borderColor: '#D7D9E6' }
            }}
          />
        </Box>
        <RecentSearchBlock
          searches={searches}
          isLoading={isGetSearchesLoading}
          onSearchClick={handleSearchClick}
          onSaveSearchClick={handleRecentSearchSave}
        />
        <Box sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: { xs: '100%', sm: '480px' },
          gap: 2
        }}
        >
          <Divider
            sx={{
              borderColor: '#D7D9E6',
              flex: 1,
              '&::before, &::after': { borderColor: '#D7D9E6' }
            }}
          />
          <Typography sx={{ fontSize: { xs: 12, sm: 13 }, fontWeight: 500, px: 1 }}>or</Typography>
          <Divider
            sx={{
              borderColor: '#D7D9E6',
              flex: 1,
              '&::before, &::after': { borderColor: '#D7D9E6' }
            }}
          />
        </Box>
        <SavedSearchBlock
          searches={searches}
          isLoading={isGetSearchesLoading}
          onSearchClick={handleSearchClick}
          onEditSearchClick={handleEditSearchClick}
          onAllSavedClick={handleShowAllSavedSearchClickLocal}
          showLess
        />
      </Box>
    </>
  )
}
