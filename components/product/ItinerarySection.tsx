/**
 * ItinerarySection — Day-wise timeline for ITINERARY_TRIP products.
 * Vertical timeline with day dots, images, and travel info.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { ProductTypeConfig } from "@/constants/productTypes";
import { TColors } from "@/types/theme";
import { TourItineraryDay } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface ItinerarySectionProps {
  days: TourItineraryDay[];
  config: ProductTypeConfig;
}

export default function ItinerarySection({
  days,
  config,
}: ItinerarySectionProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const [expandedDay, setExpandedDay] = useState<number | null>(0);

  if (!days || days.length === 0) return null;

  const sorted = [...days].sort((a, b) => a.dayNumber - b.dayNumber);

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.headerRow}>
        <AppText variant="subtitle" style={{ fontSize: 18 }}>
          The{" "}
          <AppText
            variant="subtitle"
            style={{ fontSize: 18, color: config.color }}
          >
            Journey
          </AppText>
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {sorted.length}-day itinerary
        </AppText>
      </View>

      {/* Timeline */}
      <View style={styles.timeline}>
        {sorted.map((day, i) => {
          const isExpanded = expandedDay === i;
          const isLast = i === sorted.length - 1;
          const firstImage = day.dayImages?.[0];

          return (
            <View key={day.id || `day-${day.dayNumber}`} style={styles.timelineItem}>
              {/* Left: dot + line */}
              <View style={styles.timelineLeft}>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: isExpanded
                        ? config.color
                        : c.textTertiary,
                    },
                  ]}
                />
                {!isLast && (
                  <View
                    style={[styles.line, { backgroundColor: c.border }]}
                  />
                )}
              </View>

              {/* Right: content */}
              <View style={styles.timelineContent}>
                <Pressable
                  onPress={() => setExpandedDay(isExpanded ? null : i)}
                  style={styles.dayHeader}
                >
                  <View style={{ flex: 1 }}>
                    <AppText
                      variant="caption"
                      style={{
                        color: config.color,
                        fontWeight: "700",
                        fontSize: 11,
                        letterSpacing: 0.5,
                      }}
                    >
                      DAY {String(day.dayNumber).padStart(2, "0")}
                    </AppText>
                    <AppText variant="subtitle" numberOfLines={isExpanded ? undefined : 1}>
                      {day.title || `Day ${day.dayNumber}`}
                    </AppText>
                  </View>
                  <Feather
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={c.textTertiary}
                  />
                </Pressable>

                {isExpanded && (
                  <View style={styles.dayBody}>
                    {/* Day image */}
                    {firstImage && (
                      <View style={styles.dayImageWrap}>
                        <Image
                          source={{ uri: firstImage.imageUrl }}
                          style={styles.dayImage}
                          contentFit="cover"
                          transition={200}
                        />
                      </View>
                    )}

                    {/* Description */}
                    {day.description && (
                      <AppText
                        variant="body"
                        color="textSecondary"
                        style={{ lineHeight: 20, fontSize: 13 }}
                      >
                        {day.description}
                      </AppText>
                    )}

                    {/* Meta badges */}
                    <View style={styles.metaRow}>
                      {day.distanceKm != null && day.distanceKm > 0 && (
                        <View style={[styles.metaBadge, { backgroundColor: c.surface }]}>
                          <Feather name="navigation" size={11} color={c.textSecondary} />
                          <AppText variant="caption" color="textSecondary">
                            {day.distanceKm} km
                          </AppText>
                        </View>
                      )}
                      {day.elevationGainM != null && day.elevationGainM > 0 && (
                        <View style={[styles.metaBadge, { backgroundColor: c.surface }]}>
                          <Feather name="trending-up" size={11} color={c.textSecondary} />
                          <AppText variant="caption" color="textSecondary">
                            {day.elevationGainM}m gain
                          </AppText>
                        </View>
                      )}
                      {day.accommodation && (
                        <View style={[styles.metaBadge, { backgroundColor: c.surface }]}>
                          <Feather name="home" size={11} color={c.textSecondary} />
                          <AppText variant="caption" color="textSecondary">
                            {day.accommodation}
                          </AppText>
                        </View>
                      )}
                      {day.mealsIncluded && day.mealsIncluded.length > 0 && (
                        <View style={[styles.metaBadge, { backgroundColor: c.surface }]}>
                          <Feather name="coffee" size={11} color={c.textSecondary} />
                          <AppText variant="caption" color="textSecondary">
                            {day.mealsIncluded.join(", ")}
                          </AppText>
                        </View>
                      )}
                    </View>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  headerRow: {
    gap: 2,
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: "row",
  },
  timelineLeft: {
    width: 24,
    alignItems: "center",
    paddingTop: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  line: {
    width: 1.5,
    flex: 1,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    paddingLeft: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  dayBody: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  dayImageWrap: {
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  dayImage: {
    width: "100%",
    height: 160,
    borderRadius: Radius.lg,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
});
