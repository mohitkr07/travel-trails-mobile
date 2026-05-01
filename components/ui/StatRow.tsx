import { Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import AppText from "./AppText";

export interface StatItem {
  icon?: React.ReactNode;
  value: string | number;
  label: string;
}

interface StatRowProps {
  /** Array of stat items to display */
  stats: StatItem[];
  /** Optional style override */
  style?: ViewStyle;
}

/**
 * Horizontal row of stats with icon, value, and label.
 *
 * Usage:
 *   <StatRow stats={[
 *     { icon: <Feather name="clock" />, value: "3", label: "Days" },
 *     { icon: <Feather name="users" />, value: "12", label: "Max Group" },
 *     { icon: <Feather name="map-pin" />, value: "Manali", label: "Start" },
 *   ]} />
 */
export default function StatRow({ stats, style }: StatRowProps) {
  const { colors } = useTheme();
  const c = colors as TColors;

  return (
    <View style={[styles.container, { backgroundColor: c.surface }, style]}>
      {stats.map((stat, index) => (
        <React.Fragment key={stat.label}>
          {index > 0 && (
            <View style={[styles.divider, { backgroundColor: c.border }]} />
          )}
          <View style={styles.stat}>
            {stat.icon && <View style={styles.icon}>{stat.icon}</View>}
            <AppText variant="subtitle" align="center">
              {stat.value}
            </AppText>
            <AppText variant="caption" color="textSecondary" align="center">
              {stat.label}
            </AppText>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  icon: {
    marginBottom: 2,
  },
  divider: {
    width: 1,
    height: 32,
  },
});
