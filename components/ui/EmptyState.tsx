import { Colors, Spacing } from "@/constants/Theme";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import AppText from "./AppText";
import Button from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

/**
 * Empty state placeholder with icon, message, and optional CTA.
 */
export default function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <AppText variant="h3" align="center" style={styles.title}>
        {title}
      </AppText>
      {subtitle && (
        <AppText
          variant="body"
          color="textSecondary"
          align="center"
          style={styles.subtitle}
        >
          {subtitle}
        </AppText>
      )}
      {actionLabel && onAction && (
        <Button
          label={actionLabel}
          variant="primary"
          size="md"
          onPress={onAction}
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["3xl"],
    paddingVertical: Spacing["5xl"],
  },
  iconContainer: {
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  subtitle: {
    maxWidth: 280,
    marginBottom: Spacing.xl,
  },
  button: {
    marginTop: Spacing.sm,
  },
});
