import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "src/utils/base-query.js";
import _ from "lodash";

// Define a service using a base URL and expected endpoints
export const dealPipeLineApi = createApi({
  reducerPath: "campaignsApi",
  tagTypes: ["CAMPAIGNS"],
  baseQuery: baseQuery,
  endpoints: (builder) => ({
    updateLabel: builder.mutation({
      query: ({ campaignEmailId, labelId }) => {
        return {
          method: "PUT",
          url: `/kanbanDashboard/updatelabel/${campaignEmailId}/${labelId}`,
        };
      },
    }),
  }),
});

export const {
  useUpdateLabelMutation,
} = dealPipeLineApi;
