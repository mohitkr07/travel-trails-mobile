import { BASE_URL } from "@/constants/constants";
import { RootState } from "@/redux/store";
import { getAccessToken, getRefreshToken, saveTokens } from "@/utils/tokenStorage";
import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  createApi,
  fetchBaseQuery,
  retry,
} from "@reduxjs/toolkit/query/react";

/**
 * Base query with auth header injection.
 * Reads the access token from SecureStore and attaches it to every request.
 */
const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: async (headers) => {
    const token = await getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

/**
 * Wraps the base query with automatic token refresh on 401.
 *
 * Flow:
 * 1. Make the original request
 * 2. If 401 → call /auth/refresh-access-token with the refresh token
 * 3. Save new tokens → retry the original request
 * 4. If refresh fails → reject (triggers logout upstream)
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const refreshToken = await getRefreshToken();

    if (refreshToken) {
      const refreshResult = await baseQuery(
        {
          url: "/auth/refresh-access-token",
          method: "POST",
          body: { refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const { accessToken } = refreshResult.data as {
          accessToken: string;
        };
        await saveTokens(accessToken, refreshToken);
        // Retry the original request with the new token
        result = await baseQuery(args, api, extraOptions);
      }
    }
  }

  return result;
};

/**
 * Root RTK Query API slice.
 *
 * All feature endpoints are injected via `api.injectEndpoints()` in their
 * respective files under `networking/endpoints/`.
 *
 * Tags are used for cache invalidation across features.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Tours",
    "TourDetail",
    "Wishlist",
    "WishlistIds",
    "Reviews",
    "MyReviews",
    "ReviewStats",
    "Bookings",
    "BookingDetail",
    "Enquiries",
    "Profile",
    "Analytics",
    "Categories",
    "Destinations",
  ],
  endpoints: () => ({}),
});
