import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

interface PriceSummaryProps {
  /** Tour title */
  title: string;
  /** Selected date string */
  date?: string;
  /** Selected time string */
  time?: string;
  /** Number of travelers */
  participants: number;
  /** Price per person */
  unitPrice: number;
  /** Total amount */
  totalAmount: number;
  /** Currency code */
  currency?: string;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Booking price summary card with itemized breakdown.
 */
export default function PriceSummary({
  title,
  date,
  time,
  participants,
  unitPrice,
  totalAmount,
  currency = "INR",
  style,
}: PriceSummaryProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const symbol = currency === "INR" ? "₹" : currency;

  return (
    <View style={[styles.container, { backgroundColor: c.surface }, style]}>
      <Text
        style={[
          Typography.label,
          { color: c.textTertiary, marginBottom: Spacing.sm },
        ]}
      >
        BOOKING SUMMARY
      </Text>

      <Text
        style={[Typography.subtitle, { color: c.text, marginBottom: Spacing.md }]}
        numberOfLines={2}
      >
        {title}
      </Text>

      {date && (
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Feather name="calendar" size={14} color={c.textSecondary} />
            <Text style={[Typography.body, { color: c.textSecondary }]}>
              Date
            </Text>
          </View>
          <Text style={[Typography.bodyMedium, { color: c.text }]}>
            {date}
          </Text>
        </View>
      )}

      {time && (
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Feather name="clock" size={14} color={c.textSecondary} />
            <Text style={[Typography.body, { color: c.textSecondary }]}>
              Time
            </Text>
          </View>
          <Text style={[Typography.bodyMedium, { color: c.text }]}>
            {time}
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <Feather name="users" size={14} color={c.textSecondary} />
          <Text style={[Typography.body, { color: c.textSecondary }]}>
            Travelers
          </Text>
        </View>
        <Text style={[Typography.bodyMedium, { color: c.text }]}>
          {participants}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: c.border }]} />

      <View style={styles.row}>
        <Text style={[Typography.body, { color: c.textSecondary }]}>
          {symbol}
          {unitPrice.toLocaleString("en-IN")} × {participants}
        </Text>
        <Text style={[Typography.price, { color: c.primary }]}>
          {symbol}
          {totalAmount.toLocaleString("en-IN")}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
});
