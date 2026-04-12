import { CustomerDashboardCounts } from "@/types/tour";
import { api } from "../api";

/**
 * Customer analytics endpoints.
 */
export const analyticsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCustomerDashboardCounts: build.query<CustomerDashboardCounts, void>({
      query: () => "/analytics/customer",
      providesTags: ["Analytics"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetCustomerDashboardCountsQuery } = analyticsApi;
