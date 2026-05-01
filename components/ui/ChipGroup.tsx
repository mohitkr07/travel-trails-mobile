import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React, { useCallback } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { useHaptics } from "@/hooks/useHaptics";

export interface ChipItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

interface ChipGroupProps {
  /** List of chip items */
  items: ChipItem[];
  /** Currently selected key(s) */
  selected: string | string[];
  /** Selection callback */
  onSelect: (key: string) => void;
  /** Allow multiple selection */
  multiple?: boolean;
  /** Container style */
  style?: ViewStyle;
  /** Content container style */
  contentStyle?: ViewStyle;
}

/**
 * Horizontal scrollable chip group with haptic feedback.
 *
 * Usage:
 *   <ChipGroup
 *     items={[{ key: 'all', label: 'All' }, { key: 'popular', label: 'Popular', icon: <Feather ... /> }]}
 *     selected={selected}
 *     onSelect={setSelected}
 *   />
 */
export default function ChipGroup({
  items,
  selected,
  onSelect,
  multiple = false,
  style,
  contentStyle,
}: ChipGroupProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();

  const isSelected = useCallback(
    (key: string) => {
      if (Array.isArray(selected)) {
        return selected.includes(key);
      }
      return selected === key;
    },
    [selected],
  );

  const handlePress = useCallback(
    (key: string) => {
      haptics.light();
      onSelect(key);
    },
    [onSelect, haptics],
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.content, contentStyle]}
      style={style}
    >
      {items.map((item) => {
        const active = isSelected(item.key);
        return (
          <Pressable
            key={item.key}
            onPress={() => handlePress(item.key)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? c.primary : "transparent",
                borderColor: active ? c.primary : c.border,
              },
            ]}
          >
            {item.icon && (
              <View style={{ opacity: active ? 1 : 0.7 }}>{item.icon}</View>
            )}
            <Text
              style={[
                Typography.captionMedium,
                { color: active ? Colors.white : c.text },
              ]}
              numberOfLines={1}
            >
              {item.label}
            </Text>
            {item.count != null && (
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: active
                      ? "rgba(255,255,255,0.25)"
                      : c.surface,
                  },
                ]}
              >
                <Text
                  style={[
                    Typography.label,
                    {
                      color: active ? Colors.white : c.textSecondary,
                      fontSize: 9,
                    },
                  ]}
                >
                  {item.count}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
});
