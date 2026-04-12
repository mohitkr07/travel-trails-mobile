import { api } from "../api";

/**
 * Profile endpoints.
 */
export const profileApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProfile: build.query<
      {
        id: string;
        email: string;
        phone?: string;
        name?: string;
        profilePic?: string;
        isOnboarded?: boolean;
      },
      void
    >({
      query: () => "/profile",
      providesTags: ["Profile"],
    }),

    onboardProfile: build.mutation<
      any,
      { name: string; dob: string; gender: string }
    >({
      query: (data) => ({
        url: "/profile/onboard",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Profile"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetProfileQuery,
  useOnboardProfileMutation,
} = profileApi;
