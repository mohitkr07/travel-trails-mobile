/**
 * StickyCtaBar — Always-visible bottom bar with price + booking CTA.
 * Adapts CTA text and color based on booking mode.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { resolveCtaLabel, ProductTypeConfig } from "@/constants/productTypes";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface StickyCtaBarProps {
  tour: Tour;
  config: ProductTypeConfig;
  bookingMode?: string;
  onCtaPress: () => void;
  /** If true, show sold-out state */
  isSoldOut?: boolean;
  /** Urgency text like "Only 3 spots left!" */
  urgencyText?: string;
}

export default function StickyCtaBar({
  tour,
  config,
  bookingMode,
  onCtaPress,
  isSoldOut = false,
  urgencyText,
}: StickyCtaBarProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);

  const ctaLabel = resolveCtaLabel(bookingMode, config);
  const isOnDemand = bookingMode?.toUpperCase() === "ON_DEMAND";

  // Gradient colors: amber for on-demand, teal for standard
  const gradientColors: [string, string] = isOnDemand
    ? ["#F59E0B", "#D97706"]
    : [Colors.gradientStart, Colors.gradientEnd];

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const priceText =
    tour.priceFrom && tour.priceFrom > 0
      ? `₹${tour.priceFrom.toLocaleString("en-IN")}`
      : "On request";

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: c.card,
          paddingBottom: Math.max(insets.bottom, 12),
          borderTopColor: c.border,
        },
      ]}
    >
      {/* Urgency strip */}
      {urgencyText && !isSoldOut && (
        <View style={styles.urgencyStrip}>
          <Feather name="alert-circle" size={12} color={Colors.amber500} />
          <AppText variant="caption" style={{ color: Colors.amber500, fontWeight: "600" }}>
            {urgencyText}
          </AppText>
        </View>
      )}

      <View style={styles.content}>
        {/* Price */}
        <View style={styles.priceCol}>
          <AppText variant="caption" color="textSecondary" style={{ fontSize: 11 }}>
            {tour.priceFrom && tour.priceFrom > 0 ? "Starts from" : ""}
          </AppText>
          <AppText variant="h3" style={{ fontSize: 20 }}>
            {priceText}
          </AppText>
          <AppText variant="caption" color="textTertiary" style={{ fontSize: 10 }}>
            per person
          </AppText>
        </View>

        {/* CTA button */}
        {isSoldOut ? (
          <View style={styles.soldOutGroup}>
            <View style={[styles.soldOutBtn, { backgroundColor: c.surface }]}>
              <AppText variant="captionMedium" color="textTertiary">
                Sold Out
              </AppText>
            </View>
            <Pressable style={styles.notifyBtn} onPress={onCtaPress}>
              <Feather name="bell" size={14} color={c.primary} />
              <AppText variant="captionMedium" color="primary">
                Notify Me
              </AppText>
            </Pressable>
          </View>
        ) : (
          <AnimatedPressable
            style={[styles.ctaBtn, animStyle]}
            onPressIn={() => {
              scale.value = withSpring(0.96, { damping: 15, stiffness: 400 });
            }}
            onPressOut={() => {
              scale.value = withSpring(1, { damping: 15, stiffness: 400 });
            }}
            onPress={onCtaPress}
          >
            <LinearGradient
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <AppText
                variant="subtitle"
                style={{ color: Colors.white, fontSize: 14 }}
              >
                {ctaLabel}
              </AppText>
              <Feather name="arrow-right" size={16} color={Colors.white} />
            </LinearGradient>
          </AnimatedPressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 0.5,
    ...Shadows.lg,
  },
  urgencyStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    backgroundColor: Colors.amber500 + "10",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  priceCol: {
    flex: 1,
    gap: 0,
  },
  ctaBtn: {
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  ctaGradient: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  soldOutGroup: {
    alignItems: "center",
    gap: 6,
  },
  soldOutBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  notifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
