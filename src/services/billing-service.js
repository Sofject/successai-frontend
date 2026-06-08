import { createSlice } from '@reduxjs/toolkit'
import { createApi } from '@reduxjs/toolkit/query/react'
import { planNames } from 'src/config'
import { baseQuery } from 'src/utils/base-query.js'
import { daysLeftInFreeTrial, isFreeTrialExpired } from 'src/utils/util'

export const billingPlanSlice = createSlice({
  name: 'plan',
  initialState: null,
  reducers: {
    setPlan (state, action) {
      return action.payload
    }
  }
})

export const { setPlan } = billingPlanSlice.actions

export const billingApi = createApi({
  reducerPath: 'billingApi',
  baseQuery,
  endpoints: (builder) => ({
    getCurrentPlan: builder.query({
      query: () => {
        return {
          url: 'billing/current-plan'
        }
      },
      transformResponse: (response) => {
        const appSumoUser =
          response.user.assignedPlan &&
          response.user.assignedPlan.length > 0 &&
          !response.user.isAppSumoRefund

        const freeTrialExpired = appSumoUser
          ? false
          : isFreeTrialExpired(response?.plan?.freeTrialExpiresAt)
        const daysForFreeTrial = appSumoUser
          ? 0
          : freeTrialExpired
            ? daysLeftInFreeTrial(response?.plan?.freeTrialExpiresAt)
            : 0

        const warmupId = response.plan?.subscription?.sendingWarmup?.planId
        const planId = response.plan?.subscription?.leads?.planId

        window.Intercom('update', {
          subscription_plan:
            planNames[
              response.plan?.subscription?.sendingWarmup?.planId ||
            response.plan?.subscription?.leads?.planId
            ],
          trial_is_on: (warmupId || planId) ? false : freeTrialExpired,
          trial_days_left: (warmupId || planId) ? 0 : daysForFreeTrial,
          paid:
            response.plan?.subscription?.sendingWarmup?.active ||
            response.plan?.subscription?.leads?.active
        })
        return response.plan
      },

      providesTags: ['CURRENT_PLAN']
    }),
    createCheckoutSession: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/checkout-session',
          method: 'POST',
          body: data
        }
      }
    }),
    createCustomerPortalSession: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/create-portal-session',
          method: 'POST',
          body: data
        }
      }
    }),
    updatePlan: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/update-plan',
          method: 'PUT',
          body: data
        }
      },
      invalidatesTags: ['INVOICE']
    }),
    createDomainSubscription: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/createDomainSubscription',
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['INVOICE']
    }),
    getPaymentMethod: builder.query({
      query: () => {
        return {
          url: 'billing/payment-method',
          method: 'GET'
        }
      }
    }),
    billingUsage: builder.query({
      query: () => {
        return {
          url: 'billing/lead-credits',
          method: 'GET'
        }
      },
      providesTags: ['CURRENT_USAGE']
    }),
    updatePayment: builder.mutation({
      query: () => {
        return {
          url: 'billing/create-portal-session',
          method: 'POST'
        }
      },
      transformResponse: (response) => response.url
    }),
    invoices: builder.query({
      query: () => {
        return {
          url: 'billing/get-invoices',
          method: 'GET'
        }
      },
      providesTags: ['INVOICE']
    }),
    buyAddOns: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/buyAddOns',
          method: 'PUT',
          body: data
        }
      },
      invalidatesTags: ['INVOICE']
    }),
    bulkWorkspaces: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/bulkWorkspaces',
          method: 'PUT',
          body: data
        }
      }
    }),
    getPlanDetails: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/get-plan-info',
          method: 'POST',
          body: data
        }
      }
    }),
    updateFreePlan: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/free-for-ever',
          method: 'PUT',
          body: data
        }
      }
    }),
    updateFreeTrialPlan: builder.mutation({
      query: (data) => {
        return {
          url: 'billing/seven-day-free-trial',
          method: 'POST',
          body: data
        }
      }
    })
  })
})

export const {
  useGetCurrentPlanQuery,
  useLazyGetCurrentPlanQuery,
  useCreateCheckoutSessionMutation,
  useCreateCustomerPortalSessionMutation,
  useUpdatePlanMutation,
  useGetPaymentMethodQuery,
  useUpdatePaymentMutation,
  useBillingUsageQuery,
  useInvoicesQuery,
  useCreateDomainSubscriptionMutation,
  useBuyAddOnsMutation,
  useGetPlanDetailsMutation,
  useUpdateFreePlanMutation,
  useUpdateFreeTrialPlanMutation,
  useBulkWorkspacesMutation
} = billingApi
