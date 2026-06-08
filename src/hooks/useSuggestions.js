import { useCallback, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useGetSuggestionsMutation } from 'src/services/leads-service.js'
import { setSuggestionsLoading, setSuggestions } from 'src/store/reducers/suggestionsSlice.js'

export const useSuggestions = (type) => {
  const dispatch = useDispatch()
  const [getSuggestions] = useGetSuggestionsMutation()
  const [currentQuery, setCurrentQuery] = useState('')
  const debounceRef = useRef(null)

  // Get state from Redux
  const { cache, isLoading } = useSelector(state => state.suggestions[type])

  // Get suggestions for current query from cache
  const suggestions = currentQuery && cache[currentQuery.toLowerCase()]
    ? cache[currentQuery.toLowerCase()].suggestions
    : []

  const fetchSuggestions = useCallback(async (inputValue) => {
    setCurrentQuery(inputValue)

    if (!inputValue || inputValue.length < 2) {
      setCurrentQuery('')
      return
    }

    const queryKey = inputValue.toLowerCase()

    // Check cache first
    if (cache[queryKey]) {
      // Cache hit
      const cacheAge = Date.now() - cache[queryKey].timestamp
      const CACHE_TTL = 30 * 60 * 1000 // 30 minutes

      if (cacheAge < CACHE_TTL) {
        return // cached data
      }
    }

    // Clear previous timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    // Set new timeout for debounced API call
    debounceRef.current = setTimeout(async () => {
      dispatch(setSuggestionsLoading({ type, isLoading: true }))

      try {
        const result = await getSuggestions({
          query: inputValue,
          type,
          limit: 20
        }).unwrap()

        dispatch(setSuggestions({
          type,
          query: inputValue,
          suggestions: result.data.suggestions.map(item => item.value)
        }))
      } catch (error) {
        dispatch(setSuggestionsLoading({ type, isLoading: false }))
      }
    }, 300) // 300ms debounce
  }, [dispatch, type, cache])

  const fetchDependentSuggestions = useCallback(async (parentCountry) => {
    if (!parentCountry) return

    const cacheKey = `dependent-${parentCountry.toLowerCase()}`

    if (cache[cacheKey]) {
      const cacheAge = Date.now() - cache[cacheKey].timestamp
      const CACHE_TTL = 30 * 60 * 1000

      if (cacheAge < CACHE_TTL) {
        return cache[cacheKey].suggestions
      }
    }

    dispatch(setSuggestionsLoading({ type, isLoading: true }))

    try {
      const result = await getSuggestions({
        type: 'dependent-location',
        parentCountry,
        limit: 50
      }).unwrap()

      const suggestions = result.data.suggestions.map(item => item.value)

      dispatch(setSuggestions({
        type,
        query: cacheKey,
        suggestions
      }))

      return suggestions
    } catch (error) {
      dispatch(setSuggestionsLoading({ type, isLoading: false }))
      return []
    }
  }, [dispatch, type, cache, getSuggestions])

  return { suggestions, isLoading, fetchSuggestions, fetchDependentSuggestions }
}
