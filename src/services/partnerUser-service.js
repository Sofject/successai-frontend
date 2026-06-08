import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from 'src/utils/base-query.js'

export const partneruserApi = createApi({
  reducerPath: 'partneruserApi',
  tagTypes: ['PartnerUser'],
  baseQuery,
  endpoints: (builder) => ({
    getAllPartnerUsers: builder.query({
      query: (params) => {
        return {
          method: 'GET',
          url: '/sub-user-management/users',
          params
        }
      }
    }),
    updateUserEmail: builder.mutation({
      query: ({ id, ...body }) => {
        return {
          method: 'PUT',
          url: `sub-user-management/user/${id}`,
          body
        }
      }
    }),
    updateAssignedPlan: builder.mutation({
      query: ({ userId, planId }) => {
        return {
          method: 'POST',
          url: `sub-user-management/user/${userId}/assign-plan/${planId}`
        }
      }
    }),

    removeSubUserPlan: builder.mutation({
      query: ({ userId }) => {
        return {
          method: 'PUT',
          url: `sub-user-management/user/remove-plan/${userId}`
        }
      }
    }),

    updateUserPassword: builder.mutation({
      query: ({ id, ...body }) => {
        return {
          method: 'PUT',
          url: `sub-user-management/user/${id}/password`,
          body
        }
      }
    }),
    getUserAuthToken: builder.query({
      query: (data) => {
        return {
          method: 'POST',
          url: 'sub-user-management/token',
          body: data
        }
      }
    }),
    deleteUser: builder.mutation({
      query: (userId) => {
        return {
          method: 'DELETE',
          url: 'sub-user-management/user',
          body: userId
        }
      }
    }),
    disableUser: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: '/sub-user-management/disable',
          body: data
        }
      }
    }),
    enableUser: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: '/sub-user-management/enable',
          body: data
        }
      }
    }),
    getPartnerUsage: builder.query({
      query: () => {
        return {
          method: 'GET',
          url: '/sub-user-management/user/plan-usage'
        }
      },
      transformResponse: (res) => res.data
    }),
    updateUserUsage: builder.mutation({
      query: ({ id, data }) => {
        return {
          method: 'PUT',
          url: `/sub-user-management/user/update-usage/${id}`,
          body: data
        }
      }
    }),
    getPlanUsageByUser: builder.query({
      query: (id) => {
        return {
          method: 'GET',
          url: `/sub-user-management/user/plan-usage/${id}`
        }
      },
      transformResponse: (res) => res.data
    })
  })
})

export const {
  useGetAllPartnerUsersQuery,
  useUpdateUserEmailMutation,
  useUpdateAssignedPlanMutation,
  useUpdateUserPasswordMutation,
  useLazyGetUserAuthTokenQuery,
  useDeleteUserMutation,
  useDisableUserMutation,
  useEnableUserMutation,
  useGetPartnerUsageQuery,
  useUpdateUserUsageMutation,
  useLazyGetPlanUsageByUserQuery,
  useRemoveSubUserPlanMutation
} = partneruserApi
