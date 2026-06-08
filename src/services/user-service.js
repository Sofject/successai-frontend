import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from 'src/utils/base-query.js'
import { createSlice } from '@reduxjs/toolkit'

export const userSlice = createSlice({
  name: 'user',
  initialState: null,
  reducers: {
    setUser (state, action) {
      return action.payload
    }
  }
})

export const { setUser } = userSlice.actions
// Define a service using a base URL and expected endpoints
export const userApi = createApi({
  reducerPath: 'userApi',
  tagTypes: ['User'],
  baseQuery,
  endpoints: (builder) => ({
    getMe: builder.query({
      query: () => {
        return {
          url: 'users/me'
        }
      }
    }),
    getMeAndWorkspace: builder.query({
      query: () => {
        return {
          url: 'users/me/workspace'
        }
      }
    }),
    updateGoogleTracking: builder.query({
      query: () => {
        return {
          url: 'users/me/update-google-tracking'
        }
      }
    }),
    updateUser: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'users/me',
          body: data
        }
      }
    }),
    updateCompanyInfo: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'users/me/company-info',
          body: data
        }
      }
    }),
    sendEmailVerifyCode: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'users/me/send-email-verify-code',
          body: data
        }
      }
    }),
    sendEmailReplyVerificationCode: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'users/me/send-reply-email-verification',
          body: data
        }
      }
    }),
    verifyReplyEmailCode: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'users/me/verify-email-code',
          body: data
        }
      }
    }),
    getAllReplyEmails: builder.mutation({
      query: (data) => {
        return {
          method: 'POST',
          url: 'users/me/all-reply-emails',
          body: data
        }
      }
    }),
    updateEmail: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'users/me/email',
          body: data
        }
      }
    }),
    updatePassword: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'users/me/password',
          body: data
        }
      }
    }),
    resetPasswordUser: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'users/reset-password',
          body: data
        }
      }
    }),
    getSignedUrl: builder.mutation({
      query: (data) => {
        return {
          headers: {
            'Content-Type': undefined
          },
          method: 'POST',
          url: 'users/upload/image',
          body: data
        }
      }
    }),
    getWorkSpaceUser: builder.mutation({
      query: (id) => {
        return {
          method: 'GET',
          url: `users/${id}`
        }
      }
    }),
    updateUserName: builder.mutation({
      query: (data) => {
        return {
          url: 'users/name-change',
          method: 'PUT',
          body: data
        }
      }
    }),
    subscriptionExtension: builder.mutation({
      query: (data) => {
        return {
          url: 'users/subscription-extension',
          method: 'PUT',
          body: data
        }
      }
    }),
    updateDomainrRapidApiKey: builder.mutation({
      query: (data) => {
        return {
          url: 'users/update-domainr-rapidapi-key',
          method: 'POST',
          body: data
        }
      }
    })
  })
})

// Export hooks for usage in functional components, which are
// auto-generated based on the defined endpoints
export const {
  useGetMeQuery,
  useGetMeAndWorkspaceQuery,
  useLazyGetMeQuery,
  useLazyUpdateGoogleTrackingQuery,
  useUpdateUserMutation,
  useUpdateCompanyInfoMutation,
  useSendEmailVerifyCodeMutation,
  useSendEmailReplyVerificationCodeMutation,
  useVerifyReplyEmailCodeMutation,
  useGetAllReplyEmailsMutation,
  useUpdateEmailMutation,
  useUpdatePasswordMutation,
  useResetPasswordUserMutation,
  useGetSignedUrlMutation,
  useGetWorkSpaceUserMutation,
  useUpdateUserNameMutation,
  useSubscriptionExtensionMutation,
  useUpdateDomainrRapidApiKeyMutation
} = userApi
