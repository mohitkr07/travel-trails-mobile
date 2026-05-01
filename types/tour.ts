/**
 * Tour-related type definitions.
 * Mirrors the web frontend's tour.service.ts types.
 */

// ─── Tour ────────────────────────────────────────────────────

export interface Tour {
  id: string;
  operatorId: string;
  categoryId?: string;
  title: string;
  slug: string;
  description?: string;
  fullDescription?: string;
  tourType?: string;
  difficultyLevel?: "EASY" | "MODERATE" | "CHALLENGING" | "EXPERT";
  durationDays?: number;
  maxParticipants?: number;
  priceFrom?: number;
  currency: string;
  locationCountry?: string;
  locationRegion?: string;
  startLocation?: string;
  endLocation?: string;
  heroImageUrl?: string;
  heroImageKey?: string;
  videoUrl?: string;
  menuFileUrl?: string;
  menuFileKey?: string;
  menuFileType?: string;
  whatsappNumber?: string;
  bookingUrl?: string;
  status: "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "ARCHIVED";
  socialSharingEnabled: boolean;
  featured: boolean;
  published: boolean;
  impressionCount?: number;
  viewCount?: number;
  clickCount?: number;
  bookingCount?: number;
  shareCount?: number;
  wishlistCount?: number;
  qualityScore?: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  itineraryDays?: TourItineraryDay[];
  images?: TourImage[];
  experiences?: TourExperience[];
  inclusions?: string[];
  exclusions?: string[];
  medicalRequirements?: Record<string, any>;
  luggageLimit?: Record<string, any>;
  seasonStart?: string;
  seasonEnd?: string;
  operator?: TourOperator;
}

export interface TourOperator {
  id: string;
  businessName: string;
  logo?: string;
  publicSlug?: string;
  isVerified?: boolean;
  yearsOfExperience?: number;
  specialties?: string[];
  bio?: string;
  instagramHandle?: string;
  createdAt?: string;
  tourCount?: number;
}

export interface TourImage {
  id?: string;
  imageUrl: string;
  imageKey?: string;
  caption?: string;
  displayOrder: number;
}

export interface TourItineraryDay {
  id?: string;
  dayNumber: number;
  title?: string;
  description?: string;
  distanceKm?: number;
  elevationGainM?: number;
  accommodation?: string;
  mealsIncluded?: string[];
  inclusions?: string[];
  exclusions?: string[];
  dayImages?: { imageUrl: string; caption?: string }[];
}

export interface TourExperience {
  icon?: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export interface TourBatch {
  id: string;
  tourId: string;
  departureDate: string;
  returnDate: string;
  startTime?: string;
  endTime?: string;
  departureTime?: string;
  assemblyPoint?: string;
  bookingCutoffHours?: number;
  availableSpots: number;
  totalSpots: number;
  bookedSpots: number;
  totalCapacity?: number;
  bookedCount?: number;
  priceOverride?: number;
  status: "AVAILABLE" | "SOLD_OUT" | "CANCELLED" | "EXPIRED";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Booking Mode ────────────────────────────────────────────

export type BookingMode = "BATCH" | "SLOT" | "OPEN" | "PERMIT" | "ON_DEMAND";

// ─── Payment ─────────────────────────────────────────────────

export interface CreateBookingV2Dto {
  listingId: string;
  slotId?: string;
  participants: number;
  travelDate?: string;
}

export interface CreateBookingResponse {
  id: string;
  totalAmount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  paymentExpiresAt: string;
  status: string;
}

export interface ConfirmPaymentDto {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

// ─── Discovery ───────────────────────────────────────────────

export type DiscoverMode = "recommended" | "popular" | "trending" | "new";

export interface DiscoverParams {
  mode?: DiscoverMode;
  tourType?: string;
  difficulty?: string;
  location?: string;
  priceMin?: number;
  priceMax?: number;
  duration?: number;
  categorySlug?: string;
  region?: string;
  durationMin?: number;
  durationMax?: number;
  minRating?: number;
  q?: string;
  limit?: number;
  offset?: number;
}

export interface DiscoverResult {
  tour: Tour;
  score: number;
  reason: {
    topFactors: string[];
    improvementHints: string[];
  };
}

// ─── Reviews ─────────────────────────────────────────────────

export interface ReviewData {
  id: string;
  userId: string;
  tourId: string;
  rating: number;
  title?: string;
  comment?: string;
  photos?: string[];
  tripDate?: string;
  travelType?: string;
  moderationStatus: string;
  operatorReply?: string;
  operatorReplyAt?: string;
  helpfulCount: number;
  reportCount: number;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    displayName?: string;
    avatarUrl?: string;
  };
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface SubmitReviewDto {
  tourId: string;
  rating: number;
  title?: string;
  comment?: string;
  photos?: string[];
  tripDate?: string;
  travelType?: string;
}

// ─── Enquiries ───────────────────────────────────────────────

export interface CreateEnquiryDto {
  tourId: string;
  message?: string;
  travelDate?: string;
  participants?: number;
  phone?: string;
}

export interface Enquiry {
  id: string;
  userId: string;
  tourId: string;
  operatorId: string;
  message?: string;
  travelDate?: string;
  participants: number;
  phone?: string;
  status: "PENDING" | "CONTACTED" | "CONVERTED" | "CLOSED";
  operatorNotes?: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
  tour?: {
    id: string;
    title: string;
    slug: string;
    heroImageUrl?: string;
    priceFrom?: number;
  };
  user?: {
    id: string;
    displayName?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
}

// ─── Bookings ────────────────────────────────────────────────

export interface CreateBookingDto {
  tourId: string;
  travelDate?: string;
  participants?: number;
}

export interface Booking {
  id: string;
  userId: string;
  operatorId?: string;
  totalAmount: number;
  currency: string;
  status: "CREATED" | "INITIATED" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "REFUNDED" | "EXPIRED";
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  items: BookingItem[];
  user?: {
    id: string;
    displayName?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
}

export interface BookingItem {
  id: string;
  tourId: string;
  travelDate?: string;
  participants: number;
  price: number;
  tour?: {
    id: string;
    title: string;
    slug: string;
    heroImageUrl?: string;
    priceFrom?: number;
    durationDays?: number;
    whatsappNumber?: string;
  };
}

export interface BookingCounts {
  total: number;
  confirmed: number;
  completed: number;
}

// ─── Analytics ───────────────────────────────────────────────

export interface CustomerDashboardCounts {
  bookingCount: number;
  reviewCount: number;
  enquiryCount: number;
}

// ─── Destinations ────────────────────────────────────────────

export interface Destination {
  country: string;
  regions: string[];
  tourCount: number;
}

// ─── Category ────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parentId?: string;
  displayOrder: number;
  children?: Category[];
}
