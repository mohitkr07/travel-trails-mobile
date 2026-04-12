import { Colors, Radius } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React, { useEffect } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}

/**
 * Shimmer loading placeholder with animated gradient sweep.
 */
export default function Skeleton({
  width = "100%",
  height = 20,
  radius = Radius.sm,
  style,
}: SkeletonProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const shimmerX = useSharedValue(-1);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + 0.4 * ((shimmerX.value + 1) / 2),
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius: radius,
          backgroundColor: c.border,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

/**
 * Skeleton card simulating a tour card loading state.
 */
export function SkeletonCard({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.card, style]}>
      <Skeleton height={140} radius={Radius.lg} />
      <View style={styles.cardContent}>
        <Skeleton width="70%" height={16} />
        <Skeleton width="50%" height={12} style={{ marginTop: 8 }} />
        <Skeleton width="30%" height={14} style={{ marginTop: 12 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    overflow: "hidden",
    width: 220,
  },
  cardContent: {
    padding: 12,
  },
});
