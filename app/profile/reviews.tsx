import AppText from "@/components/ui/AppText";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { Radius, Spacing } from "@/constants/Theme";
import { useGetMyReviewsQuery } from "@/networking/endpoints/reviews.api";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Feather
          key={star}
          name="star"
          size={14}
          color={star <= rating ? "#F59E0B" : "#D1D5DB"}
        />
      ))}
    </View>
  );
}

export default function MyReviewsScreen() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: reviews = [], isLoading, isFetching, refetch } = useGetMyReviewsQuery();

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={24} color={c.text} />
        </Pressable>
        <AppText variant="h3">My Reviews</AppText>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} width="100%" height={100} />
          ))}
        </View>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Feather name="star" size={48} color={c.textTertiary} />}
          title="No reviews yet"
          subtitle="After you experience a tour, share your thoughts here."
          actionLabel="Explore Tours"
          onAction={() => router.push("/(tabs)/explore" as any)}
        />
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={c.primary}
            />
          }
          renderItem={({ item }) => (
            <Card flat style={{ ...styles.reviewCard, borderColor: c.border }}>
              <View style={styles.reviewHeader}>
                <StarRating rating={item.rating} />
                <AppText variant="caption" color="textTertiary">
                  {new Date(item.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </AppText>
              </View>
              {item.title && (
                <AppText variant="subtitle" style={{ marginTop: 4 }}>
                  {item.title}
                </AppText>
              )}
              {item.comment && (
                <AppText variant="body" color="textSecondary" style={{ marginTop: 4 }}>
                  {item.comment}
                </AppText>
              )}
              {item.operatorReply && (
                <View style={[styles.replyBox, { backgroundColor: c.surface }]}>
                  <AppText variant="captionMedium">Operator Reply</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {item.operatorReply}
                  </AppText>
                </View>
              )}
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  list: { padding: Spacing.lg, gap: Spacing.md },
  reviewCard: {
    padding: Spacing.lg,
    borderWidth: 1,
    borderRadius: Radius.lg,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  replyBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    gap: 4,
  },
});
