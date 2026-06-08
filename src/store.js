import { configureStore, isRejectedWithValue } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import toast from 'react-hot-toast'
import { authApi, removeAuthToken } from './services/auth-service.js'
import { userApi, userSlice } from './services/user-service.js'
import { accountApi, accountsSlice } from './services/account-service.js'
import { campaignsApi } from './services/campaign-service.js'
import { listsApi } from './services/lists-service.js'
import { tfaApi } from './services/tfa-service.js'
import { dnsApi, dnsSlice } from './services/dns-service.js'
import { billingApi, billingPlanSlice } from './services/billing-service.js'
import { leadsApi } from './services/leads-service.js'
import { inboxHubApi, inboxHubSlice } from './services/unibox-service.js'
import { intercom } from './services/intercom-service.js'
import search from './store/reducers/search.js'
import { tagApi } from './services/tag-service.js'
import { integrationApi } from './services/integration-service.js'
import { hubspotApi } from './services/hubspot-service.js'
import { workSpaceApi, workspaceSlice, workspacesSlice } from './services/workSpace-service.js'
import { toolApi } from './services/tool-service.js'
import { pipelineApi } from './services/dealpipeline-crm-service.js'
import { partnerDetailsApi, partnerDetailSlice } from './services/theme-service.js'
import { customPlanApi } from './services/customPlan-service.js'
import { partneruserApi } from './services/partnerUser-service.js'
import { emailValidationApi } from './services/email-validation-service.js'
import { multichannelApi, multichannelSlice } from './services/multichannel-service.js'
import { whiteLabelTeamMemberManagementApi } from './services/white-label-team-management-service.js'
import whiteLabelTeamMemberStatus from './store/reducers/whiteLabelTeamMemberStatus.js'
import sideNavLayout from './store/reducers/sideNavLayout.js'
import { dfyApi } from './services/dfy-service.js'
import { smtpApi } from './services/smtp-service.js'
import suggestionsSlice from 'src/store/reducers/suggestionsSlice.js'

export const rtkQueryErrorLogger = (api) => (next) => async (action) => {
  // RTK Query uses `createAsyncThunk` from redux-toolkit under the hood, so we're able to utilize these matchers!
  if (
    isRejectedWithValue(action) &&
    action.payload?.data?.error?.message === 'Invalid auth token'
  ) {
    removeAuthToken()
    toast.error('Session expired!')
  }

  return next(action)
}

export const store = configureStore({
  reducer: {
    // Add the generated reducer as a specific top-level slice
    [authApi.reducerPath]: authApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [userSlice.name]: userSlice.reducer,
    [tfaApi.reducerPath]: tfaApi.reducer,
    [intercom.reducerPath]: intercom.reducer,
    [accountApi.reducerPath]: accountApi.reducer,
    [accountsSlice.name]: accountsSlice.reducer,
    [dnsApi.reducerPath]: dnsApi.reducer,
    [dnsSlice.name]: dnsSlice.reducer,
    [campaignsApi.reducerPath]: campaignsApi.reducer,
    [listsApi.reducerPath]: listsApi.reducer,
    [billingApi.reducerPath]: billingApi.reducer,
    [leadsApi.reducerPath]: leadsApi.reducer,
    [emailValidationApi.reducerPath]: emailValidationApi.reducer,
    [inboxHubSlice.name]: inboxHubSlice.reducer,
    [inboxHubApi.reducerPath]: inboxHubApi.reducer,
    [tagApi.reducerPath]: tagApi.reducer,
    [integrationApi.reducerPath]: integrationApi.reducer,
    [hubspotApi.reducerPath]: hubspotApi.reducer,
    [workSpaceApi.reducerPath]: workSpaceApi.reducer,
    [workspaceSlice.name]: workspaceSlice.reducer,
    [workspacesSlice.name]: workspacesSlice.reducer,
    [toolApi.reducerPath]: toolApi.reducer,
    [partnerDetailsApi.reducerPath]: partnerDetailsApi.reducer,
    [partnerDetailSlice.name]: partnerDetailSlice.reducer,
    [customPlanApi.reducerPath]: customPlanApi.reducer,
    [pipelineApi.reducerPath]: pipelineApi.reducer,
    [partneruserApi.reducerPath]: partneruserApi.reducer,
    [multichannelApi.reducerPath]: multichannelApi.reducer,
    [whiteLabelTeamMemberManagementApi.reducerPath]: whiteLabelTeamMemberManagementApi.reducer,
    [multichannelSlice.name]: multichannelSlice.reducer,
    [dfyApi.reducerPath]: dfyApi.reducer,
    [smtpApi.reducerPath]: smtpApi.reducer,
    [billingPlanSlice.name]: billingPlanSlice.reducer,
    search,
    whiteLabelTeamMemberStatus,
    suggestions: suggestionsSlice,
    sideNavLayout
  },
  // Adding the api middleware enables caching, invalidation, polling,
  // and other useful features of `rtk-query`.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(userApi.middleware)
      .concat(tfaApi.middleware)
      .concat(intercom.middleware)
      .concat(accountApi.middleware)
      .concat(dnsApi.middleware)
      .concat(campaignsApi.middleware)
      .concat(listsApi.middleware)
      .concat(billingApi.middleware)
      .concat(multichannelApi.middleware)
      .concat(leadsApi.middleware)
      .concat(emailValidationApi.middleware)
      .concat(inboxHubApi.middleware)
      .concat(tagApi.middleware)
      .concat(integrationApi.middleware)
      .concat(hubspotApi.middleware)
      .concat(workSpaceApi.middleware)
      .concat(toolApi.middleware)
      .concat(pipelineApi.middleware)
      .concat(partnerDetailsApi.middleware)
      .concat(customPlanApi.middleware)
      .concat(partneruserApi.middleware)
      .concat(whiteLabelTeamMemberManagementApi.middleware)
      .concat(dfyApi.middleware)
      .concat(smtpApi.middleware)
      .concat(rtkQueryErrorLogger)
})

// optional, but required for refetchOnFocus/refetchOnReconnect behaviors
// see `setupListeners` docs - takes an optional callback as the 2nd arg for customization
setupListeners(store.dispatch)
