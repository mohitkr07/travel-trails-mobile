/**
 * InclusionsSection — Accordion for inclusions/exclusions.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface InclusionsSectionProps {
  inclusions?: string[];
  exclusions?: string[];
}

export default function InclusionsSection({
  inclusions,
  exclusions,
}: InclusionsSectionProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const [showInclusions, setShowInclusions] = useState(true);
  const [showExclusions, setShowExclusions] = useState(false);

  if (
    (!inclusions || inclusions.length === 0) &&
    (!exclusions || exclusions.length === 0)
  )
    return null;

  return (
    <View style={styles.container}>
      {/* Inclusions */}
      {inclusions && inclusions.length > 0 && (
        <View style={[styles.section, { backgroundColor: c.card, borderColor: c.border }]}>
          <Pressable
            style={styles.sectionHeader}
            onPress={() => setShowInclusions(!showInclusions)}
          >
            <View style={styles.headerLeft}>
              <View style={[styles.iconBadge, { backgroundColor: Colors.success + "15" }]}>
                <Feather name="check-circle" size={14} color={Colors.success} />
              </View>
              <AppText variant="subtitle">What's Included</AppText>
            </View>
            <Feather
              name={showInclusions ? "chevron-up" : "chevron-down"}
              size={18}
              color={c.textTertiary}
            />
          </Pressable>
          {showInclusions && (
            <View style={styles.list}>
              {inclusions.map((item, i) => (
                <View key={i} style={styles.listItem}>
                  <Feather name="check" size={14} color={Colors.success} />
                  <AppText variant="body" color="textSecondary" style={styles.listText}>
                    {item}
                  </AppText>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Exclusions */}
      {exclusions && exclusions.length > 0 && (
        <View style={[styles.section, { backgroundColor: c.card, borderColor: c.border }]}>
          <Pressable
            style={styles.sectionHeader}
            onPress={() => setShowExclusions(!showExclusions)}
          >
            <View style={styles.headerLeft}>
              <View style={[styles.iconBadge, { backgroundColor: Colors.error + "15" }]}>
                <Feather name="x-circle" size={14} color={Colors.error} />
              </View>
              <AppText variant="subtitle">What's Not Included</AppText>
            </View>
            <Feather
              name={showExclusions ? "chevron-up" : "chevron-down"}
              size={18}
              color={c.textTertiary}
            />
          </Pressable>
          {showExclusions && (
            <View style={styles.list}>
              {exclusions.map((item, i) => (
                <View key={i} style={styles.listItem}>
                  <Feather name="x" size={14} color={Colors.error} />
                  <AppText variant="body" color="textSecondary" style={styles.listText}>
                    {item}
                  </AppText>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  section: {
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  listText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
});
