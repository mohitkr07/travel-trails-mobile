import { CustomerDashboardCounts } from "@/types/tour";
import API from "./axios";

/**
 * Analytics API service — customer-facing.
 */

/** Get customer dashboard summary counts */
export async function getCustomerDashboardCounts(): Promise<CustomerDashboardCounts> {
  const res = await API.get("/analytics/customer");
  return res.data;
}
