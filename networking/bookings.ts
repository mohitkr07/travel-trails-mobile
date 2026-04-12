import { Booking, BookingCounts, CreateBookingDto } from "@/types/tour";
import API from "./axios";

/**
 * Bookings API service.
 */

/** Create a new booking */
export async function createBooking(data: CreateBookingDto): Promise<Booking> {
  const res = await API.post("/bookings", data);
  return res.data;
}

/** Get all bookings for the authenticated user */
export async function getMyBookings(): Promise<Booking[]> {
  const res = await API.get("/bookings");
  return res.data;
}

/** Get a single booking by ID */
export async function getBookingById(id: string): Promise<Booking> {
  const res = await API.get(`/bookings/${id}`);
  return res.data;
}

/** Get booking counts */
export async function getBookingCounts(): Promise<BookingCounts> {
  const res = await API.get("/bookings/counts");
  return res.data;
}
