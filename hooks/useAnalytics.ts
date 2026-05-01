import { useCallback, useRef } from "react";

/**
 * Product analytics hook for tracking user interactions.
 *
 * Currently logs to console in dev. Replace the `track` implementation
 * with your analytics provider (Mixpanel, Amplitude, PostHog, etc.)
 * for production.
 */

type AnalyticsProperties = Record<string, string | number | boolean | undefined>;

// Replace this with your actual analytics SDK call
function trackEvent(event: string, properties?: AnalyticsProperties) {
  if (__DEV__) {
    console.log(`[Analytics] ${event}`, properties || "");
  }
  // TODO: Integrate with production analytics provider
  // e.g. mixpanel.track(event, properties);
}

export function useAnalytics() {
  const screenEntryTime = useRef<number>(Date.now());

  const track = useCallback((event: string, properties?: AnalyticsProperties) => {
    trackEvent(event, properties);
  }, []);

  const trackScreen = useCallback((screenName: string, properties?: AnalyticsProperties) => {
    screenEntryTime.current = Date.now();
    trackEvent("screen_view", { screen: screenName, ...properties });
  }, []);

  const trackScreenExit = useCallback((screenName: string) => {
    const duration = Date.now() - screenEntryTime.current;
    trackEvent("screen_exit", { screen: screenName, duration_ms: duration });
  }, []);

  const trackBookingStart = useCallback((tourId: string, mode: string) => {
    trackEvent("booking_started", { tour_id: tourId, booking_mode: mode });
  }, []);

  const trackBookingComplete = useCallback((bookingId: string, amount: number) => {
    trackEvent("booking_completed", { booking_id: bookingId, amount });
  }, []);

  const trackSearch = useCallback((query: string, resultCount: number) => {
    trackEvent("search", { query, result_count: resultCount });
  }, []);

  const trackWishlist = useCallback((tourId: string, action: "add" | "remove") => {
    trackEvent("wishlist_toggle", { tour_id: tourId, action });
  }, []);

  const trackShare = useCallback((contentType: string, contentId: string) => {
    trackEvent("share", { content_type: contentType, content_id: contentId });
  }, []);

  return {
    track,
    trackScreen,
    trackScreenExit,
    trackBookingStart,
    trackBookingComplete,
    trackSearch,
    trackWishlist,
    trackShare,
  };
}
