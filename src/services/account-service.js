import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from 'src/utils/base-query.js'
import _ from 'lodash'
import { createSlice } from '@reduxjs/toolkit'

export const accountsSlice = createSlice({
  name: 'accounts',
  initialState: [],
  reducers: {
    setAccounts (state, action) {
      return action.payload
    },
    accountsAdded (state, action) {
      state.push(...action.payload)
    },
    accountUpdated (state, action) {
      const updatedAccount = action.payload
      const index = state.findIndex((a) => a._id === updatedAccount._id)
      if (index >= 0) {
        state[index] = { ...state[index], ...updatedAccount }
      }
    },
    accountDeleted (state, action) {
      const id = action.payload
      return state.filter((a) => a._id !== id)
    },
    accountsDeleted (state, action) {
      const { deleteAll, ids } = action.payload
      if (deleteAll) return []
      return state.filter((a) => !ids.includes(a._id))
    }
  }
})

export const {
  setAccounts,
  accountsAdded,
  accountUpdated,
  accountDeleted,
  accountsDeleted
} = accountsSlice.actions

// Define a service using a base URL and expected endpoints
export const accountApi = createApi({
  reducerPath: 'accountApi',
  tagTypes: ['Account'],
  baseQuery,
  endpoints: (builder) => ({
    connectMicrosoftAccount: builder.mutation({
      query: ({ code, reconnect, workspaceId, iframe, isWhitelabelCustomSMTPMail }) => {
        return {
          method: 'POST',
          url: 'accounts/microsoft',
          params: {
            ...(reconnect && { reconnect }),
            ...(iframe && { iframe })
          },
          body: { code, workspaceId, isWhitelabelCustomSMTPMail }
        }
      }
    }),
    connectGoogleAccount: builder.mutation({
      query: ({ reconnect, code, iframe }) => {
        return {
          method: 'POST',
          url: 'accounts/google',
          params: {
            ...(reconnect && { reconnect }),
            ...(iframe && { iframe })
          },
          body: code
        }
      }
    }),
    connectGoogleImapSmtp: builder.mutation({
      query: ({ reconnect, iframe, data }) => {
        return {
          method: 'POST',
          url: 'accounts/google-imap-smtp',
          params: {
            ...(reconnect && { reconnect }),
            ...(iframe && { iframe })
          },
          body: data
        }
      }
    }),
    connectCustomImapSmtpAccount: builder.mutation({
      query: ({ data, reconnect, iframe }) => {
        return {
          method: 'POST',
          url: 'accounts/custom-imap-smtp',
          params: {
            ...(reconnect && { reconnect }),
            ...(iframe && { iframe })
          },
          body: data
        }
      }
    }),
    getAccounts: builder.mutation({
      query: (queryParams) => {
        const params = new URLSearchParams(_.pickBy(queryParams))
        return {
          method: 'GET',
          url: 'accounts/me',
          params
        }
      }
    }),
    getAccountsLength: builder.mutation({
      query: (queryParams) => {
        const params = new URLSearchParams(_.pickBy(queryParams))
        return {
          method: 'GET',
          url: 'accounts/accountsLength',
          params
        }
      }
    }),
    getAccount: builder.mutation({
      query: (queryParams) => {
        const params = new URLSearchParams(_.pickBy(queryParams))
        return {
          method: 'GET',
          url: 'accounts/account',
          params
        }
      }
    }),
    getErrorLogs: builder.mutation({
      query: ({ data }) => {
        return {
          method: 'PUT',
          url: 'accounts/errorLogs',
          body: data
        }
      }
    }),
    getActivityLogs: builder.mutation({
      query: (queryParams) => {
        const params = new URLSearchParams(_.pickBy(queryParams))
        return {
          method: 'GET',
          url: 'accounts/activityLogs',
          params
        }
      }
    }),
    updateAccount: builder.mutation({
      query: ({ id, data }) => {
        return {
          method: 'PUT',
          url: `accounts/${id}`,
          body: data
        }
      }
    }),
    resumeAccount: builder.mutation({
      query: (id) => {
        return {
          method: 'PUT',
          url: `accounts/${id}/resume`
        }
      }
    }),
    pauseAccount: builder.mutation({
      query: (id) => {
        return {
          method: 'PUT',
          url: `accounts/${id}/pause`
        }
      }
    }),
    enableWarmup: builder.mutation({
      query: (id) => {
        return {
          method: 'PUT',
          url: `accounts/${id}/warmup/enable`
        }
      }
    }),
    pauseWarmup: builder.mutation({
      query: (id) => {
        return {
          method: 'PUT',
          url: `accounts/${id}/warmup/pause`
        }
      }
    }),
    bulkDelete: builder.mutation({
      query: (data) => {
        return {
          method: 'DELETE',
          url: 'accounts/bulk',
          body: data
        }
      }
    }),
    removeAccount: builder.mutation({
      query: (id) => {
        return {
          method: 'DELETE',
          url: `accounts/${id}`
        }
      }
    }),
    checkExistence: builder.mutation({
      query: (email) => {
        return {
          method: 'GET',
          url: `accounts/${email}/check-existence`
        }
      }
    }),
    testImap: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'accounts/test-imap',
          body: data
        }
      }
    }),
    testSmtp: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'accounts/test-smtp',
          body: data
        }
      }
    }),
    testSmtpImap: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'accounts/test-smtp-and-imap',
          body: data
        }
      }
    }),
    addBlocklist: builder.mutation({
      query: ({ data }) => {
        return {
          method: 'POST',
          url: 'warmup/add-blocklist',
          body: data
        }
      },
      invalidatesTags: ['BLOCKLIST']
    }),
    addBlocklistDomain: builder.mutation({
      query: ({ data }) => {
        return {
          method: 'POST',
          url: 'warmup/add-blocklist-domains',
          body: data
        }
      },
      invalidatesTags: ['BLOCKLIST']
    }),
    getBlocklist: builder.mutation({
      query: ({ params }) => {
        return {
          method: 'GET',
          url: 'warmup/get-blocklist',
          params
        }
      },
      providesTags: ['BLOCKLIST']
    }),
    duplicateCheck: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'warmup/duplicate',
          body: data
        }
      }
    }),
    deleteBlocklist: builder.mutation({
      query: (lists) => {
        return {
          method: 'DELETE',
          url: 'warmup/delete-blocklist',
          body: lists
        }
      },
      invalidatesTags: ['BLOCKLIST']
    }),
    assignTags: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'accounts/assign-tags',
          body: data
        }
      }
    }),
    removeDeletedAccount: builder.mutation({
      query: ({ email, eeAccountId, eeId }) => ({
        url: `accounts/email/${email}`,
        method: 'DELETE',
        body: {
          code: eeAccountId,
          connectionWith: eeId
        }
      })
    }),
    removeBulkDelete: builder.mutation({
      query: (data) => {
        return {
          method: 'DELETE',
          url: 'accounts/emails',
          body: data
        }
      }
    }),
    saveCsv: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'accounts/save/csv',
          body: data
        }
      }
    }),
    updateBulkAccounts: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'accounts/bulk-update',
          body: data
        }
      }
    })
  })
})

// Export hooks for usage in functional components, which are
// auto-generated based on the defined endpoints
export const {
  useConnectMicrosoftAccountMutation,
  useConnectGoogleAccountMutation,
  useConnectGoogleImapSmtpMutation,
  useConnectCustomImapSmtpAccountMutation,
  useGetAccountsMutation,
  useGetAccountsLengthMutation,
  useGetAccountMutation,
  useGetErrorLogsMutation,
  useUpdateAccountMutation,
  useResumeAccountMutation,
  usePauseAccountMutation,
  useEnableWarmupMutation,
  usePauseWarmupMutation,
  useBulkDeleteMutation,
  useRemoveAccountMutation,
  useCheckExistenceMutation,
  useTestImapMutation,
  useTestSmtpMutation,
  useTestSmtpImapMutation,
  useAddBlocklistMutation,
  useAddBlocklistDomainMutation,
  useDuplicateCheckMutation,
  useGetBlocklistMutation,
  useDeleteBlocklistMutation,
  useAssignTagsMutation,
  useRemoveDeletedAccountMutation,
  useRemoveBulkDeleteMutation,
  useGetActivityLogsMutation,
  useSaveCsvMutation,
  useUpdateBulkAccountsMutation
} = accountApi
