import { createSlice } from '@reduxjs/toolkit'
const initialState = {
  total: 0,
  selectedRows: [],
  selectedCompanyRows: [],
  leads: [],
  companies: [],
  filter: {},
  companyFilter: {},
  companiesTotal: 0,
  alignment: 'People',
  shouldTrigger: false,
  infinityToasterId: null,
  searchData: '',
  triggerSaveSearch: false,
  isSearching: false
}

const search = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSeachData: (state, action) => {
      state.total = action.payload.total
      state.selectedRows = action.payload.selectedRows
      state.selectedCompanyRows = action.payload.selectedCompanyRows
      state.leads = action.payload.leads
      state.companies = action.payload.companies
      state.filter = action.payload.filter
      state.companyFilter = action.payload.companyFilter
      state.companiesTotal = action.payload.companiesTotal
      state.searchReftch = action.payload.searchReftch
      state.alignment = action.payload.alignment
      state.shouldTrigger = action.payload.shouldTrigger
      state.infinityToasterId = action.payload.infinityToasterId
      state.triggerSaveSearch = action.payload.triggerSaveSearch
      if (action.payload.isSearching !== undefined) {
        state.isSearching = action.payload.isSearching
      }
    },
    searchByEmail (state, action) {
      state.searchData = action.payload.searchData
    },
    triggerSaveSearchDialog: (state) => {
      state.triggerSaveSearch = true
    },
    resetSaveSearchTrigger: (state) => {
      state.triggerSaveSearch = false
    }
  }
})

export default search.reducer

export const { setSeachData, searchByEmail, triggerSaveSearchDialog, resetSaveSearchTrigger } = search.actions
