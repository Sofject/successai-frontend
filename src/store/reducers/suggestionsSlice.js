import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  location: {
    cache: {},
    isLoading: false,
    lastUpdated: null
  },
  industry: {
    cache: {},
    isLoading: false,
    lastUpdated: null
  },
  titles: {
    cache: {},
    isLoading: false,
    lastUpdated: null
  }
}

const suggestionsSlice = createSlice({
  name: 'suggestions',
  initialState,
  reducers: {
    setSuggestionsLoading: (state, action) => {
      const { type, isLoading } = action.payload
      state[type].isLoading = isLoading
    },
    setSuggestions: (state, action) => {
      const { type, query, suggestions } = action.payload
      state[type].cache[query.toLowerCase()] = {
        suggestions,
        timestamp: Date.now()
      }
      state[type].isLoading = false
      state[type].lastUpdated = Date.now()
    },
    clearSuggestionsCache: (state, action) => {
      const type = action.payload
      state[type].cache = {}
    },
    clearAllSuggestions: (state) => {
      Object.keys(state).forEach(type => {
        state[type].cache = {}
      })
    }
  }
})

export const {
  setSuggestionsLoading,
  setSuggestions,
  clearSuggestionsCache,
  clearAllSuggestions
} = suggestionsSlice.actions

export default suggestionsSlice.reducer
