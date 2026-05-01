import {
  Booking,
  BookingCounts,
  ConfirmPaymentDto,
  CreateBookingV2Dto,
  CreateBookingResponse,
} from "@/types/tour";
import { api } from "../api";

/**
 * Bookings endpoints — includes v2 booking + payment flow.
 */
export const bookingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    // ── V2: Create booking with seat hold ──────────
    createBookingV2: build.mutation<CreateBookingResponse, CreateBookingV2Dto>({
      query: (data) => ({
        url: "/v2/bookings",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Bookings", "Analytics"],
    }),

    // ── Confirm payment after Razorpay ────────────
    confirmPayment: build.mutation<
      { success: boolean; bookingId: string },
      { bookingId: string; data: ConfirmPaymentDto }
    >({
      query: ({ bookingId, data }) => ({
        url: `/bookings/${bookingId}/confirm-payment`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Bookings", "BookingDetail", "Analytics"],
    }),

    // ── Cancel booking ────────────────────────────
    cancelBooking: build.mutation<{ success: boolean }, string>({
      query: (bookingId) => ({
        url: `/bookings/${bookingId}/cancel`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, id) => [
        "Bookings",
        { type: "BookingDetail", id },
        "Analytics",
      ],
    }),

    // ── Legacy endpoints (kept for backward compat) ──
    createBooking: build.mutation<Booking, { tourId: string; travelDate?: string; participants?: number }>({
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
  overrideExisting: true,
});

export const {
  useCreateBookingV2Mutation,
  useConfirmPaymentMutation,
  useCancelBookingMutation,
  useCreateBookingMutation,
  useGetMyBookingsQuery,
  useGetBookingByIdQuery,
  useGetBookingCountsQuery,
} = bookingsApi;
