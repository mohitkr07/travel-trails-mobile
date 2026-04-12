import {
  Category,
  Destination,
  DiscoverParams,
  DiscoverResult,
  Tour,
  TourBatch,
} from "@/types/tour";
import { api } from "../api";

/**
 * Tour discovery, detail, destinations, and analytics tracking endpoints.
 */
export const toursApi = api.injectEndpoints({
  endpoints: (build) => ({
    // ── Discovery ──────────────────────────────
    discoverTours: build.query<DiscoverResult[], DiscoverParams | void>({
      query: (params) => ({
        url: "/tours/discover",
        params: params || undefined,
      }),
      providesTags: ["Tours"],
    }),

    // ── Tour Detail ────────────────────────────
    getTourBySlug: build.query<Tour, string>({
      query: (slug) => `/tours/slug/${slug}`,
      providesTags: (_result, _err, slug) => [{ type: "TourDetail", id: slug }],
    }),

    getTourById: build.query<Tour, string>({
      query: (id) => `/tours/${id}`,
      providesTags: (_result, _err, id) => [{ type: "TourDetail", id }],
    }),

    getPublishedTours: build.query<Tour[], void>({
      query: () => "/tours/published",
      providesTags: ["Tours"],
    }),

    // ── Batches ────────────────────────────────
    getTourBatches: build.query<TourBatch[], string>({
      query: (tourId) => `/tours/${tourId}/batches`,
    }),

    // ── Destinations ───────────────────────────
    getDestinations: build.query<Destination[], void>({
      query: () => "/tours/destinations/all",
      providesTags: ["Destinations"],
    }),

    getToursByDestination: build.query<
      {
        tours: Tour[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
        stats: { minPrice: number; maxPrice: number; avgDuration: number };
      },
      { location: string; page?: number; limit?: number }
    >({
      query: ({ location, page = 1, limit = 12 }) => ({
        url: `/tours/destinations/${encodeURIComponent(location)}`,
        params: { page, limit },
      }),
    }),

    // ── Categories ─────────────────────────────
    getCategories: build.query<Category[], void>({
      query: () => "/categories",
      providesTags: ["Categories"],
    }),

    // ── Tour Inquiry (public, no auth) ─────────
    createTourInquiry: build.mutation<
      { success: boolean; message: string; inquiryId?: string },
      {
        slug: string;
        data: {
          visitorName: string;
          visitorEmail?: string;
          visitorPhone?: string;
          message: string;
          preferredDates?: string;
          numberOfTravelers?: number;
        };
      }
    >({
      query: ({ slug, data }) => ({
        url: `/tours/slug/${slug}/inquiry`,
        method: "POST",
        body: data,
      }),
    }),

    // ── Analytics Tracking (fire-and-forget) ───
    trackImpression: build.mutation<void, string>({
      query: (tourId) => ({ url: `/tours/${tourId}/track/impression`, method: "POST" }),
    }),
    trackView: build.mutation<void, string>({
      query: (tourId) => ({ url: `/tours/${tourId}/track/view`, method: "POST" }),
    }),
    trackClick: build.mutation<void, string>({
      query: (tourId) => ({ url: `/tours/${tourId}/track/click`, method: "POST" }),
    }),
    trackShare: build.mutation<void, string>({
      query: (tourId) => ({ url: `/tours/${tourId}/track/share`, method: "POST" }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useDiscoverToursQuery,
  useGetTourBySlugQuery,
  useGetTourByIdQuery,
  useGetPublishedToursQuery,
  useGetTourBatchesQuery,
  useGetDestinationsQuery,
  useGetToursByDestinationQuery,
  useGetCategoriesQuery,
  useCreateTourInquiryMutation,
  useTrackImpressionMutation,
  useTrackViewMutation,
  useTrackClickMutation,
  useTrackShareMutation,
} = toursApi;
