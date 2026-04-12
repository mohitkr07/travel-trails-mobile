import AppText from "@/components/ui/AppText";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { Spacing } from "@/constants/Theme";
import { useGetBookingByIdQuery } from "@/networking/endpoints/bookings.api";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { Radius } from "@/constants/Theme";

const statusVariant: Record<string, "info" | "success" | "error" | "warning" | "default"> = {
  CREATED: "default",
  CONFIRMED: "info",
  COMPLETED: "success",
  CANCELLED: "error",
  REFUNDED: "warning",
};

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: booking, isLoading } = useGetBookingByIdQuery(id!, { skip: !id });

  if (isLoading) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top }]}>
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <Skeleton width="80%" height={24} />
          <Skeleton width="100%" height={100} />
          <Skeleton width="60%" height={16} />
        </View>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, justifyContent: "center", alignItems: "center" }]}>
        <AppText variant="h3" color="textSecondary">Booking not found</AppText>
        <Button label="Go Back" variant="ghost" onPress={() => router.back()} style={{ marginTop: Spacing.lg }} />
      </View>
    );
  }

  const firstItem = booking.items[0];
  const tour = firstItem?.tour;

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={24} color={c.text} />
        </Pressable>
        <AppText variant="h3">Booking Details</AppText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {tour && (
          <Pressable
            style={[styles.tourCard, { backgroundColor: c.surface }]}
            onPress={() => router.push(`/tour/${tour.slug}` as any)}
          >
            {tour.heroImageUrl && (
              <Image source={{ uri: tour.heroImageUrl }} style={styles.tourImage} contentFit="cover" />
            )}
            <View style={styles.tourInfo}>
              <AppText variant="subtitle" numberOfLines={2}>{tour.title}</AppText>
              {tour.durationDays && (
                <AppText variant="caption" color="textSecondary">{tour.durationDays} Days</AppText>
              )}
            </View>
          </Pressable>
        )}

        <View style={[styles.infoRow, { borderColor: c.border }]}>
          <AppText variant="body" color="textSecondary">Status</AppText>
          <Badge label={booking.status} variant={statusVariant[booking.status] || "default"} size="md" />
        </View>

        <View style={[styles.infoRow, { borderColor: c.border }]}>
          <AppText variant="body" color="textSecondary">Payment</AppText>
          <Badge
            label={booking.paymentStatus}
            variant={booking.paymentStatus === "SUCCESS" ? "success" : booking.paymentStatus === "FAILED" ? "error" : "default"}
            size="md"
          />
        </View>

        {firstItem?.travelDate && (
          <View style={[styles.infoRow, { borderColor: c.border }]}>
            <AppText variant="body" color="textSecondary">Travel Date</AppText>
            <AppText variant="bodyMedium">
              {new Date(firstItem.travelDate).toLocaleDateString("en-IN", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </AppText>
          </View>
        )}

        {firstItem?.participants && (
          <View style={[styles.infoRow, { borderColor: c.border }]}>
            <AppText variant="body" color="textSecondary">Participants</AppText>
            <AppText variant="bodyMedium">{firstItem.participants}</AppText>
          </View>
        )}

        <View style={[styles.infoRow, { borderColor: c.border }]}>
          <AppText variant="body" color="textSecondary">Total Amount</AppText>
          <AppText variant="h3" color="primary">
            {booking.currency === "INR" ? "₹" : booking.currency}
            {booking.totalAmount.toLocaleString("en-IN")}
          </AppText>
        </View>

        <View style={[styles.infoRow, { borderColor: c.border }]}>
          <AppText variant="body" color="textSecondary">Booked on</AppText>
          <AppText variant="bodyMedium">
            {new Date(booking.createdAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  content: { padding: Spacing.lg },
  tourCard: {
    flexDirection: "row",
    borderRadius: Radius.lg,
    overflow: "hidden",
    marginBottom: Spacing.xl,
  },
  tourImage: { width: 100, height: 100 },
  tourInfo: { flex: 1, padding: Spacing.md, justifyContent: "center", gap: 4 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    borderBottomWidth: 0.5,
  },
});
