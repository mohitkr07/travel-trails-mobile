import { Shadows, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { Platform, StyleSheet, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface BottomCTAProps {
  /** Left content (usually price block) */
  left?: React.ReactNode;
  /** Right content (usually action buttons) */
  right?: React.ReactNode;
  /** Full-width single content */
  children?: React.ReactNode;
  /** Optional style override */
  style?: ViewStyle;
}

/**
 * Sticky bottom CTA bar with safe area, shadow, and blur background.
 *
 * Usage:
 *   <BottomCTA
 *     left={<PriceBlock amount={2999} showFrom />}
 *     right={<Button label="Book Now" variant="primary" />}
 *   />
 */
export default function BottomCTA({
  left,
  right,
  children,
  style,
}: BottomCTAProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom + Spacing.sm,
          backgroundColor: c.card,
          borderTopColor: c.border,
        },
        style,
      ]}
    >
      {children ? (
        children
      ) : (
        <>
          <View style={styles.left}>{left}</View>
          <View style={styles.right}>{right}</View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    ...Shadows.lg,
  },
  left: {
    flex: 1,
    gap: 0,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
});
