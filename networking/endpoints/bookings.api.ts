import { Booking, BookingCounts, CreateBookingDto } from "@/types/tour";
import { api } from "../api";

/**
 * Bookings endpoints.
 */
export const bookingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    createBooking: build.mutation<Booking, CreateBookingDto>({
      query: (data) => ({
        url: "/bookings",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Bookings", "Analytics"],
    }),

    getMyBookings: build.query<Booking[], void>({
      query: () => "/bookings",
      providesTags: ["Bookings"],
    }),

    getBookingById: build.query<Booking, string>({
      query: (id) => `/bookings/${id}`,
      providesTags: (_result, _err, id) => [{ type: "BookingDetail", id }],
    }),

    getBookingCounts: build.query<BookingCounts, void>({
      query: () => "/bookings/counts",
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateBookingMutation,
  useGetMyBookingsQuery,
  useGetBookingByIdQuery,
  useGetBookingCountsQuery,
} = bookingsApi;
