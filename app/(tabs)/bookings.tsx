import AppText from "@/components/ui/AppText";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { useGetMyBookingsQuery } from "@/networking/endpoints/bookings.api";
import { useAppSelector } from "@/hooks/hooks";
import { TColors } from "@/types/theme";
import { Booking } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useResponsive } from "@/hooks/useResponsive";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TripFilter = "upcoming" | "past" | "cancelled";

const filters: { key: TripFilter; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
];

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  CREATED:   { color: "#6B7280", bg: "#F3F4F6", label: "Pending" },
  INITIATED: { color: "#2563EB", bg: "#EFF6FF", label: "Processing" },
  CONFIRMED: { color: "#059669", bg: "#ECFDF5", label: "Confirmed" },
  COMPLETED: { color: "#7C3AED", bg: "#F5F3FF", label: "Completed" },
  CANCELLED: { color: "#DC2626", bg: "#FEF2F2", label: "Cancelled" },
  REFUNDED:  { color: "#D97706", bg: "#FFFBEB", label: "Refunded" },
  EXPIRED:   { color: "#DC2626", bg: "#FEF2F2", label: "Expired" },
};

const filterToStatuses: Record<TripFilter, string[]> = {
  upcoming: ["CREATED", "INITIATED", "CONFIRMED"],
  past: ["COMPLETED"],
  cancelled: ["CANCELLED", "REFUNDED", "EXPIRED"],
};

// ── Trip Card ──────────────────────────────────────────────────
function TripCard({ booking, onPress }: { booking: Booking; onPress: () => void }) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const firstItem = booking.items[0];
  const tour = firstItem?.tour;
  const status = statusConfig[booking.status] ?? statusConfig.CREATED;
  const isUpcoming = ["CREATED", "INITIATED", "CONFIRMED"].includes(booking.status);

  const travelDate = booking.items[0]?.travelDate
    ? new Date(booking.items[0].travelDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const totalTravelers = booking.items.reduce(
    (sum, item) => sum + (item.participants || 1),
    0
  );

  return (
    <Animated.View style={animStyle}>
      <AnimatedPressable
        style={[styles.tripCard, { backgroundColor: c.card }]}
        onPressIn={() => { scale.value = withSpring(0.98, { damping: 15, stiffness: 350 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 15, stiffness: 350 }); }}
        onPress={onPress}
      >
        {/* Hero image */}
        <View style={styles.tripHero}>
          {tour?.heroImageUrl ? (
            <>
              <Image
                source={{ uri: tour.heroImageUrl }}
                style={StyleSheet.absoluteFillObject}
                contentFit="cover"
                transition={200}
              />
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.4)"]}
                style={[StyleSheet.absoluteFillObject, { top: "50%" }]}
              />
            </>
          ) : (
            <View style={[StyleSheet.absoluteFillObject, { backgroundColor: c.surface, alignItems: "center", justifyContent: "center" }]}>
              <Feather name="image" size={32} color={c.textTertiary} />
            </View>
          )}

          {/* Status badge */}
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <AppText variant="caption" style={{ color: status.color, fontWeight: "600", fontSize: 11 }}>
              {status.label}
            </AppText>
          </View>
        </View>

        {/* Info */}
        <View style={styles.tripInfo}>
          <AppText variant="subtitle" numberOfLines={1}>
            {tour?.title || "Tour"}
          </AppText>

          <View style={styles.tripMeta}>
            {travelDate && (
              <View style={styles.metaItem}>
                <Feather name="calendar" size={12} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">{travelDate}</AppText>
              </View>
            )}
            <View style={styles.metaItem}>
              <Feather name="users" size={12} color={c.textTertiary} />
              <AppText variant="caption" color="textSecondary">{totalTravelers} traveler{totalTravelers !== 1 ? "s" : ""}</AppText>
            </View>
            {booking.totalAmount > 0 && (
              <View style={styles.metaItem}>
                <Feather name="credit-card" size={12} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">₹{booking.totalAmount.toLocaleString("en-IN")}</AppText>
              </View>
            )}
          </View>

          {/* Footer */}
          <View style={[styles.tripFooter, { borderTopColor: c.border }]}>
            <AppText variant="caption" color="textTertiary" style={{ fontSize: 10 }}>
              ID: {booking.id.slice(-8).toUpperCase()}
            </AppText>
            <View style={styles.actionLink}>
              <AppText variant="captionMedium" color="primary">
                {isUpcoming ? "Manage" : "View Trip"}
              </AppText>
              <Feather name="arrow-right" size={12} color={c.primary} />
            </View>
          </View>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

// ── Skeleton ──
function TripCardSkeleton() {
  return (
    <View style={[styles.tripCard, { overflow: "hidden" }]}>
      <Skeleton width="100%" height={160} radius={0} />
      <View style={{ padding: Spacing.md, gap: Spacing.sm }}>
        <Skeleton width="70%" height={18} />
        <View style={{ flexDirection: "row", gap: Spacing.md }}>
          <Skeleton width={80} height={14} />
          <Skeleton width={80} height={14} />
          <Skeleton width={60} height={14} />
        </View>
        <Skeleton width="100%" height={1} />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Skeleton width={60} height={12} />
          <Skeleton width={70} height={12} />
        </View>
      </View>
    </View>
  );
}

// ── Main Screen ──
export default function BookingsTab() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const r = useResponsive();

  const [filter, setFilter] = useState<TripFilter>("upcoming");

  const { data: allBookings = [], isLoading, isFetching, refetch } = useGetMyBookingsQuery(
    undefined,
    { skip: !isAuthenticated }
  );

  const filteredBookings = useMemo(() => {
    const statuses = filterToStatuses[filter];
    return allBookings.filter((b) => statuses.includes(b.status));
  }, [allBookings, filter]);

  if (!isAuthenticated) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top }]}>
        <EmptyState
          icon={<Feather name="briefcase" size={48} color={c.textTertiary} />}
          title="Sign in to view your trips"
          subtitle="Book tours and manage your upcoming adventures."
          actionLabel="Sign In"
          onAction={() => router.push("/(auth)/login" as any)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md, paddingHorizontal: r.hPad }]}>
        <AppText variant="h2">My Trips</AppText>
      </View>

      {/* Filter pills */}
      <View style={[styles.filterRow, { paddingHorizontal: r.hPad }]}>
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.filterPill,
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
      </View>

      {/* Content */}
      <FlatList
        data={isLoading ? [] : filteredBookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: r.hPad, paddingTop: Spacing.md, paddingBottom: r.tabBarPadding }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={c.primary}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: Spacing.md }}>
              <TripCardSkeleton />
              <TripCardSkeleton />
            </View>
          ) : (
            <EmptyState
              icon={<Feather name="map" size={48} color={c.textTertiary} />}
              title={filter === "upcoming" ? "No upcoming trips" : filter === "past" ? "No past trips" : "No cancelled trips"}
              subtitle={filter === "upcoming" ? "When you book a tour, it will appear here." : ""}
              actionLabel={filter === "upcoming" ? "Explore Tours" : undefined}
              onAction={filter === "upcoming" ? () => router.push("/(tabs)/explore" as any) : undefined}
            />
          )
        }
        renderItem={({ item }) => (
          <TripCard
            booking={item}
            onPress={() => router.push(`/booking/${item.id}` as any)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingBottom: Spacing.md,
  },
  filterRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  filterPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  // Trip card
  tripCard: {
    borderRadius: Radius.lg,
    overflow: "hidden",
    ...Shadows.md,
  },
  tripHero: {
    height: 160,
    position: "relative",
  },
  statusBadge: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  tripInfo: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  tripMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tripFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Spacing.sm,
    borderTopWidth: 0.5,
  },
  actionLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
