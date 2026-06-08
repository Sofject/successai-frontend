import FilterColumn from '@components/newLeadFinder/Filter'
import MainComponent from '@components/newLeadFinder/MainComponent'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useGetSaveFilesMutation, useGetSaveCompanyFilesMutation, useFindLeadByIdQuery, useFindCompanyByIdQuery } from '@services/leads-service'
import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { filterObject } from 'src/utils/util.js'
import { isEqual } from 'lodash'
import HeaderWithPopoverUpdated from '@components/HeaderWithPopoverUpdated'
import { useBillingUsageQuery } from '@services/billing-service'
import { useGetMeAndWorkspaceQuery } from '@services/user-service'
import CreditBalance from '@components/leadsFinder/CreditBalance'
import { toast } from 'react-hot-toast'
import { setSeachData, triggerSaveSearchDialog } from '../store/reducers/search.js'
import SavedSearchDrawer from 'src/components/leadsFinder/SavedSearchDrawer.js'

export default function NewLeadFinder () {
  const [searchParams] = useSearchParams()
  const leadId = searchParams.get('lead')
  const companyId = searchParams.get('company')
  const searchQuery = searchParams.get('search')
  const companySearchQuery = searchParams.get('companySearch')
  const searchDataFromRedux = useSelector((state) => state?.search)
  const mainComponentRef = useRef()
  const {
    filter,
    companyFilter,
    alignment,
    infinityToasterId
  } = searchDataFromRedux || {}
  const [clearLocation, setClearLocation] = useState(false)
  const { data: usage } = useBillingUsageQuery()
  const { data } = useGetMeAndWorkspaceQuery()
  const [prevFilter, setPrevFilter] = useState({})
  const [toggle, setToggle] = useState(null)
  const [summarytoggle, setSummaryToggle] = useState(null)
  const theme = useTheme()
  const dispatch = useDispatch()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 })
  const [newTabPagination, setNewTabPagination] = useState({ page: 0, pageSize: 25 })
  const [masterPaginationModel, setMasterPaginationModel] = useState({ page: 0, pageSize: 25 })
  // Additional state variables needed for FilterColumn
  const savedSearchDrawerRef = useRef(null)
  const [activeSavedTab, setActiveSavedTab] = useState('new')
  const [selectFirstResults, setSelectFirstResults] = useState(1)
  const [selectLastResults, setSelectLastResults] = useState(25)
  const [selectMenuDropdown, setSelectMenuDropdown] = useState({
    selectPage: false,
    selectAll: false,
    selectFirst: false
  })
  const [currentQueryHash, setCurrentQueryHash] = useState(null)
  const [currentQueryHashName, setCurrentQueryHashName] = useState(null)
  const [downloadFiles, setDownloadFiles] = useState([])
  const [page] = useState(1)
  const [limit] = useState(50)
  const [totalFiles, setTotalFiles] = useState(0)
  const [refresh] = useState(false)
  const [shouldFetch] = useState(true)
  const [openMobileFilterDrawer, setOpenMobileFilterDrawer] = useState(false)
  const isManualSearchRef = useRef(false)
  // File download mutations
  const [getSaveFiles] = useGetSaveFilesMutation()
  const [getSavedCompanyFiles] = useGetSaveCompanyFilesMutation()
  // Fetch single lead by ID when leadId parameter is present
  const { data: singleLeadData, isLoading: isLoadingSingleLead, error: singleLeadError } = useFindLeadByIdQuery(leadId, {
    skip: !leadId // Only fetch when leadId exists
  })
  // Fetch single company by ID when companyId parameter is present
  const { data: singleCompanyData, isLoading: isLoadingSingleCompany, error: singleCompanyError } = useFindCompanyByIdQuery(companyId, {
    skip: !companyId // Only fetch when companyId exists
  })
  // isSavingSearch is managed by MainComponent
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const usedFilter = alignment === 'Companies' ? companyFilter : filter

  // Helper function to check if filters have meaningful content
  const hasValidFilters = (filterObj) => {
    if (!filterObj || typeof filterObj !== 'object') return false
    const filtered = filterObject(filterObj)
    return Object.keys(filtered).length > 0
  }

  // Helper function to check if filters actually changed in a meaningful way
  const filtersHaveChanged = (oldFilters, newFilters) => {
    const oldFiltered = filterObject(oldFilters || {})
    const newFiltered = filterObject(newFilters || {})
    return !isEqual(oldFiltered, newFiltered)
  }
  // eslint-disable-next-line camelcase
  const { general_search_types, ...filterForCount } = usedFilter
  const filterCount = Object.keys(filterObject(filterForCount)).length
  // Calculate offset for pagination
  const offset = (page - 1) * limit
  // Function to handle clearing query hash filter
  const handleClearQueryHashFilter = () => {
    setCurrentQueryHash(null)
    setCurrentQueryHashName(null)
  }
  // Function to fetch files
  const fetchFiles = async (customAlignment) => {
    const activeAlignment = customAlignment ?? alignment
    try {
      const files = activeAlignment === 'Companies'
        ? await getSavedCompanyFiles({ limit, offset })
        : await getSaveFiles({ limit, offset })
      setDownloadFiles(files?.data?.docs)
      setTotalFiles(files?.data?.total)
    } catch (error) {
    }
  }
  // Effect to fetch files when needed
  useEffect(() => {
    if (shouldFetch) {
      fetchFiles()
    }
  }, [page, limit, refresh])

  // Effect to immediately switch tab when companyId is present in URL
  useEffect(() => {
    if (companyId && alignment !== 'Companies') {
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          alignment: 'Companies'
        })
      )
    }
  }, [companyId])

  // Effect to handle leadId parameter - update Redux when single lead data is fetched
  useEffect(() => {
    if (leadId && singleLeadData) {
      const { pagination, people } = singleLeadData

      // Update Redux with single lead data
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          total: pagination?.total_entries || 1,
          leads: people || [],
          alignment: 'People', // Force People tab
          filter: {}, // Clear any existing filters
          shouldTrigger: false
        })
      )
    } else if (!leadId && searchDataFromRedux.leads.length > 0 && Object.keys(searchDataFromRedux.filter).length === 0) {
      // If leadId is cleared and there are leads with no filters, clear the leads
      // This handles when user navigates from /leadFinder?lead=xyz to /leadFinder
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          total: 0,
          leads: [],
          companies: [],
          companiesTotal: 0,
          selectedRows: []
        })
      )
    }
  }, [leadId, singleLeadData, dispatch])

  // Effect to handle companyId parameter - update Redux when single company data is fetched
  useEffect(() => {
    if (companyId && singleCompanyData) {
      const { pagination, companies: companiesData } = singleCompanyData

      // Update Redux with single company data
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          companiesTotal: pagination?.total_entries || 1,
          companies: companiesData || [],
          alignment: 'Companies', // Force Companies tab
          companyFilter: {}, // Clear any existing filters
          shouldTrigger: false
        })
      )
    } else if (!companyId && searchDataFromRedux.companies.length > 0 && Object.keys(searchDataFromRedux.companyFilter).length === 0) {
      // If companyId is cleared and there are companies with no filters, clear the companies
      // This handles when user navigates from /leadFinder?company=xyz to /leadFinder
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          total: 0,
          leads: [],
          companies: [],
          companiesTotal: 0,
          selectedCompanyRows: []
        })
      )
    }
  }, [companyId, singleCompanyData, dispatch])

  // Effect to handle search query parameter - update Redux and trigger search
  useEffect(() => {
    if (leadId || companyId) {
      return
    }

    if (searchQuery && searchQuery.trim() !== '') {
      // Set filter with the search term
      const searchFilter = {
        general_include: [searchQuery.trim()],
        general_search_types: {
          name: true,
          email: true,
          linkedin: false,
          phone_exists: null
        }
      }

      // Update Redux with search filter and trigger search
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          filter: searchFilter,
          alignment: 'People', // Force People tab
          shouldTrigger: true, // Trigger search automatically
          selectedRows: []
        })
      )
    } else if (!searchQuery && searchDataFromRedux.filter.general_include && searchDataFromRedux.leads.length > 0) {
      // If search parameter is removed and there are leads with general_include filter, clear them
      // This handles when user navigates from /leadFinder?search=xyz to /leadFinder
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          total: 0,
          leads: [],
          filter: {},
          selectedRows: []
        })
      )
    }
  }, [searchQuery, leadId, companyId, dispatch])

  // Effect to handle company search query parameter - update Redux and trigger search
  useEffect(() => {
    if (leadId || companyId) {
      return
    }

    if (companySearchQuery && companySearchQuery.trim() !== '') {
      // Set company filter with the search term
      const searchFilter = {
        name: [companySearchQuery.trim()]
      }

      // Update Redux with company search filter and trigger search
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          companyFilter: searchFilter,
          alignment: 'Companies', // Force Companies tab
          shouldTrigger: true, // Trigger search automatically
          selectedCompanyRows: []
        })
      )
    } else if (!companySearchQuery && searchDataFromRedux.companyFilter.name && searchDataFromRedux.companies.length > 0) {
      // If company search parameter is removed and there are companies with name filter, clear them
      // This handles when user navigates from /leadFinder?companySearch=xyz to /leadFinder
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          companiesTotal: 0,
          companies: [],
          companyFilter: {},
          selectedCompanyRows: []
        })
      )
    }
  }, [companySearchQuery, leadId, companyId, dispatch])

  const handleChange = (event, newAlignment) => {
    handleClearQueryHashFilter()
    if (newAlignment) {
      if (newAlignment === 'Companies') {
        setPrevFilter(companyFilter)
      } else {
        setPrevFilter(filter)
      }
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          alignment: newAlignment
        })
      )
      fetchFiles(newAlignment)
    }
  }
  const handleClear = () => {
    setPaginationModel({ page: 0, pageSize: 25 })
    setNewTabPagination({ page: 0, pageSize: 25 })
    setMasterPaginationModel({ page: 0, pageSize: 25 })
    if (alignment === 'Companies') {
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          companies: [],
          companyFilter: {},
          companiesTotal: 0
        })
      )
    } else {
      toast.remove(infinityToasterId)
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          leads: [],
          filter: {},
          total: 0,
          selectedRows: [],
          infinityToasterId: null
        })
      )
    }
    setPrevFilter({})
    setClearLocation(true)
    setSelectFirstResults(1)
    setSelectLastResults(25)
    setSelectMenuDropdown({
      selectPage: false,
      selectAll: false,
      selectFirst: false
    })
  }
  const handleSaveSearchClick = () => {
    dispatch(triggerSaveSearchDialog())
  }

  const handleShowAllSavedSearchClick = () => {
    savedSearchDrawerRef.current?.openDrawer()
  }

  const handleSearchSelect = (query) => {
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

  const handleEditSearch = (id) => {
  }
  const handleFilterChange = (key, value, shouldTriggerSearch = false) => {
    if (alignment === 'Companies') {
      const updatedCompanyFilters = filterObject({ ...companyFilter, [key]: value })
      if (!isEqual(companyFilter, updatedCompanyFilters)) {
        const filterLength = Object.keys(updatedCompanyFilters)?.length
        dispatch(
          setSeachData({
            ...searchDataFromRedux,
            companyFilter: updatedCompanyFilters,
            shouldTrigger: shouldTriggerSearch,
            ...(filterLength === 0 && { companies: [] })
          })
        )
      }
    } else {
      const updatedFilter = filterObject({ ...filter, [key]: value })
      if (!isEqual(filter, updatedFilter)) {
        const filterLength = Object.keys(updatedFilter)?.length
        dispatch(
          setSeachData({
            ...searchDataFromRedux,
            filter: updatedFilter,
            selectedRows: [],
            shouldTrigger: shouldTriggerSearch,
            ...(filterLength === 0 && { leads: [] })
          })
        )
      }
    }
  }

  const onKeyPressSearch = (event) => {
    if (event?.code === 'Enter') {
      mainComponentRef.current?.triggerSearch()
    }
  }
  const handleClose = () => {
    setToggle(null)
  }
  const handleClickButton = (event) => {
    setToggle(event.currentTarget)
  }
  const handleClickSummaryButton = (event) => {
    setSummaryToggle(event.currentTarget)
  }
  const handleSummaryClose = () => {
    setSummaryToggle(null)
  }

  const handleOpenMobileFilterDrawer = () => {
    if (isMobile) {
      setOpenMobileFilterDrawer(true)
      // reset after a short delay to allow the effect to trigger
      setTimeout(() => setOpenMobileFilterDrawer(false), 100)
    }
  }

  const handleDelayedSearch = () => {
    const currentFilter = alignment === 'Companies' ? companyFilter : filter
    setPrevFilter(currentFilter)
    
    dispatch(
      setSeachData({
        ...searchDataFromRedux,
        shouldTrigger: true,
        isSearching: true
      })
    )
  }

  const handleMultipleFilterChange = (updates, shouldTriggerSearch = false) => {
    const targetFilter = alignment === 'Companies' ? companyFilter : filter
    const updated = filterObject({
      ...targetFilter,
      ...updates
    })

    if (!isEqual(targetFilter, updated)) {
      const filterLength = Object.keys(updated)?.length
      dispatch(
        setSeachData({
          ...searchDataFromRedux,
          [alignment === 'Companies' ? 'companyFilter' : 'filter']: updated,
          selectedRows: [],
          shouldTrigger: shouldTriggerSearch,
          ...(filterLength === 0 && { [alignment === 'Companies' ? 'companies' : 'leads']: [] })
        })
      )
    }
  }
  
  useEffect(() => {
    if (searchDataFromRedux.shouldTrigger === true) {
      const timer = setTimeout(() => {
        dispatch(
          setSeachData({
            ...searchDataFromRedux,
            shouldTrigger: false
          })
        )
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [searchDataFromRedux.shouldTrigger])

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          width: '100%',
          minHeight: { xs: '100vh', md: '100%' },
          overflowY: 'auto'
        }}
      >
        <Box
          sx={{
            width: '96%',
            height: { xs: 'auto', md: '100%' },
            minHeight: { xs: 'calc(100vh - 40px)', md: '100%' },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'center'
          }}
        >
          <Box
            sx={{
              width: '100%',
              display: { xs: 'none', md: 'flex' },
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              alignItems: 'center',
              pb: 2
            }}
          >
            <HeaderWithPopoverUpdated
              title='Lead Finder'
              selectedTimeline={data?.workspace}
              usage={usage}
            />
            <CreditBalance usage={usage} />
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              flexGrow: 1,
              width: '100%',
              margin: 0,
              padding: 0,
              justifyContent: 'space-between',
              gap: 2,
              overflowY: { xs: 'visible', md: 'hidden' },
              minHeight: { xs: '100%', md: 'calc(100vh - 200px)' }
            }}
          >
            {/* Left Side - Consisting the different filter options */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                width: { xs: '100%', md: 'calc(25% - 8px)' },
                height: { xs: 'auto', md: '100%' },
                gap: 1,
                flexShrink: 0
              }}
            >
              <FilterColumn
                handleChange={handleChange}
                isMobile={isMobile}
                filterCount={filterCount}
                handleClear={handleClear}
                clearLocation={clearLocation}
                setClearLocation={setClearLocation}
                isSavingSearch={false}
                handleSaveSearchClick={handleSaveSearchClick}
                handleShowAllSavedSearchClick={handleShowAllSavedSearchClick}
                filter={usedFilter}
                handleFilterChange={handleFilterChange}
                height='78vh'
                alignment={alignment}
                delayedSearch={handleDelayedSearch}
                prevFilter={prevFilter}
                onKeyPressSearch={onKeyPressSearch}
                handleClose={handleClose}
                toggle={toggle}
                handleClickButton={handleClickButton}
                summarytoggle={summarytoggle}
                handleClickSummaryButton={handleClickSummaryButton}
                handleSummaryClose={handleSummaryClose}
                theme={theme}
                handleMultipleFilterChange={handleMultipleFilterChange}
                leadId={leadId}
                companyId={companyId}
                searchQuery={searchQuery}
                companySearchQuery={companySearchQuery}
                openMobileDrawer={openMobileFilterDrawer}
              />
            </Box>
            {/* Right Side - Main component consisting of 3 tabs and tables */}
            <MainComponent
              ref={mainComponentRef}
              prevFilter={prevFilter}
              setPrevFilter={setPrevFilter}
              isLoadingSingleLead={isLoadingSingleLead}
              leadId={leadId}
              isLoadingSingleCompany={isLoadingSingleCompany}
              companyId={companyId}
              searchQuery={searchQuery}
              companySearchQuery={companySearchQuery}
              paginationModel={paginationModel}
              setPaginationModel={setPaginationModel}
              newTabPagination={newTabPagination}
              setNewTabPagination={setNewTabPagination}
              masterPaginationModel={masterPaginationModel}
              setMasterPaginationModel={setMasterPaginationModel}
              onOpenMobileFilterDrawer={handleOpenMobileFilterDrawer}
              isMobile={isMobile}
            />
          </Box>
        </Box>
      </Box>
      {/* Saved Search Drawer */}
      <SavedSearchDrawer
        ref={savedSearchDrawerRef}
        alignment={alignment}
        onSearchSelect={handleSearchSelect}
        onEditSearch={handleEditSearch}
      />
    </>
  )
}
