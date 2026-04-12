import { CreateEnquiryDto, Enquiry } from "@/types/tour";
import API from "./axios";

/**
 * Enquiries API service.
 */

/** Create a new enquiry */
export async function createEnquiry(data: CreateEnquiryDto): Promise<Enquiry> {
  const res = await API.post("/enquiries", data);
  return res.data;
}

/** Get all enquiries for the authenticated user */
export async function getMyEnquiries(): Promise<Enquiry[]> {
  const res = await API.get("/enquiries");
  return res.data;
}
