import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import { useGetBookingByIdQuery } from "@/networking/endpoints/bookings.api";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Share, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

export default function BookingConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const haptics = useHaptics();

  const { data: booking } = useGetBookingByIdQuery(id!, { skip: !id });

  const firstItem = booking?.items?.[0];
  const tour = firstItem?.tour;

  useEffect(() => {
    haptics.success();
  }, []);

  const handleShare = async () => {
    if (!tour) return;
    try {
      await Share.share({
        message: `I just booked "${tour.title}" on Safarify! 🎉`,
        url: `https://safarify.app/tours/${tour.slug}`,
      });
    } catch {}
  };

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: c.background,
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.lg,
        },
      ]}
    >
      {/* Success animation */}
      <Animated.View
        entering={FadeInDown.delay(100).springify().damping(12)}
        style={styles.center}
      >
        <View style={[styles.iconCircle, { backgroundColor: Colors.successLight }]}>
          <Feather name="check-circle" size={48} color={Colors.success} />
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(300).springify().damping(14)}
        style={styles.center}
      >
        <AppText variant="h2" align="center" style={{ marginTop: Spacing.xl }}>
          Booking Confirmed!
        </AppText>
        <AppText
          variant="body"
          color="textSecondary"
          align="center"
          style={{ marginTop: Spacing.sm, maxWidth: 280 }}
        >
          Your adventure is booked. You'll receive a confirmation SMS shortly.
        </AppText>
      </Animated.View>

      {/* Trip summary card */}
      {booking && (
        <Animated.View
          entering={FadeInUp.delay(500).springify().damping(14)}
          style={[styles.summaryCard, { backgroundColor: c.surface }]}
        >
          {tour && (
            <AppText variant="subtitle" numberOfLines={2}>
              {tour.title}
            </AppText>
          )}

          {firstItem?.travelDate && (
            <View style={styles.detailRow}>
              <Feather name="calendar" size={14} color={c.textSecondary} />
              <AppText variant="body" color="textSecondary">
                {new Date(firstItem.travelDate).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </AppText>
            </View>
          )}

          {firstItem?.participants && (
            <View style={styles.detailRow}>
              <Feather name="users" size={14} color={c.textSecondary} />
              <AppText variant="body" color="textSecondary">
                {firstItem.participants} traveler
                {firstItem.participants > 1 ? "s" : ""}
              </AppText>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: c.border }]} />

          <View style={styles.detailRow}>
            <AppText variant="body" color="textSecondary">
              Total
            </AppText>
            <AppText variant="price" color="primary">
              {booking.currency === "INR" ? "₹" : booking.currency}
              {booking.totalAmount.toLocaleString("en-IN")}
            </AppText>
          </View>

          <View style={styles.bookingId}>
            <AppText variant="caption" color="textTertiary">
              Booking ID: {booking.id.slice(0, 8).toUpperCase()}
            </AppText>
          </View>
        </Animated.View>
      )}

      {/* Actions */}
      <Animated.View
        entering={FadeInUp.delay(700).springify().damping(14)}
        style={styles.actions}
      >
        <Button
          label="View Booking"
          variant="primary"
          size="lg"
          fullWidth
          onPress={() =>
            router.replace(`/booking/${id}` as any)
          }
          icon={<Feather name="file-text" size={18} color={Colors.white} />}
        />

        <Button
          label="Share Trip"
          variant="secondary"
          size="md"
          fullWidth
          onPress={handleShare}
          icon={<Feather name="share-2" size={16} color={c.primary} />}
        />

        <Button
          label="Explore More Tours"
          variant="ghost"
          size="md"
          onPress={() =>
            router.replace("/(tabs)/explore" as any)
          }
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  center: {
    alignItems: "center",
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCard: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing["2xl"],
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  bookingId: {
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  actions: {
    marginTop: Spacing["2xl"],
    gap: Spacing.md,
    alignItems: "center",
  },
});
