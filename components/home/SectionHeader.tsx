import { Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "../ui/AppText";
import Feather from "@expo/vector-icons/Feather";

interface SectionHeaderProps {
  icon?: React.ComponentProps<typeof Feather>["name"];
  iconColor?: string;
  title: string;
  onViewAll?: () => void;
}

/**
 * Section title row with optional icon and "View All" link.
 */
export default function SectionHeader({
  icon,
  iconColor,
  title,
  onViewAll,
}: SectionHeaderProps) {
  const { colors } = useTheme();
  const c = colors as TColors;

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {icon && (
          <Feather
            name={icon}
            size={20}
            color={iconColor || c.primary}
            style={styles.icon}
          />
        )}
        <AppText variant="h3">{title}</AppText>
      </View>
      {onViewAll && (
        <Pressable onPress={onViewAll} hitSlop={8}>
          <View style={styles.viewAll}>
            <AppText variant="captionMedium" color="primary">
              View All
            </AppText>
            <Feather name="chevron-right" size={14} color={c.primary} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: Spacing.sm,
  },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
});
