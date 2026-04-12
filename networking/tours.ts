import {
  DiscoverParams,
  DiscoverResult,
  Destination,
  Tour,
  TourBatch,
  Category,
} from "@/types/tour";
import API from "./axios";

/**
 * Tour API service — all public-facing tour endpoints.
 */

/** Discover tours with smart ranking */
export async function discoverTours(
  params?: DiscoverParams
): Promise<DiscoverResult[]> {
  const res = await API.get("/tours/discover", { params });
  return res.data;
}

/** Get a single tour by slug (public) */
export async function getTourBySlug(slug: string): Promise<Tour> {
  const res = await API.get(`/tours/slug/${slug}`);
  return res.data;
}

/** Get a single tour by id */
export async function getTourById(id: string): Promise<Tour> {
  const res = await API.get(`/tours/${id}`);
  return res.data;
}

/** Get all published tours */
export async function getPublishedTours(): Promise<Tour[]> {
  const res = await API.get("/tours/published");
  return res.data;
}

/** Get available batches for a tour */
export async function getTourBatches(tourId: string): Promise<TourBatch[]> {
  const res = await API.get(`/tours/${tourId}/batches`);
  return res.data;
}

/** Get all available destinations */
export async function getDestinations(): Promise<Destination[]> {
  const res = await API.get("/tours/destinations/all");
  return res.data;
}

/** Get tours by destination */
export async function getToursByDestination(
  location: string,
  page = 1,
  limit = 12
): Promise<{
  tours: Tour[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
  stats: { minPrice: number; maxPrice: number; avgDuration: number };
}> {
  const res = await API.get(
    `/tours/destinations/${encodeURIComponent(location)}`,
    { params: { page, limit } }
  );
  return res.data;
}

/** Get categories tree */
export async function getCategories(): Promise<Category[]> {
  const res = await API.get("/categories");
  return res.data;
}

// ─── Analytics / Tracking ────────────────────────────────────

export async function trackImpression(tourId: string): Promise<void> {
  try {
    await API.post(`/tours/${tourId}/track/impression`);
  } catch {
    // silent fail
  }
}

export async function trackView(tourId: string): Promise<void> {
  try {
    await API.post(`/tours/${tourId}/track/view`);
  } catch {
    // silent fail
  }
}

export async function trackClick(tourId: string): Promise<void> {
  try {
    await API.post(`/tours/${tourId}/track/click`);
  } catch {
    // silent fail
  }
}

export async function trackShare(tourId: string): Promise<void> {
  try {
    await API.post(`/tours/${tourId}/track/share`);
  } catch {
    // silent fail
  }
}

/** Create a tour inquiry (public, no auth required) */
export async function createTourInquiry(
  slug: string,
  data: {
    visitorName: string;
    visitorEmail?: string;
    visitorPhone?: string;
    message: string;
    preferredDates?: string;
    numberOfTravelers?: number;
  }
): Promise<{ success: boolean; message: string; inquiryId?: string }> {
  const res = await API.post(`/tours/slug/${slug}/inquiry`, data);
  return res.data;
}
