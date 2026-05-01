import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

interface PriceBlockProps {
  /** Price amount */
  amount: number;
  /** Currency code (defaults to INR) */
  currency?: string;
  /** Show "From" prefix */
  showFrom?: boolean;
  /** Show "per person" suffix */
  perPerson?: boolean;
  /** Original price for strikethrough */
  originalAmount?: number;
  /** Size variant */
  size?: "sm" | "md" | "lg";
  /** Text alignment */
  align?: "left" | "center" | "right";
  /** Optional style override */
  style?: ViewStyle;
}

/**
 * Formatted price display with Indian currency formatting.
 *
 * Usage:
 *   <PriceBlock amount={2999} showFrom perPerson />
 *   <PriceBlock amount={4999} originalAmount={5999} size="lg" />
 */
export default function PriceBlock({
  amount,
  currency = "INR",
  showFrom = false,
  perPerson = false,
  originalAmount,
  size = "md",
  align = "left",
  style,
}: PriceBlockProps) {
  const { colors } = useTheme();
  const c = colors as TColors;

  const symbol = currency === "INR" ? "₹" : currency;
  const formatted = amount.toLocaleString("en-IN");
  const originalFormatted = originalAmount?.toLocaleString("en-IN");

  const priceStyle =
    size === "lg"
      ? Typography.priceLarge
      : size === "sm"
        ? Typography.bodyMedium
        : Typography.price;

  return (
    <View style={[styles.container, { alignItems: alignMap[align] }, style]}>
      {/* From prefix + original price */}
      <View style={styles.topRow}>
        {showFrom && (
          <Text style={[Typography.caption, { color: c.textSecondary }]}>
            From
          </Text>
        )}
        {originalAmount != null && originalAmount > amount && (
          <Text
            style={[
              Typography.caption,
              styles.strikethrough,
              { color: c.textTertiary },
            ]}
          >
            {symbol}
            {originalFormatted}
          </Text>
        )}
      </View>

      {/* Main price */}
      <Text style={[priceStyle, { color: c.primary }]}>
        {symbol}
        {formatted}
      </Text>

      {/* Per person suffix */}
      {perPerson && (
        <Text style={[Typography.caption, { color: c.textSecondary }]}>
          per person
        </Text>
      )}
    </View>
  );
}

const alignMap = {
  left: "flex-start" as const,
  center: "center" as const,
  right: "flex-end" as const,
};

const styles = StyleSheet.create({
  container: {
    gap: 2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  strikethrough: {
    textDecorationLine: "line-through",
  },
});
