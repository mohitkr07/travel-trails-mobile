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
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppSelector } from "@/hooks/hooks";

export default function WishlistTab() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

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
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <AppText variant="h1">Wishlist</AppText>
        <AppText variant="caption" color="textSecondary">
          {items.length} saved {items.length === 1 ? "tour" : "tours"}
        </AppText>
      </View>

      {isLoading ? (
        <View style={styles.grid}>
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} style={{ width: "100%" }} />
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
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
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
            <TourCard
              tour={item.tour}
              width={undefined}
              isWishlisted={true}
              onWishlistToggle={() => handleRemove(item.tourId)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  row: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  grid: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
});
