import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import { useResponsive } from "@/hooks/useResponsive";
import {
  useGetBookingByIdQuery,
  useCancelBookingMutation,
} from "@/networking/endpoints/bookings.api";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
  Alert,
  Dimensions,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  FadeInUp,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  Extrapolation,
} from "react-native-reanimated";

// Responsive dimensions provided by useResponsive() inside component

// ── Status config ─────────────────────────────────────────────
const statusConfig: Record<string, { color: string; bg: string; label: string; icon: React.ComponentProps<typeof Feather>["name"] }> = {
  CREATED:   { color: "#6B7280", bg: "#F3F4F6", label: "Pending",    icon: "clock" },
  INITIATED: { color: "#2563EB", bg: "#EFF6FF", label: "Processing", icon: "loader" },
  CONFIRMED: { color: "#059669", bg: "#ECFDF5", label: "Confirmed",  icon: "check-circle" },
  COMPLETED: { color: "#7C3AED", bg: "#F5F3FF", label: "Completed",  icon: "award" },
  CANCELLED: { color: "#DC2626", bg: "#FEF2F2", label: "Cancelled",  icon: "x-circle" },
  REFUNDED:  { color: "#D97706", bg: "#FFFBEB", label: "Refunded",   icon: "rotate-ccw" },
  EXPIRED:   { color: "#DC2626", bg: "#FEF2F2", label: "Expired",    icon: "alert-circle" },
};

// ── Timeline step ─────────────────────────────────────────────
const timelineSteps = [
  { key: "CREATED",   label: "Booking Received",  icon: "file-text" as const },
  { key: "INITIATED", label: "Payment Initiated", icon: "credit-card" as const },
  { key: "CONFIRMED", label: "Trip Confirmed",    icon: "check-circle" as const },
  { key: "COMPLETED", label: "Trip Completed",    icon: "award" as const },
];

const stepOrder = ["CREATED", "INITIATED", "CONFIRMED", "COMPLETED"];

function isStepActive(current: string, step: string) {
  return stepOrder.indexOf(current) >= stepOrder.indexOf(step);
}

// ── Info pill ─────────────────────────────────────────────────
function InfoPill({ icon, label, value, color, bg }: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <View style={[pillStyles.pill, { backgroundColor: bg }]}>
      <View style={[pillStyles.iconWrap, { backgroundColor: color + "22" }]}>
        <Feather name={icon} size={14} color={color} />
      </View>
      <View>
        <AppText variant="caption" style={{ color: color + "99", fontSize: 10, fontWeight: "600" }}>
          {label}
        </AppText>
        <AppText variant="captionMedium" style={{ color }}>
          {value}
        </AppText>
      </View>
    </View>
  );
}
const pillStyles = StyleSheet.create({
  pill: { flexDirection: "row", alignItems: "center", gap: 8, padding: Spacing.sm, borderRadius: Radius.md, flex: 1 },
  iconWrap: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
});

// ── Section card ─────────────────────────────────────────────
function SectionCard({ title, icon, iconColor, children }: {
  title: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  iconColor: string;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const c = colors as TColors;
  return (
    <View style={[cardStyles.card, { backgroundColor: c.card }]}>
      <View style={cardStyles.header}>
        <View style={[cardStyles.iconBadge, { backgroundColor: iconColor + "18" }]}>
          <Feather name={icon} size={15} color={iconColor} />
        </View>
        <AppText variant="subtitle">{title}</AppText>
      </View>
      {children}
    </View>
  );
}
const cardStyles = StyleSheet.create({
  card: { borderRadius: Radius.xl, overflow: "hidden", padding: Spacing.lg, gap: Spacing.md },
  header: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  iconBadge: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});

// ── Main screen ───────────────────────────────────────────────
export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const haptics = useHaptics();
  const responsive = useResponsive();
  const HERO_H = responsive.heroHeight;
  const SCREEN_W = responsive.width;

  const { data: booking, isLoading, refetch } = useGetBookingByIdQuery(id!, { skip: !id });
  const [cancelBooking, { isLoading: cancelling }] = useCancelBookingMutation();

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({ onScroll: (e) => { scrollY.value = e.contentOffset.y; } });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [{
      translateY: interpolate(scrollY.value, [0, HERO_H], [0, HERO_H * 0.4], Extrapolation.CLAMP),
    }],
    opacity: interpolate(scrollY.value, [0, HERO_H * 0.6], [1, 0.7], Extrapolation.CLAMP),
  }));

  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HERO_H * 0.5, HERO_H * 0.8], [0, 1], Extrapolation.CLAMP),
  }));

  const firstItem = booking?.items?.[0];
  const tour = firstItem?.tour;
  const status = statusConfig[booking?.status ?? "CREATED"] ?? statusConfig.CREATED;
  const canCancel = booking?.status === "CONFIRMED" || booking?.status === "INITIATED";
  const isCompleted = booking?.status === "COMPLETED";

  const handleCancel = useCallback(async () => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure? This action cannot be undone.",
      [
        { text: "Keep Booking", style: "cancel" },
        {
          text: "Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelBooking(id!).unwrap();
              haptics.warning();
              refetch();
            } catch {
              haptics.error();
              Alert.alert("Error", "Could not cancel. Please try again.");
            }
          },
        },
      ],
    );
  }, [id, cancelBooking, haptics, refetch]);

  const handleContact = useCallback(() => {
    if (tour?.whatsappNumber) {
      Linking.openURL(
        `https://wa.me/${tour.whatsappNumber.replace(/\D/g, "")}?text=Hi, regarding booking ${id}`,
      );
    }
  }, [tour?.whatsappNumber, id]);

  const handleShare = useCallback(async () => {
    try {
      await Share.share({
        message: tour?.title
          ? `I'm going on "${tour.title}" with Safarify! 🏔️`
          : "Check out my Safarify trip! 🏔️",
      });
    } catch {}
  }, [tour?.title]);

  // ── Loading ──────────────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background }]}>
        <Skeleton width="100%" height={HERO_H} radius={0} />
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <Skeleton width="70%" height={22} />
          <Skeleton width="50%" height={16} />
          <Skeleton width="100%" height={100} />
          <Skeleton width="100%" height={80} />
        </View>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, justifyContent: "center", alignItems: "center" }]}>
        <Feather name="alert-circle" size={40} color={c.textTertiary} />
        <AppText variant="h3" color="textSecondary" style={{ marginTop: Spacing.md }}>Booking not found</AppText>
        <Button label="Go Back" variant="ghost" onPress={() => router.back()} style={{ marginTop: Spacing.lg }} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      {/* ── Floating compact header (appears on scroll) ── */}
      <Animated.View
        style={[
          styles.compactHeader,
          { paddingTop: insets.top + 4, backgroundColor: c.card },
          headerStyle,
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={22} color={c.text} />
        </Pressable>
        <AppText variant="subtitle" numberOfLines={1} style={{ flex: 1 }}>
          {tour?.title || "Booking"}
        </AppText>
        <Pressable onPress={handleShare} hitSlop={8}>
          <Feather name="share-2" size={20} color={c.text} />
        </Pressable>
      </Animated.View>

      {/* ── Hero parallax ── */}
      <Animated.View style={[styles.heroContainer, { height: HERO_H }, heroStyle]}>
        {tour?.heroImageUrl ? (
          <Image
            source={{ uri: tour.heroImageUrl }}
            style={StyleSheet.absoluteFillObject}
            contentFit="cover"
          />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: "#1E3A5F" }]} />
        )}
        <LinearGradient
          colors={["rgba(0,0,0,0.15)", "transparent", "rgba(0,0,0,0.7)"]}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Back + share on hero */}
        <View style={[styles.heroNav, { paddingTop: insets.top + Spacing.sm }]}>
          <Pressable style={styles.heroBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={Colors.white} />
          </Pressable>
          <Pressable style={styles.heroBtn} onPress={handleShare}>
            <Feather name="share-2" size={18} color={Colors.white} />
          </Pressable>
        </View>

        {/* Tour name + status at bottom of hero */}
        <View style={styles.heroBottom}>
          <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
            <Feather name={status.icon} size={11} color={status.color} />
            <AppText variant="caption" style={{ color: status.color, fontWeight: "700", fontSize: 11 }}>
              {status.label}
            </AppText>
          </View>
          <AppText variant="h2" style={{ color: Colors.white, marginTop: 6 }} numberOfLines={2}>
            {tour?.title || "Your Trip"}
          </AppText>
          <AppText variant="body" style={{ color: "rgba(255,255,255,0.8)", marginTop: 2 }}>
            Booking ID: {booking.id.slice(0, 8).toUpperCase()}
          </AppText>
        </View>
      </Animated.View>

      {/* ── Scrollable content ── */}
      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: HERO_H }]}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
      >
        {/* ── Stats row ── */}
        <Animated.View entering={FadeInUp.delay(100).springify().damping(14)}>
          <View style={styles.statsRow}>
            <InfoPill
              icon="calendar"
              label="TRAVEL DATE"
              value={firstItem?.travelDate
                ? new Date(firstItem.travelDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                : "—"}
              color="#2563EB"
              bg="#EFF6FF"
            />
            <InfoPill
              icon="users"
              label="TRAVELERS"
              value={firstItem?.participants ? String(firstItem.participants) : "—"}
              color="#7C3AED"
              bg="#F5F3FF"
            />
          </View>
          <View style={[styles.statsRow, { marginTop: Spacing.sm }]}>
            <InfoPill
              icon="tag"
              label="TOTAL PAID"
              value={`₹${booking.totalAmount.toLocaleString("en-IN")}`}
              color="#059669"
              bg="#ECFDF5"
            />
            <InfoPill
              icon="credit-card"
              label="PAYMENT"
              value={booking.paymentStatus === "SUCCESS" ? "Paid" : booking.paymentStatus}
              color={booking.paymentStatus === "SUCCESS" ? "#059669" : "#D97706"}
              bg={booking.paymentStatus === "SUCCESS" ? "#ECFDF5" : "#FFFBEB"}
            />
          </View>
        </Animated.View>

        {/* ── Timeline ── */}
        <Animated.View entering={FadeInDown.delay(200).springify().damping(14)}>
          <SectionCard title="Trip Timeline" icon="activity" iconColor="#2563EB">
            {timelineSteps.map((step, i) => {
              const active = isStepActive(booking.status, step.key);
              const isCurrent = booking.status === step.key;
              const isCancelled = booking.status === "CANCELLED" || booking.status === "EXPIRED";
              const dotColor = isCancelled && i > stepOrder.indexOf("INITIATED")
                ? c.border
                : active ? Colors.success : c.border;

              return (
                <View key={step.key} style={styles.timelineStep}>
                  {/* Line */}
                  {i > 0 && (
                    <View style={[styles.timelineLineWrap]}>
                      <View style={[styles.timelineLine, { backgroundColor: active ? Colors.success : c.border }]} />
                    </View>
                  )}
                  {/* Dot + content */}
                  <View style={styles.timelineRow}>
                    <View style={[
                      styles.timelineDot,
                      {
                        backgroundColor: active ? Colors.success : c.surface,
                        borderColor: isCurrent ? Colors.success : dotColor,
                        borderWidth: isCurrent ? 2 : 1,
                      },
                    ]}>
                      <Feather
                        name={step.icon}
                        size={10}
                        color={active ? Colors.white : c.textTertiary}
                      />
                    </View>
                    <AppText
                      variant={isCurrent ? "bodyMedium" : "body"}
                      color={active ? undefined : "textTertiary"}
                    >
                      {step.label}
                    </AppText>
                    {isCurrent && (
                      <View style={[styles.currentBadge, { backgroundColor: Colors.success + "18" }]}>
                        <AppText variant="caption" style={{ color: Colors.success, fontSize: 10 }}>
                          Current
                        </AppText>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}

            {(booking.status === "CANCELLED" || booking.status === "REFUNDED") && (
              <View style={styles.cancelledNote}>
                <Feather name="x-circle" size={14} color={Colors.error} />
                <AppText variant="body" style={{ color: Colors.error }}>
                  {booking.status === "REFUNDED" ? "Booking refunded" : "Booking cancelled"}
                </AppText>
              </View>
            )}
          </SectionCard>
        </Animated.View>

        {/* ── Support actions ── */}
        <Animated.View entering={FadeInDown.delay(300).springify().damping(14)}>
          <SectionCard title="Need Help?" icon="headphones" iconColor="#7C3AED">
            <View style={styles.supportRow}>
              {tour?.whatsappNumber && (
                <Pressable
                  style={[styles.supportBtn, { backgroundColor: "#ECFDF5", borderColor: "#D1FAE5" }]}
                  onPress={handleContact}
                >
                  <Feather name="message-circle" size={16} color="#059669" />
                  <AppText variant="captionMedium" style={{ color: "#059669" }}>
                    WhatsApp
                  </AppText>
                </Pressable>
              )}
              <Pressable
                style={[styles.supportBtn, { backgroundColor: "#EFF6FF", borderColor: "#DBEAFE" }]}
                onPress={() => router.push(`/booking/${id}/dispute` as any)}
              >
                <Feather name="alert-triangle" size={16} color="#2563EB" />
                <AppText variant="captionMedium" style={{ color: "#2563EB" }}>
                  Raise Dispute
                </AppText>
              </Pressable>
            </View>
          </SectionCard>
        </Animated.View>

        {/* ── Review prompt ── */}
        {isCompleted && (
          <Animated.View entering={FadeInDown.delay(400).springify().damping(14)}>
            <Pressable
              style={[styles.reviewCard, { backgroundColor: "#1E3A5F" }]}
              onPress={() => router.push(`/booking/${id}/review` as any)}
            >
              <View>
                <AppText variant="h3" style={{ color: Colors.white }}>How was your trip?</AppText>
                <AppText variant="body" style={{ color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
                  Share your experience to help future travellers.
                </AppText>
              </View>
              <View style={styles.reviewBtnInner}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Feather key={s} name="star" size={16} color={Colors.amber500} />
                ))}
              </View>
            </Pressable>
          </Animated.View>
        )}

        {/* ── Cancel ── */}
        {canCancel && (
          <Animated.View entering={FadeInDown.delay(450).springify().damping(14)}>
            <Button
              label={cancelling ? "Cancelling…" : "Cancel Booking"}
              variant="danger"
              size="md"
              fullWidth
              loading={cancelling}
              onPress={handleCancel}
              icon={<Feather name="x-circle" size={16} color={Colors.error} />}
            />
          </Animated.View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },

  // Compact header
  compactHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },

  // Hero
  heroContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300, // Overridden inline via responsive hook
    zIndex: 1,
  },
  heroNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
  },
  heroBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroBottom: {
    position: "absolute",
    bottom: Spacing.xl,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },

  // Content
  content: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
    zIndex: 2,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },

  // Timeline
  timelineStep: {
    position: "relative",
  },
  timelineLineWrap: {
    position: "absolute",
    left: 11,
    top: -Spacing.md,
    bottom: "auto",
    height: Spacing.md,
    width: 2,
    alignItems: "center",
  },
  timelineLine: {
    width: 2,
    flex: 1,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: 6,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    marginLeft: "auto",
  },
  cancelledNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(220,38,38,0.1)",
  },

  // Support
  supportRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  supportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },

  // Review
  reviewCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  reviewBtnInner: {
    flexDirection: "row",
    gap: 4,
  },
});
