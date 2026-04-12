import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "error"
  | "info";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  style?: ViewStyle;
}

const variantColors: Record<
  BadgeVariant,
  { bg: string; text: string }
> = {
  default: { bg: Colors.slate100, text: Colors.slate600 },
  primary: { bg: "#DBEAFE", text: Colors.blue700 },
  success: { bg: Colors.successLight, text: "#065F46" },
  warning: { bg: Colors.warningLight, text: "#92400E" },
  error: { bg: Colors.errorLight, text: "#991B1B" },
  info: { bg: Colors.infoLight, text: "#1E40AF" },
};

/**
 * Status badge for difficulty levels, tour types, booking statuses, etc.
 */
export default function Badge({
  label,
  variant = "default",
  size = "sm",
  style,
}: BadgeProps) {
  const scheme = variantColors[variant];
  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: scheme.bg,
          paddingHorizontal: isSmall ? Spacing.sm : Spacing.md,
          paddingVertical: isSmall ? 2 : 4,
        },
        style,
      ]}
    >
      <Text
        style={[
          isSmall ? Typography.label : Typography.captionMedium,
          { color: scheme.text, fontSize: isSmall ? 10 : 12 },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.full,
    alignSelf: "flex-start",
  },
});
