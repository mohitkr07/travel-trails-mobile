import TourCard from "@/components/home/TourCard";
import AppText from "@/components/ui/AppText";
import EmptyState from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { Spacing } from "@/constants/Theme";
import {
  useGetWishlistQuery,
  useRemoveFromWishlistMutation,
} from "@/networking/endpoints/wishlist.api";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppSelector } from "@/hooks/hooks";
import { useResponsive } from "@/hooks/useResponsive";

export default function WishlistTab() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const r = useResponsive();

  const { data, isLoading, isFetching, refetch } = useGetWishlistQuery(undefined, {
    skip: !isAuthenticated,
  });
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const items = data?.items || [];

  const handleRemove = useCallback(
    (tourId: string) => {
      removeFromWishlist(tourId);
    },
    [removeFromWishlist]
  );

  // ── Responsive grid: pair tours into rows ──
  const cols = r.gridColumns;
  const cardW = r.cardWidth;
  const pairedRows = useMemo(() => {
    const rows: (typeof items[0] | null)[][] = [];
    for (let i = 0; i < items.length; i += cols) {
      const row: (typeof items[0] | null)[] = [];
      for (let j = 0; j < cols; j++) {
        row.push(items[i + j] ?? null);
      }
      rows.push(row);
    }
    return rows;
  }, [items, cols]);

  if (!isAuthenticated) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top }]}>
        <EmptyState
          icon={<Feather name="heart" size={48} color={c.textTertiary} />}
          title="Sign in to view your wishlist"
          subtitle="Save tours you love and come back to them anytime."
          actionLabel="Sign In"
          onAction={() => router.push("/(auth)/login" as any)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm, paddingHorizontal: r.hPad }]}>
        <AppText variant="h2">Wishlist</AppText>
        <AppText variant="caption" color="textSecondary">
          {items.length} saved {items.length === 1 ? "tour" : "tours"}
        </AppText>
      </View>

      {isLoading ? (
        <View style={[styles.grid, { paddingHorizontal: r.hPad, gap: r.cardGap }]}>
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} style={{ width: cardW }} />
          ))}
        </View>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Feather name="heart" size={48} color={c.textTertiary} />}
          title="Your wishlist is empty"
          subtitle="Start exploring tours and save the ones you love!"
          actionLabel="Explore Tours"
          onAction={() => router.push("/(tabs)/explore" as any)}
        />
      ) : (
        <FlatList
          data={pairedRows}
          keyExtractor={(_, i) => `row-${i}`}
          contentContainerStyle={{ paddingHorizontal: r.hPad, paddingBottom: r.tabBarPadding }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={c.primary}
            />
          }
          ItemSeparatorComponent={() => <View style={{ height: r.cardGap }} />}
          renderItem={({ item: row }) => (
            <View style={[styles.row, { gap: r.cardGap }]}>
              {row.map((wishItem, i) =>
                wishItem ? (
                  <TourCard
                    key={wishItem.id}
                    tour={wishItem.tour}
                    width={cardW}
                    isWishlisted={true}
                    onWishlistToggle={() => handleRemove(wishItem.tourId)}
                  />
                ) : (
                  <View key={`empty-${i}`} style={{ width: cardW }} />
                )
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingBottom: Spacing.lg,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  row: {
    flexDirection: "row",
  },
});
