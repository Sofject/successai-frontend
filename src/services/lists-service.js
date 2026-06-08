import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from 'src/utils/base-query.js'
import _ from 'lodash'

export const listsApi = createApi({
  reducerPath: 'listsApi',
  tagTypes: ['LISTS', 'LIST_LEADS'],
  baseQuery,
  endpoints: (builder) => ({
    // Create a new list
    createList: builder.mutation({
      query: (data) => ({
        method: 'POST',
        url: 'lists',
        body: data
      }),
      invalidatesTags: ['LISTS'],
      transformResponse: (response) => response.data
    }),

    // Get all lists with pagination
    getLists: builder.query({
      query: (queryParams) => {
        const params = new URLSearchParams(_.pickBy(queryParams))
        return {
          method: 'GET',
          url: '/lists',
          params
        }
      },
      transformResponse: (response) => response.data,
      providesTags: ['LISTS']
    }),

    // Get a single list by ID
    getList: builder.query({
      query: (id) => ({
        method: 'GET',
        url: `lists/${id}`
      }),
      transformResponse: (response) => response.data,
      providesTags: (_, __, arg) => [`LIST_${arg}`]
    }),

    // Update a list
    updateList: builder.mutation({
      query: ({ id, data }) => ({
        method: 'PUT',
        url: `lists/${id}`,
        body: data
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (result) => [
        'LISTS',
        `LIST_${result?.list._id}`
      ]
    }),

    // Delete a list
    deleteList: builder.mutation({
      query: ({ id, activeTab }) => ({
        method: 'DELETE',
        url: `lists/${id}/${activeTab}`
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['LISTS']
    }),
    // Delete rows in list
    postRows: builder.mutation({
      query: ({ selectedList, selectedRows, activeTab }) => ({
        method: 'POST',
        url: 'lists/rows',
        body: { selectedList, selectedRows, activeTab }
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['LISTSROW']
    }),

    // Add leads to a list
    addLeadsToList: builder.mutation({
      query: ({ listId, leads, workspaceId }) => ({
        method: 'POST',
        url: `lists/${listId}/leads`,
        body: { leads, workspaceId }
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (_, __, arg) => [
        'LISTS',
        `LIST_${arg.listId}`,
        'LIST_LEADS'
      ]
    }),

    // Get leads from a list
    getListLeads: builder.query({
      query: ({ listId, params }) => ({
        method: 'GET',
        url: `lists/${listId}/leads`,
        params
      }),
      transformResponse: (response) => response.data,
      providesTags: (_, __, arg) => [
        `LIST_${arg.listId}`,
        'LIST_LEADS'
      ]
    }),

    // Remove leads from a list
    removeLeadsFromList: builder.mutation({
      query: ({ listId, leadIds }) => ({
        method: 'DELETE',
        url: `lists/${listId}/leads`,
        body: { leadIds }
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (_, __, arg) => [
        'LISTS',
        `LIST_${arg.listId}`,
        'LIST_LEADS'
      ]
    }),

    // Get lists by workspace
    getListsByWorkspace: builder.query({
      query: (workspaceId) => ({
        method: 'GET',
        url: `lists/workspace/${workspaceId}`
      }),
      transformResponse: (response) => response.data,
      providesTags: ['LISTS']
    }),

    // Get list statistics
    getListStats: builder.query({
      query: (listId) => ({
        method: 'GET',
        url: `lists/${listId}/stats`
      }),
      transformResponse: (response) => response.data,
      providesTags: (_, __, arg) => [`LIST_${arg}`]
    }),

    // Search lists
    searchLists: builder.query({
      query: (params) => ({
        method: 'GET',
        url: 'lists/search',
        params
      }),
      transformResponse: (response) => response.data,
      providesTags: ['LISTS']
    }),

    addLeadsfromList: builder.mutation({
      query: ({ params, ...data }) => {
        return {
          method: 'POST',
          url: 'lists/add-leads-to-campaign',
          body: data,
          ...(params && { params })
        }
      }
    }),

    addLeadstomList: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'lists/add-leads-to-list',
          body: data
        }
      }
    }),

    addEnrichList: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'lists/enrich-leads-to-list',
          body: data
        }
      }
    }),

    // Duplicate a list
    duplicateList: builder.mutation({
      query: (id) => ({
        method: 'POST',
        url: `lists/${id}/duplicate`
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['LISTS']
    }),

    getDownloadList: builder.mutation({
      query: (params) => {
        const id = typeof params === 'string' ? params : params.id
        const queryParams = typeof params === 'object' && params.params ? params.params : {}

        // Build query string for range parameters
        const searchParams = new URLSearchParams()
        if (queryParams.start) searchParams.append('start', queryParams.start)
        if (queryParams.end) searchParams.append('end', queryParams.end)
        if (queryParams.offset !== undefined) searchParams.append('offset', queryParams.offset)
        if (queryParams.limit) searchParams.append('limit', queryParams.limit)

        const queryString = searchParams.toString()
        const url = `lists/download/list/${id}${queryString ? `?${queryString}` : ''}`

        return {
          method: 'GET',
          url
        }
      }
    }),

    createLeadsList: builder.mutation({
      query: ({ id, data }) => {
        return {
          method: 'POST',
          url: `lists/${id}/leads`,
          body: data
        }
      }
    })
  })
})

// Export hooks for usage in functional components
export const {
  useCreateListMutation,
  useGetListsQuery,
  useGetListQuery,
  useUpdateListMutation,
  useDeleteListMutation,
  usePostRowsMutation,
  useAddLeadsToListMutation,
  useGetListLeadsQuery,
  useRemoveLeadsFromListMutation,
  useGetListsByWorkspaceQuery,
  useGetListStatsQuery,
  useSearchListsQuery,
  useDuplicateListMutation,
  // Lazy query variants
  useLazyGetListsQuery,
  useLazyGetListQuery,
  useLazyGetListLeadsQuery,
  useLazyGetListsByWorkspaceQuery,
  useLazyGetListStatsQuery,
  useAddLeadsfromListMutation,
  useLazySearchListsQuery,
  useGetDownloadListMutation,
  useCreateLeadsListMutation,
  useAddLeadstomListMutation,
  useAddEnrichListMutation
} = listsApi
