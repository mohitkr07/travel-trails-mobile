import AppText from "@/components/ui/AppText";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Spacing } from "@/constants/Theme";
import { useGetMyBookingsQuery } from "@/networking/endpoints/bookings.api";
import { TColors } from "@/types/theme";
import { Booking } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppSelector } from "@/hooks/hooks";

type BookingFilter = "all" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

const filters: { key: BookingFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

const statusVariant: Record<string, "info" | "success" | "error" | "warning" | "default"> = {
  CREATED: "default",
  CONFIRMED: "info",
  COMPLETED: "success",
  CANCELLED: "error",
  REFUNDED: "warning",
};

export default function BookingsTab() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  const [filter, setFilter] = useState<BookingFilter>("all");

  const { data: bookings = [], isLoading, isFetching, refetch } = useGetMyBookingsQuery(
    undefined,
    { skip: !isAuthenticated }
  );

  const filtered = useMemo(
    () => (filter === "all" ? bookings : bookings.filter((b) => b.status === filter)),
    [bookings, filter]
  );

  if (!isAuthenticated) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top }]}>
        <EmptyState
          icon={<Feather name="calendar" size={48} color={c.textTertiary} />}
          title="Sign in to view bookings"
          subtitle="Track your upcoming adventures and past trips."
          actionLabel="Sign In"
          onAction={() => router.push("/(auth)/login" as any)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <AppText variant="h1">Bookings</AppText>
      </View>

      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filter === f.key ? c.primary : c.surface,
                borderColor: filter === f.key ? c.primary : c.border,
              },
            ]}
          >
            <AppText
              variant="captionMedium"
              style={{ color: filter === f.key ? Colors.white : c.text }}
            >
              {f.label}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>

      {isLoading ? (
        <View style={styles.list}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ gap: Spacing.sm, marginBottom: Spacing.lg }}>
              <Skeleton width="100%" height={80} />
            </View>
          ))}
        </View>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Feather name="calendar" size={48} color={c.textTertiary} />}
          title="No bookings yet"
          subtitle="When you book a tour, it will appear here."
          actionLabel="Explore Tours"
          onAction={() => router.push("/(tabs)/explore" as any)}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(b) => b.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={c.primary}
            />
          }
          renderItem={({ item }) => {
            const firstItem = item.items[0];
            const tour = firstItem?.tour;
            return (
              <Card
                style={styles.bookingCard}
                onPress={() => router.push(`/booking/${item.id}` as any)}
              >
                <View style={styles.cardRow}>
                  {tour?.heroImageUrl && (
                    <Image
                      source={{ uri: tour.heroImageUrl }}
                      style={styles.tourImage}
                      contentFit="cover"
                    />
                  )}
                  <View style={styles.cardContent}>
                    <AppText variant="subtitle" numberOfLines={1}>
                      {tour?.title || "Tour"}
                    </AppText>
                    {firstItem?.travelDate && (
                      <View style={styles.metaRow}>
                        <Feather name="calendar" size={12} color={c.textTertiary} />
                        <AppText variant="caption" color="textSecondary">
                          {new Date(firstItem.travelDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </AppText>
                      </View>
                    )}
                    <View style={styles.bottomRow}>
                      <Badge
                        label={item.status}
                        variant={statusVariant[item.status] || "default"}
                      />
                      <AppText variant="captionMedium" color="primary">
                        {item.currency === "INR" ? "₹" : item.currency}
                        {item.totalAmount.toLocaleString("en-IN")}
                      </AppText>
                    </View>
                  </View>
                </View>
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  chipRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  bookingCard: {
    marginBottom: Spacing.md,
  },
  cardRow: {
    flexDirection: "row",
  },
  tourImage: {
    width: 90,
    height: 90,
  },
  cardContent: {
    flex: 1,
    padding: Spacing.md,
    gap: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
});
