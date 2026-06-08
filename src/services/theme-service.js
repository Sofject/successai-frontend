import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from 'src/utils/base-query.js'
import { createSlice } from '@reduxjs/toolkit'
import { allowedDomains } from '@config'

let domainName = ''
if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
  const currentDomain = window.location.hostname
  domainName = allowedDomains.find(domain => domain === currentDomain)
}

const initialState = {
  theme: {
    companyName: 'Success.ai',
    supportEmail: 'support@success.ai',
    companyAddress: 'DEMO ADDRESS 47 W 13th St, New York, NY 10011, USA',
    companyWebsite: 'www.success.ai',
    scriptContent: '',
    colors: {
      light: '#EBEFFF',
      main: '#216fed',
      dark: '#004EEB',
      contrastText: '#FFFFFF',
      primaryText: '#28287B'
    }
  },
  customDomain: {
    name: domainName || 'data-success.ai'
  },
  seo: {
    title: 'Success.ai',
    description: 'Find and win your ideal customers with Success.ai.'
  },
  configs: {
    calendlyURL: 'https://calendly.com/d/cmh7-chj-pcz/success-ai-demo-session'
  },
  isInitialized: false
}

export const partnerDetailSlice = createSlice({
  name: 'partnerDetails',
  initialState,
  reducers: {
    initializeTheme: (state, action) => {
      state.theme = action.payload.theme
      state.customDomain = action.payload.customDomain
      state.seo = action.payload.seo
      state.configs = action.payload.configs
      state.isInitialized = true
    },
    setTheme: (state, action) => {
      state.theme = { ...state.theme, ...action.payload }
    },
    setCustomDomain (state, action) {
      state.customDomain = action.payload
    },
    setSEODetails (state, action) {
      state.seo = action.payload
    },
    setConfigs (state, action) {
      state.configs = action.payload
    },
    setSEODetailsAndInitialize(state, action) {
      state.seo = action.payload
      state.isInitialized = true
    }
  }
})

export const { initializeTheme, setTheme, setCustomDomain, setSEODetails, setSEODetailsAndInitialize, setConfigs } = partnerDetailSlice.actions

export const partnerDetailsApi = createApi({
  reducerPath: 'partnerDetailsApi',
  tagTypes: ['THEME'],
  baseQuery,
  endpoints: (builder) => ({
    getPartnerDetails: builder.query({
      query: () => {
        return {
          method: 'GET',
          url: 'branding-management/theme'
        }
      }
    }),
    createTheme: builder.mutation({
      query: (data) => ({
        method: 'POST',
        url: 'branding-management/theme',
        body: data,
        formData: true
      }),
      invalidatesTags: ['THEME']
    }),
    uploadLogo: builder.mutation({
      query: (data) => ({
        method: 'POST',
        url: 'branding-management/theme',
        body: data,
        formData: true
      }),
      invalidatesTags: ['THEME']
    }),
    updatedLogo: builder.mutation({
      query: (data) => ({
        method: 'PUT',
        url: 'branding-management/theme',
        body: data,
        formData: true
      }),
      invalidatesTags: ['THEME']
    }),
    getPartnerByDomain: builder.query({
      query: () => {
        return {
          method: 'GET',
          url: 'branding-management/custom-domain'
        }
      }
    }),
    createCustomDomain: builder.mutation({
      query: (data) => ({
        method: 'POST',
        url: 'branding-management/custom-domain',
        body: data
      }),
      invalidatesTags: ['THEME']
    }),
    getSEO: builder.query({
      query: () => {
        return {
          method: 'GET',
          url: 'branding-management/seo'
        }
      }
    }),
    createSEO: builder.mutation({
      query: (data) => ({
        method: 'POST',
        url: 'branding-management/seo',
        body: data
      }),
      invalidatesTags: ['THEME']
    }),
    checkDomain: builder.query({
      query: (params) => {
        return {
          method: 'GET',
          url: 'branding-management/custom-domain',
          params
        }
      }
    }),
    createConfigs: builder.mutation({
      query: (data) => ({
        method: 'POST',
        url: 'branding-management/configs',
        body: data
      }),
      invalidatesTags: ['THEME']
    })
  })
})

export const {
  useGetPartnerDetailsQuery,
  useLazyGetPartnerDetailsQuery,
  useCreateThemeMutation,
  useGetPartnerByDomainQuery,
  useCreateCustomDomainMutation,
  useGetSEOQuery,
  useCreateSEOMutation,
  useCheckDomainQuery,
  useLazyCheckDomainQuery,
  useCreateConfigsMutation,
  useUploadLogoMutation,
  useUpdatedLogoMutation
} = partnerDetailsApi
