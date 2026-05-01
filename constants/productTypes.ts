/**
 * Product type config — drives adaptive layout, icon, color, and
 * contextual quick-facts shown on the detail screen.
 *
 * tourType: free-text (Trek, Bike Tour, Activity, etc.)
 * productType: ITINERARY_TRIP | ACTIVITY | WORKSHOP | EVENT
 * bookingMode: BATCH | SLOT | OPEN | PERMIT | ON_DEMAND
 */

import React from "react";
import Feather from "@expo/vector-icons/Feather";

export type ProductKind = "trip" | "activity" | "workshop" | "event";

type FeatherName = React.ComponentProps<typeof Feather>["name"];

export interface ProductTypeConfig {
  kind: ProductKind;
  /** Shown in the hero type pill */
  label: string;
  /** Feather icon for the pill & quick-facts */
  icon: FeatherName;
  /** Brand accent color for this product type */
  color: string;
  /** Light background for chips / badges */
  bg: string;
  /** Which tabs are relevant */
  tabs: Array<"overview" | "itinerary" | "schedule" | "reviews" | "gallery">;
  /** CTA label override (falls back to bookingMode logic) */
  ctaLabel?: string;
}

/** Maps productType field value → config */
export const PRODUCT_TYPE_CONFIG: Record<string, ProductTypeConfig> = {
  ITINERARY_TRIP: {
    kind: "trip",
    label: "Multi-Day Trip",
    icon: "map",
    color: "#0EA5E9",
    bg: "#F0F9FF",
    tabs: ["overview", "itinerary", "reviews", "gallery"],
  },
  ACTIVITY: {
    kind: "activity",
    label: "Activity",
    icon: "zap",
    color: "#F97316",
    bg: "#FFF7ED",
    tabs: ["overview", "schedule", "reviews", "gallery"],
    ctaLabel: "Book Activity",
  },
  WORKSHOP: {
    kind: "workshop",
    label: "Workshop",
    icon: "book-open",
    color: "#8B5CF6",
    bg: "#F5F3FF",
    tabs: ["overview", "schedule", "reviews", "gallery"],
    ctaLabel: "Register",
  },
  EVENT: {
    kind: "event",
    label: "Event",
    icon: "calendar",
    color: "#EC4899",
    bg: "#FDF2F8",
    tabs: ["overview", "schedule", "reviews", "gallery"],
    ctaLabel: "Get Tickets",
  },
};

/** Fallback by tourType string when productType is missing */
const TOUR_TYPE_FALLBACK: Record<string, string> = {
  trek: "ITINERARY_TRIP",
  "bike tour": "ITINERARY_TRIP",
  backpacking: "ITINERARY_TRIP",
  "multi-activity": "ITINERARY_TRIP",
  cultural: "ITINERARY_TRIP",
  wildlife: "ITINERARY_TRIP",
  adventure: "ACTIVITY",
  activity: "ACTIVITY",
  workshop: "WORKSHOP",
  event: "EVENT",
};

export function resolveProductConfig(
  productType?: string,
  tourType?: string,
): ProductTypeConfig {
  if (productType && PRODUCT_TYPE_CONFIG[productType]) {
    return PRODUCT_TYPE_CONFIG[productType];
  }
  const fallbackKey = tourType
    ? TOUR_TYPE_FALLBACK[tourType.toLowerCase()] ?? "ITINERARY_TRIP"
    : "ITINERARY_TRIP";
  return PRODUCT_TYPE_CONFIG[fallbackKey] ?? PRODUCT_TYPE_CONFIG.ITINERARY_TRIP;
}

/** Per-type quick-facts configuration */
export interface QuickFact {
  icon: FeatherName;
  label: string;
  value: string;
  color: string;
}

export function buildQuickFacts(
  tour: {
    durationDays?: number;
    maxParticipants?: number;
    difficultyLevel?: string;
    locationRegion?: string;
    locationCountry?: string;
    startLocation?: string;
    endLocation?: string;
    tourType?: string;
    seasonStart?: string;
    seasonEnd?: string;
  },
  config: ProductTypeConfig,
): QuickFact[] {
  const facts: QuickFact[] = [];

  if (tour.durationDays) {
    facts.push({
      icon: config.kind === "trip" ? "map" : "clock",
      label: config.kind === "trip" ? "Duration" : "Duration",
      value:
        config.kind === "trip"
          ? `${tour.durationDays} Days`
          : `${tour.durationDays * 24}h`,
      color: config.color,
    });
  }

  if (tour.difficultyLevel) {
    const diffColor: Record<string, string> = {
      EASY: "#10B981",
      MODERATE: "#3B82F6",
      CHALLENGING: "#F59E0B",
      EXPERT: "#EF4444",
    };
    facts.push({
      icon: "trending-up",
      label: "Difficulty",
      value:
        tour.difficultyLevel.charAt(0) +
        tour.difficultyLevel.slice(1).toLowerCase(),
      color: diffColor[tour.difficultyLevel] ?? "#6B7280",
    });
  }

  if (tour.maxParticipants) {
    facts.push({
      icon: "users",
      label: config.kind === "trip" ? "Group Size" : "Capacity",
      value: `Max ${tour.maxParticipants}`,
      color: "#7C3AED",
    });
  }

  if (tour.startLocation || tour.locationRegion || tour.locationCountry) {
    facts.push({
      icon: "map-pin",
      label: "Location",
      value: tour.startLocation ?? tour.locationRegion ?? tour.locationCountry ?? "",
      color: "#059669",
    });
  }

  if (tour.endLocation && tour.endLocation !== tour.startLocation) {
    facts.push({
      icon: "flag",
      label: "Ends At",
      value: tour.endLocation,
      color: "#DC2626",
    });
  }

  if (tour.tourType) {
    facts.push({
      icon: config.icon,
      label: "Activity Type",
      value: tour.tourType,
      color: config.color,
    });
  }

  if (tour.seasonStart && tour.seasonEnd) {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const start = new Date(tour.seasonStart);
    const end = new Date(tour.seasonEnd);
    facts.push({
      icon: "sun",
      label: "Best Season",
      value: `${months[start.getMonth()]} – ${months[end.getMonth()]}`,
      color: "#F59E0B",
    });
  }

  return facts;
}

export function resolveCtaLabel(
  bookingMode?: string,
  productConfig?: ProductTypeConfig,
): string {
  // Booking mode takes priority for CTA wording
  switch (bookingMode?.toUpperCase()) {
    case "ON_DEMAND":
      return "Request Quote";
    case "PERMIT":
      return "Check Permits";
    case "BATCH":
      return "Check Batches";
    case "SLOT":
      return "Select Date & Time";
    case "OPEN":
      return "Select Date";
    default:
      return productConfig?.ctaLabel || "Book Now";
  }
}
