/**
 * QuickFactsGrid — Responsive 2×2 (phone) or 4-col (tablet) grid
 * of fact cards driven by buildQuickFacts().
 */
import AppText from "@/components/ui/AppText";
import { Radius, Spacing } from "@/constants/Theme";
import { useResponsive } from "@/hooks/useResponsive";
import { QuickFact } from "@/constants/productTypes";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { StyleSheet, View } from "react-native";

interface QuickFactsGridProps {
  facts: QuickFact[];
}

export default function QuickFactsGrid({ facts }: QuickFactsGridProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const r = useResponsive();

  // Show max 4 on phone, max 6 on tablet
  const visibleFacts = facts.slice(0, r.isTablet ? 6 : 4);
  const cols = r.isTablet ? 3 : 2;
  const gap = Spacing.sm;
  const cardWidth = (r.width - r.hPad * 2 - gap * (cols - 1)) / cols;

  return (
    <View
      style={[
        styles.grid,
        { paddingHorizontal: r.hPad, gap },
      ]}
    >
      {visibleFacts.map((fact, i) => (
        <View
          key={`${fact.label}-${i}`}
          style={[
            styles.card,
            {
              width: cardWidth,
              backgroundColor: c.card,
              borderColor: c.border,
            },
          ]}
        >
          <View
            style={[
              styles.accentBar,
              { backgroundColor: fact.color },
            ]}
          />
          <View style={styles.cardContent}>
            <AppText
              variant="caption"
              style={{
                color: fact.color,
                fontWeight: "600",
                fontSize: 10,
                letterSpacing: 0.5,
                textTransform: "uppercase",
              }}
            >
              {fact.label}
            </AppText>
            <AppText
              variant="subtitle"
              numberOfLines={1}
              style={{ fontSize: 15 }}
            >
              {fact.value}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.lg,
  },
  card: {
    flexDirection: "row",
    borderRadius: Radius.md,
    overflow: "hidden",
    borderWidth: 0.5,
    minHeight: 56,
  },
  accentBar: {
    width: 3,
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 2,
    justifyContent: "center",
  },
});
