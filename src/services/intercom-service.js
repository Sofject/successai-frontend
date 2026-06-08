import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from 'src/utils/base-query.js'

// Define a service using a base URL and expected endpoints
export const intercom = createApi({
  reducerPath: 'intercom',
  tagTypes: ['INTERCOM'],
  baseQuery,
  endpoints: (builder) => ({
    updateIntercom: builder.mutation({
      query: (data) => {
        return {
          method: 'PUT',
          url: 'intercom/update-intercom',
          body: data
        }
      }
    }),
    updateOnboardingAttributes: builder.mutation({
      query: (data) => {
        return {
          method: 'PATCH',
          url: 'intercom/update-onboarding-attributes',
          body: data
        }
      }
    }),
    getCustomAttributes: builder.query({
      query: () => {
        return {
          method: 'GET',
          url: 'intercom/get-attributes'
        }
      }
    })
  })
})

// Export hooks for usage in functional components, which are
// auto-generated based on the defined endpoints
export const { useUpdateIntercomMutation, useUpdateOnboardingAttributesMutation, useGetCustomAttributesQuery } = intercom
