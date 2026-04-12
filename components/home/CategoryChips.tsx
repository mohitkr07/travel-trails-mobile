import { Colors, Radius, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { Category } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import AppText from "../ui/AppText";

interface CategoryChipsProps {
  categories: Category[];
  selectedSlug?: string;
  onSelect: (slug: string | undefined) => void;
}

/**
 * Horizontal scrolling category pills.
 */
export default function CategoryChips({
  categories,
  selectedSlug,
  onSelect,
}: CategoryChipsProps) {
  const { colors } = useTheme();
  const c = colors as TColors;

  const allCategories = [
    { id: "all", name: "All", slug: "", icon: "✨", displayOrder: 0 },
    ...categories,
  ];

  return (
    <FlatList
      horizontal
      data={allCategories}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const isSelected =
          (!selectedSlug && item.slug === "") ||
          selectedSlug === item.slug;

        return (
          <Pressable
            onPress={() =>
              onSelect(item.slug === "" ? undefined : item.slug)
            }
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? c.primary : c.surface,
                borderColor: isSelected ? c.primary : c.border,
              },
            ]}
          >
            {item.icon && (
              <AppText variant="caption" style={{ fontSize: 14 }}>
                {item.icon}
              </AppText>
            )}
            <AppText
              variant="captionMedium"
              style={{
                color: isSelected ? Colors.white : c.text,
              }}
            >
              {item.name}
            </AppText>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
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
});
