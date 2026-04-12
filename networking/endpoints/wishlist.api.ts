import { Tour } from "@/types/tour";
import { api } from "../api";

/**
 * Wishlist CRUD endpoints with cache invalidation.
 */
export const wishlistApi = api.injectEndpoints({
  endpoints: (build) => ({
    getWishlist: build.query<
      { items: Array<{ id: string; tourId: string; addedAt: string; tour: Tour }>; total: number },
      void
    >({
      query: () => "/wishlist",
      providesTags: ["Wishlist"],
    }),

    getWishlistIds: build.query<string[], void>({
      query: () => "/wishlist/ids",
      transformResponse: (res: { ids: string[] }) => res.ids,
      providesTags: ["WishlistIds"],
    }),

    addToWishlist: build.mutation<
      { id: string; tourId: string; added: boolean },
      string
    >({
      query: (tourId) => ({
        url: `/wishlist/${tourId}`,
        method: "POST",
      }),
      invalidatesTags: ["Wishlist", "WishlistIds"],
    }),

    removeFromWishlist: build.mutation<
      { tourId: string; removed: boolean },
      string
    >({
      query: (tourId) => ({
        url: `/wishlist/${tourId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist", "WishlistIds"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetWishlistQuery,
  useGetWishlistIdsQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} = wishlistApi;
