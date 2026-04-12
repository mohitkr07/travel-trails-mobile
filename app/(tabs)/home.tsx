import CategoryChips from "@/components/home/CategoryChips";
import FeaturedTourCard from "@/components/home/FeaturedTourCard";
import SectionHeader from "@/components/home/SectionHeader";
import TourCard from "@/components/home/TourCard";
import AppText from "@/components/ui/AppText";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useDiscoverToursQuery, useGetCategoriesQuery } from "@/networking/endpoints/tours.api";
import {
  useAddToWishlistMutation,
  useGetWishlistIdsQuery,
  useRemoveFromWishlistMutation,
} from "@/networking/endpoints/wishlist.api";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppSelector } from "@/hooks/hooks";

export default function Home() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  const [selectedCategory, setSelectedCategory] = useState<string>();

  // ── RTK Query hooks ──
  const recommended = useDiscoverToursQuery({
    mode: "recommended",
    limit: 8,
    categorySlug: selectedCategory,
  });
  const trending = useDiscoverToursQuery({ mode: "trending", limit: 6 });
  const newTours = useDiscoverToursQuery({ mode: "new", limit: 8 });
  const categories = useGetCategoriesQuery();
  const wishlistIds = useGetWishlistIdsQuery(undefined, { skip: !isAuthenticated });

  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const wishSet = useMemo(
    () => new Set(wishlistIds.data || []),
    [wishlistIds.data]
  );

  const isLoading = recommended.isLoading || trending.isLoading || newTours.isLoading;

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      recommended.refetch(),
      trending.refetch(),
      newTours.refetch(),
      categories.refetch(),
      ...(isAuthenticated ? [wishlistIds.refetch()] : []),
    ]);
  }, [isAuthenticated]);

  const handleWishlistToggle = useCallback(
    async (tourId: string) => {
      if (!isAuthenticated) {
        router.push("/(auth)/login" as any);
        return;
      }
      if (wishSet.has(tourId)) {
        removeFromWishlist(tourId);
      } else {
        addToWishlist(tourId);
      }
    },
    [isAuthenticated, wishSet, addToWishlist, removeFromWishlist]
  );

  const topCategories = useMemo(
    () => (categories.data || []).filter((cat) => !cat.parentId),
    [categories.data]
  );

  const recommendedTours = useMemo(
    () => (recommended.data || []).map((r) => r.tour),
    [recommended.data]
  );
  const trendingTours = useMemo(
    () => (trending.data || []).map((r) => r.tour),
    [trending.data]
  );
  const newToursList = useMemo(
    () => (newTours.data || []).map((r) => r.tour),
    [newTours.data]
  );

  const renderSkeletons = (count: number) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.hList}
    >
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </ScrollView>
  );

  const renderTourList = (tours: typeof recommendedTours, width?: number) => (
    <FlatList
      horizontal
      data={tours}
      keyExtractor={(t) => t.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.hList}
      renderItem={({ item }) => (
        <TourCard
          tour={item}
          width={width}
          isWishlisted={wishSet.has(item.id)}
          onWishlistToggle={handleWishlistToggle}
        />
      )}
    />
  );

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={
              recommended.isFetching && !recommended.isLoading
            }
            onRefresh={handleRefresh}
            tintColor={c.primary}
          />
        }
      >
        {/* ── Header ── */}
        <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
          <View>
            <AppText variant="caption" color="textSecondary">
              Discover Adventures
            </AppText>
            <AppText variant="h2">Safarify</AppText>
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/explore" as any)}
            style={[styles.searchPill, { backgroundColor: c.surface, borderColor: c.border }]}
          >
            <Feather name="search" size={16} color={c.textTertiary} />
            <AppText variant="body" color="textTertiary">
              Search tours...
            </AppText>
          </Pressable>
        </View>

        {/* ── Categories ── */}
        <View style={{ marginTop: Spacing.lg }}>
          <CategoryChips
            categories={topCategories}
            selectedSlug={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </View>

        {/* ── Recommended ── */}
        <View style={styles.section}>
          <SectionHeader
            icon="star"
            iconColor={Colors.blue600}
            title="Recommended for You"
            onViewAll={() => router.push("/explore?mode=recommended" as any)}
          />
          {isLoading ? renderSkeletons(4) : renderTourList(recommendedTours)}
        </View>

        {/* ── Trending ── */}
        <View style={[styles.section, { backgroundColor: c.surface }]}>
          <SectionHeader
            icon="trending-up"
            iconColor="#F97316"
            title="Trending Now"
            onViewAll={() => router.push("/explore?mode=trending" as any)}
          />
          {isLoading ? (
            renderSkeletons(3)
          ) : (
            <FlatList
              horizontal
              data={trendingTours}
              keyExtractor={(t) => t.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              renderItem={({ item }) => (
                <FeaturedTourCard
                  tour={item}
                  width={300}
                  isWishlisted={wishSet.has(item.id)}
                  onWishlistToggle={handleWishlistToggle}
                />
              )}
            />
          )}
        </View>

        {/* ── New & Noteworthy ── */}
        <View style={styles.section}>
          <SectionHeader
            icon="zap"
            iconColor="#8B5CF6"
            title="New & Noteworthy"
            onViewAll={() => router.push("/explore?mode=new" as any)}
          />
          {isLoading ? renderSkeletons(4) : renderTourList(newToursList)}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  searchPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    height: 44,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  section: {
    paddingVertical: Spacing["2xl"],
  },
  hList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
});
