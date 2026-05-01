/**
 * OverviewSection — Collapsible description + highlights list.
 * Progressive disclosure: 3 lines → "Read more".
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface OverviewSectionProps {
  tour: Tour;
}

export default function OverviewSection({ tour }: OverviewSectionProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const [expanded, setExpanded] = useState(false);

  const description = tour.fullDescription || tour.description;
  const highlights = tour.experiences || [];

  if (!description && highlights.length === 0) return null;

  return (
    <View style={styles.container}>
      {/* ── Description ── */}
      {description && (
        <View style={styles.section}>
          <AppText variant="subtitle" style={styles.sectionTitle}>
            Overview
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            style={{ lineHeight: 22 }}
            numberOfLines={expanded ? undefined : 3}
          >
            {description}
          </AppText>
          {description.length > 150 && (
            <Pressable
              onPress={() => setExpanded(!expanded)}
              hitSlop={8}
              style={styles.readMore}
            >
              <AppText
                variant="captionMedium"
                color="primary"
              >
                {expanded ? "Show less" : "Read more"}
              </AppText>
              <Feather
                name={expanded ? "chevron-up" : "chevron-down"}
                size={14}
                color={c.primary}
              />
            </Pressable>
          )}
        </View>
      )}

      {/* ── Highlights ── */}
      {highlights.length > 0 && (
        <View style={styles.section}>
          <AppText variant="subtitle" style={styles.sectionTitle}>
            Highlights
          </AppText>
          <View style={styles.highlightList}>
            {highlights.map((exp, i) => (
              <View key={i} style={styles.highlightItem}>
                <View
                  style={[
                    styles.checkCircle,
                    { backgroundColor: Colors.success + "15" },
                  ]}
                >
                  <Feather
                    name="check"
                    size={12}
                    color={Colors.success}
                  />
                </View>
                <View style={styles.highlightText}>
                  <AppText variant="captionMedium">
                    {exp.title}
                  </AppText>
                  {exp.description && (
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      numberOfLines={2}
                    >
                      {exp.description}
                    </AppText>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 2,
  },
  readMore: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  highlightList: {
    gap: Spacing.md,
  },
  highlightItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
});
