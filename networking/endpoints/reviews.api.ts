import { ReviewData, ReviewStats, SubmitReviewDto } from "@/types/tour";
import { api } from "../api";

/**
 * Reviews endpoints: fetch, submit, helpful, report.
 */
export const reviewsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getReviews: build.query<
      { reviews: ReviewData[]; total: number; limit: number; offset: number },
      { tourId: string; sort?: string; limit?: number; offset?: number }
    >({
      query: ({ tourId, ...params }) => ({
        url: `/reviews/tour/${tourId}`,
        params,
      }),
      providesTags: (_result, _err, { tourId }) => [
        { type: "Reviews", id: tourId },
      ],
    }),

    getReviewStats: build.query<ReviewStats, string>({
      query: (tourId) => `/reviews/tour/${tourId}/stats`,
      providesTags: (_result, _err, tourId) => [
        { type: "ReviewStats", id: tourId },
      ],
    }),

    submitReview: build.mutation<ReviewData, SubmitReviewDto>({
      query: (data) => ({
        url: "/reviews",
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _err, { tourId }) => [
        { type: "Reviews", id: tourId },
        { type: "ReviewStats", id: tourId },
        "MyReviews",
        "Analytics",
      ],
    }),

    getMyReviews: build.query<ReviewData[], void>({
      query: () => "/reviews/my-reviews",
      providesTags: ["MyReviews"],
    }),

    markReviewHelpful: build.mutation<void, string>({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}/helpful`,
        method: "POST",
      }),
    }),

    reportReview: build.mutation<void, string>({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}/report`,
        method: "POST",
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetReviewsQuery,
  useGetReviewStatsQuery,
  useSubmitReviewMutation,
  useGetMyReviewsQuery,
  useMarkReviewHelpfulMutation,
  useReportReviewMutation,
} = reviewsApi;
