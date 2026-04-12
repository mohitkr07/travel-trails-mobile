import { ReviewData, ReviewStats, SubmitReviewDto } from "@/types/tour";
import API from "./axios";

/**
 * Reviews API service.
 */

/** Get reviews for a tour */
export async function getReviews(
  tourId: string,
  params?: { sort?: string; limit?: number; offset?: number }
): Promise<{
  reviews: ReviewData[];
  total: number;
  limit: number;
  offset: number;
}> {
  const res = await API.get(`/reviews/tour/${tourId}`, { params });
  return res.data;
}

/** Get review statistics for a tour */
export async function getReviewStats(tourId: string): Promise<ReviewStats> {
  const res = await API.get(`/reviews/tour/${tourId}/stats`);
  return res.data;
}

/** Submit a new review */
export async function submitReview(data: SubmitReviewDto): Promise<ReviewData> {
  const res = await API.post("/reviews", data);
  return res.data;
}

/** Get authenticated user's reviews */
export async function getMyReviews(): Promise<ReviewData[]> {
  const res = await API.get("/reviews/my-reviews");
  return res.data;
}

/** Mark a review as helpful */
export async function markReviewHelpful(reviewId: string): Promise<void> {
  await API.post(`/reviews/${reviewId}/helpful`);
}

/** Report a review */
export async function reportReview(reviewId: string): Promise<void> {
  await API.post(`/reviews/${reviewId}/report`);
}
