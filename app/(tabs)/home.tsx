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
import { useGetProfileQuery } from "@/networking/endpoints/profile.api";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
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
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { addRecentSearch } from "@/redux/slices/persistedSlice";
import { useResponsive } from "@/hooks/useResponsive";
import Animated, { FadeInUp } from "react-native-reanimated";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";

// ─── Time-of-day greeting ──────────────────────────────────────
function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const recentlyViewed = useAppSelector((s) => s.persisted.recentlyViewed);
  const r = useResponsive();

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
  const { data: profile } = useGetProfileQuery(undefined, { skip: !isAuthenticated });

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

  // First tour from recommended for the hero card
  const heroTour = recommendedTours[0];
  const restRecommended = recommendedTours.slice(1);

  // ── Responsive popular grid ──
  const popularColumns = r.isTablet ? (r.isLandscape ? 4 : 3) : 2;
  const popularCardWidth =
    (r.width - r.hPad * 2 - r.cardGap * (popularColumns - 1)) / popularColumns;

  const renderSkeletons = (count: number) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: r.hPad, gap: r.cardGap }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </ScrollView>
  );

  const userName = profile?.name?.split(" ")[0] || "Traveler";

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: r.tabBarPadding }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={recommended.isFetching && !recommended.isLoading}
            onRefresh={handleRefresh}
            tintColor={c.primary}
          />
        }
      >
        {/* ── Header with greeting ── */}
        <View style={[styles.header, { paddingTop: insets.top + Spacing.md, paddingHorizontal: r.hPad }]}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" color="textSecondary">
              {getGreeting()},
            </AppText>
            <AppText variant="h2">{isAuthenticated ? userName : "Explorer"}</AppText>
          </View>
          <Pressable
            style={[styles.notifBtn, { backgroundColor: c.surface }]}
            onPress={() => router.push("/(tabs)/profile" as any)}
          >
            {profile?.profilePic ? (
              <Image
                source={{ uri: profile.profilePic }}
                style={{ width: 36, height: 36, borderRadius: 18 }}
                contentFit="cover"
              />
            ) : (
              <Feather name="user" size={18} color={c.textTertiary} />
            )}
          </Pressable>
        </View>

        {/* ── Search bar ── */}
        <Pressable
          onPress={() => router.push("/(tabs)/explore" as any)}
          style={[styles.searchBar, { backgroundColor: c.surface, borderColor: c.border, marginHorizontal: r.hPad }]}
        >
          <Feather name="search" size={18} color={c.textTertiary} />
          <AppText variant="body" color="textTertiary" style={{ flex: 1 }}>
            Where do you want to go?
          </AppText>
          <View style={[styles.filterIcon, { backgroundColor: c.card, borderColor: c.border }]}>
            <Feather name="sliders" size={14} color={c.textSecondary} />
          </View>
        </Pressable>

        {/* ── Categories ── */}
        <View style={{ marginTop: Spacing.lg }}>
          <CategoryChips
            categories={topCategories}
            selectedSlug={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </View>

        {/* ── Featured hero card ── */}
        {!isLoading && heroTour && (
          <Animated.View entering={FadeInUp.delay(100).springify().damping(14)} style={{ paddingHorizontal: r.hPad, marginTop: Spacing.xl }}>
            <HeroCard
              tour={heroTour}
              width={r.width - r.hPad * 2}
              isWishlisted={wishSet.has(heroTour.id)}
              onWishlistToggle={handleWishlistToggle}
            />
          </Animated.View>
        )}
        {isLoading && (
          <View style={{ paddingHorizontal: r.hPad, marginTop: Spacing.xl }}>
            <SkeletonCard style={{ width: "100%", height: 200 }} />
          </View>
        )}

        {/* ── Popular Near You (grid) ── */}
        <Animated.View entering={FadeInUp.delay(200).springify().damping(14)} style={styles.section}>
          <SectionHeader
            icon="star"
            iconColor={Colors.blue600}
            title="Popular Near You"
            onViewAll={() => router.push("/explore?mode=recommended" as any)}
          />
          {isLoading ? (
            renderSkeletons(4)
          ) : (
            <View style={[styles.popularGrid, { paddingHorizontal: r.hPad, gap: r.cardGap }]}>
              {restRecommended.slice(0, r.isTablet ? 6 : 4).map((tour) => (
                <TourCard
                  key={tour.id}
                  tour={tour}
                  width={popularCardWidth}
                  isWishlisted={wishSet.has(tour.id)}
                  onWishlistToggle={handleWishlistToggle}
                />
              ))}
            </View>
          )}
        </Animated.View>

        {/* ── Recently Viewed ── */}
        {recentlyViewed.length > 0 && (
          <Animated.View entering={FadeInUp.delay(300).springify().damping(14)} style={styles.section}>
            <SectionHeader
              icon="eye"
              iconColor="#6366F1"
              title="Recently Viewed"
            />
            <FlatList
              horizontal
              data={recentlyViewed.slice(0, 8)}
              keyExtractor={(slug) => slug}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: r.hPad, gap: Spacing.sm }}
              renderItem={({ item: slug }) => (
                <Pressable
                  style={[styles.recentChip, { backgroundColor: c.surface, borderColor: c.border }]}
                  onPress={() => router.push(`/tour/${slug}` as any)}
                >
                  <Feather name="compass" size={14} color={c.primary} />
                  <AppText variant="captionMedium" numberOfLines={1}>
                    {slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </AppText>
                </Pressable>
              )}
            />
          </Animated.View>
        )}

        {/* ── Trending ── */}
        <Animated.View
          entering={FadeInUp.delay(400).springify().damping(14)}
          style={[styles.section, { backgroundColor: c.surface, paddingVertical: Spacing["2xl"] }]}
        >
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
              contentContainerStyle={{ paddingHorizontal: r.hPad, gap: r.cardGap }}
              renderItem={({ item }) => (
                <FeaturedTourCard
                  tour={item}
                  width={r.isTablet ? 360 : 300}
                  isWishlisted={wishSet.has(item.id)}
                  onWishlistToggle={handleWishlistToggle}
                />
              )}
            />
          )}
        </Animated.View>

        {/* ── New & Noteworthy ── */}
        <Animated.View entering={FadeInUp.delay(500).springify().damping(14)} style={styles.section}>
          <SectionHeader
            icon="zap"
            iconColor="#8B5CF6"
            title="New & Noteworthy"
            onViewAll={() => router.push("/explore?mode=new" as any)}
          />
          {isLoading ? (
            renderSkeletons(4)
          ) : (
            <FlatList
              horizontal
              data={newToursList}
              keyExtractor={(t) => t.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: r.hPad, gap: r.cardGap }}
              renderItem={({ item }) => (
                <TourCard
                  tour={item}
                  width={r.isTablet ? 240 : 200}
                  isWishlisted={wishSet.has(item.id)}
                  onWishlistToggle={handleWishlistToggle}
                />
              )}
            />
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Hero Card (full-width featured) ──────────────────────────────────────
function HeroCard({
  tour,
  width,
  isWishlisted,
  onWishlistToggle,
}: {
  tour: Tour;
  width: number;
  isWishlisted: boolean;
  onWishlistToggle: (id: string) => void;
}) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();

  return (
    <Pressable
      style={[styles.heroCard, { width }]}
      onPress={() => router.push(`/tour/${tour.slug}` as any)}
    >
      <Image
        source={{ uri: tour.heroImageUrl }}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        transition={200}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.7)"]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Verified operator pill */}
      {tour.operator?.isVerified && (
        <View style={styles.verifiedPill}>
          <Feather name="check-circle" size={10} color={Colors.white} />
          <AppText variant="caption" style={{ color: Colors.white, fontSize: 10, fontWeight: "600" }}>
            Verified operator
          </AppText>
        </View>
      )}

      {/* Wishlist */}
      <Pressable
        style={styles.heroWishBtn}
        onPress={() => onWishlistToggle(tour.id)}
        hitSlop={8}
      >
        <Feather name="heart" size={18} color={isWishlisted ? Colors.error : Colors.white} />
      </Pressable>

      {/* Content */}
      <View style={styles.heroContent}>
        <AppText variant="h3" style={{ color: Colors.white }} numberOfLines={2}>
          {tour.title}
        </AppText>
        <View style={styles.heroMeta}>
          {tour.durationDays && (
            <AppText variant="caption" style={{ color: "rgba(255,255,255,0.85)" }}>
              {tour.durationDays} Days
            </AppText>
          )}
          {tour.durationDays && tour.priceFrom && (
            <AppText variant="caption" style={{ color: "rgba(255,255,255,0.5)" }}>•</AppText>
          )}
          {tour.priceFrom !== undefined && tour.priceFrom > 0 && (
            <AppText variant="captionMedium" style={{ color: Colors.white }}>
              ₹{tour.priceFrom.toLocaleString("en-IN")}/person
            </AppText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    height: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    marginTop: Spacing.lg,
  },
  filterIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    paddingVertical: Spacing.xl,
  },
  popularGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  recentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    maxWidth: 200,
  },
  // Hero card
  heroCard: {
    height: 200,
    borderRadius: Radius.xl,
    overflow: "hidden",
    position: "relative",
  },
  verifiedPill: {
    position: "absolute",
    top: Spacing.md,
    left: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(16, 185, 129, 0.85)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  heroWishBtn: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    gap: 4,
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
