import { CreateEnquiryDto, Enquiry } from "@/types/tour";
import { api } from "../api";

/**
 * Enquiries endpoints.
 */
export const enquiriesApi = api.injectEndpoints({
  endpoints: (build) => ({
    createEnquiry: build.mutation<Enquiry, CreateEnquiryDto>({
      query: (data) => ({
        url: "/enquiries",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Enquiries", "Analytics"],
    }),

    getMyEnquiries: build.query<Enquiry[], void>({
      query: () => "/enquiries",
      providesTags: ["Enquiries"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateEnquiryMutation,
  useGetMyEnquiriesQuery,
} = enquiriesApi;
