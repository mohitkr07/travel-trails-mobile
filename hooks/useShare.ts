import { Share, Platform } from "react-native";
import { useHaptics } from "./useHaptics";

const BASE_URL = "https://safarify.app";

/**
 * Reusable share flows for tours, bookings, and trip details.
 * Uses the native Share API with appropriate deep link URLs.
 */
export function useShare() {
  const haptics = useHaptics();

  const shareTour = async (tour: {
    title: string;
    slug: string;
  }) => {
    try {
      haptics.light();
      const url = `${BASE_URL}/tours/${tour.slug}`;
      await Share.share(
        Platform.OS === "ios"
          ? {
              message: `Check out "${tour.title}" on Safarify!`,
              url,
            }
          : {
              message: `Check out "${tour.title}" on Safarify! ${url}`,
            },
      );
    } catch {}
  };

  const shareBooking = async (booking: {
    id: string;
    tourTitle?: string;
  }) => {
    try {
      haptics.light();
      await Share.share({
        message: booking.tourTitle
          ? `I just booked "${booking.tourTitle}" on Safarify! 🎉`
          : `Check out my booking on Safarify! 🎉`,
        url: `${BASE_URL}/my/bookings/${booking.id}`,
      });
    } catch {}
  };

  const shareApp = async () => {
    try {
      haptics.light();
      await Share.share({
        message:
          "Discover amazing adventure tours across India on Safarify! 🏔️",
        url: BASE_URL,
      });
    } catch {}
  };

  return { shareTour, shareBooking, shareApp };
}
