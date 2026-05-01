/**
 * ReviewsSummary — Rating overview + top reviews preview.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useGetReviewsQuery, useGetReviewStatsQuery } from "@/networking/endpoints/reviews.api";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { StyleSheet, View } from "react-native";

interface ReviewsSummaryProps {
  tourId: string;
}

export default function ReviewsSummary({ tourId }: ReviewsSummaryProps) {
  const { colors } = useTheme();
  const c = colors as TColors;

  const { data: stats } = useGetReviewStatsQuery(tourId);
  const { data: reviewsData } = useGetReviewsQuery(
    { tourId, limit: 3, offset: 0 },
    { skip: !tourId }
  );
  const reviews = reviewsData?.reviews || [];

  if (!stats || stats.totalReviews === 0) return null;

  const renderStars = (rating: number) => (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Feather
          key={star}
          name="star"
          size={12}
          color={star <= rating ? Colors.amber500 : c.border}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" style={styles.title}>
        Reviews
      </AppText>

      {/* Rating overview */}
      <View style={[styles.ratingCard, { backgroundColor: c.card, borderColor: c.border }]}>
        <View style={styles.ratingLeft}>
          <AppText variant="h2" style={{ fontSize: 36 }}>
            {stats.averageRating?.toFixed(1) || "—"}
          </AppText>
          {renderStars(Math.round(stats.averageRating || 0))}
          <AppText variant="caption" color="textSecondary">
            {stats.totalReviews} review{stats.totalReviews !== 1 ? "s" : ""}
          </AppText>
        </View>
        <View style={styles.ratingBars}>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = (stats.breakdown as any)?.[star] ?? 0;
            const pct = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
            return (
              <View key={star} style={styles.barRow}>
                <AppText variant="caption" color="textTertiary" style={{ width: 14 }}>
                  {star}
                </AppText>
                <View style={[styles.barBg, { backgroundColor: c.surface }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: Colors.amber500,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Top reviews */}
      {reviews.slice(0, 2).map((review) => (
        <View
          key={review.id}
          style={[styles.reviewCard, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <View style={styles.reviewHeader}>
            <View style={[styles.avatar, { backgroundColor: c.surface }]}>
              <AppText variant="captionMedium" color="textSecondary">
                {(review.user?.displayName || "A").charAt(0).toUpperCase()}
              </AppText>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="captionMedium" numberOfLines={1}>
                {review.user?.displayName || "Anonymous"}
              </AppText>
              {renderStars(review.rating)}
            </View>
            <AppText variant="caption" color="textTertiary">
              {new Date(review.createdAt).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })}
            </AppText>
          </View>
          {review.comment && (
            <AppText
              variant="body"
              color="textSecondary"
              numberOfLines={3}
              style={{ lineHeight: 20, fontSize: 13 }}
            >
              {review.comment}
            </AppText>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  title: {
    fontSize: 16,
  },
  ratingCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    gap: Spacing.xl,
  },
  ratingLeft: {
    alignItems: "center",
    gap: 4,
  },
  ratingBars: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  barBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  stars: {
    flexDirection: "row",
    gap: 2,
  },
  reviewCard: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    gap: Spacing.sm,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
