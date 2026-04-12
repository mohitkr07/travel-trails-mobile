import { Tour } from "@/types/tour";
import API from "./axios";

/**
 * Wishlist API service.
 */

/** Get full wishlist with tour details */
export async function getWishlist(): Promise<{
  items: Array<{ id: string; tourId: string; addedAt: string; tour: Tour }>;
  total: number;
}> {
  const res = await API.get("/wishlist");
  return res.data;
}

/** Get only wishlisted tour IDs (lightweight) */
export async function getWishlistIds(): Promise<string[]> {
  const res = await API.get("/wishlist/ids");
  return res.data.ids;
}

/** Add a tour to wishlist */
export async function addToWishlist(
  tourId: string
): Promise<{ id: string; tourId: string; added: boolean }> {
  const res = await API.post(`/wishlist/${tourId}`);
  return res.data;
}

/** Remove a tour from wishlist */
export async function removeFromWishlist(
  tourId: string
): Promise<{ tourId: string; removed: boolean }> {
  const res = await API.delete(`/wishlist/${tourId}`);
  return res.data;
}
