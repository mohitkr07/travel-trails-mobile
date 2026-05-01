import AppText from "@/components/ui/AppText";
import EmptyState from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useDiscoverToursQuery } from "@/networking/endpoints/tours.api";
import {
  useAddToWishlistMutation,
  useGetWishlistIdsQuery,
  useRemoveFromWishlistMutation,
} from "@/networking/endpoints/wishlist.api";
import { TColors } from "@/types/theme";
import { DiscoverMode, Tour } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Keyboard,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { addRecentSearch, clearRecentSearches } from "@/redux/slices/persistedSlice";
import { useResponsive } from "@/hooks/useResponsive";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const modes: {
  key: DiscoverMode;
  label: string;
  emoji: string;
}[] = [
  { key: "recommended", label: "For You", emoji: "✨" },
  { key: "popular", label: "Popular", emoji: "🔥" },
  { key: "trending", label: "Trending", emoji: "📈" },
  { key: "new", label: "New", emoji: "⚡" },
];

// ── Photo-forward Explore Card ──────────────────────────────────
function ExploreCard({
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
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      style={[styles.card, { width }, animStyle]}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 15, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 15, stiffness: 300 }); }}
      onPress={() => router.push(`/tour/${tour.slug}` as any)}
    >
      {/* Photo with overlaid title */}
      <View style={[styles.cardImage, { backgroundColor: c.border }]}>
        <Image
          source={{ uri: tour.heroImageUrl }}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          transition={200}
          placeholder={{ blurhash: "LKN]Rv%2Tw=w]~RBVZRi};RPxuwH" }}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.65)"]}
          style={[StyleSheet.absoluteFillObject, { top: "40%" }]}
        />

        {/* Wishlist */}
        <Pressable
          style={styles.cardHeart}
          onPress={() => onWishlistToggle(tour.id)}
          hitSlop={8}
        >
          <Feather name="heart" size={14} color={isWishlisted ? Colors.error : Colors.white} />
        </Pressable>

        {/* Title on image */}
        <View style={styles.cardTitleWrap}>
          <AppText
            variant="captionMedium"
            style={{ color: Colors.white, fontSize: 13 }}
            numberOfLines={2}
          >
            {tour.title}
          </AppText>
        </View>
      </View>

      {/* Info below image */}
      <View style={[styles.cardInfo, { backgroundColor: c.card }]}>
        {(tour.locationRegion || tour.locationCountry) && (
          <View style={styles.cardRow}>
            <Feather name="map-pin" size={11} color={c.textTertiary} />
            <AppText variant="caption" color="textSecondary" numberOfLines={1} style={{ flex: 1 }}>
              {tour.locationRegion || tour.locationCountry}
            </AppText>
          </View>
        )}
        <View style={styles.cardMeta}>
          {tour.durationDays && (
            <View style={styles.cardRow}>
              <Feather name="clock" size={10} color={c.textTertiary} />
              <AppText variant="caption" color="textSecondary" style={{ fontSize: 11 }}>
                {tour.durationDays}D{tour.durationDays > 1 ? `/${tour.durationDays - 1}N` : ""}
              </AppText>
            </View>
          )}
          {tour.priceFrom !== undefined && tour.priceFrom > 0 && (
            <AppText variant="captionMedium" color="primary" style={{ fontSize: 12 }}>
              ₹{tour.priceFrom.toLocaleString("en-IN")}
            </AppText>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
}

// ── Main Explore Screen ──────────────────────────────────────────
export default function Explore() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const recentSearches = useAppSelector((s) => s.persisted.recentSearches || []);
  const dispatch = useAppDispatch();
  const r = useResponsive();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [mode, setMode] = useState<DiscoverMode>(
    (params.mode as DiscoverMode) || "recommended"
  );

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (params.mode) setMode(params.mode as DiscoverMode);
  }, [params.mode]);

  const { data: results = [], isLoading, isFetching, refetch } = useDiscoverToursQuery({
    mode,
    q: debouncedQuery || undefined,
    limit: 20,
  });

  const { data: wishlistIds = [] } = useGetWishlistIdsQuery(undefined, { skip: !isAuthenticated });
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const tours = useMemo(() => results.map((r) => r.tour), [results]);
  const wishSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const handleWishlistToggle = useCallback(
    (tourId: string) => {
      if (!isAuthenticated) {
        router.push("/(auth)/login" as any);
        return;
      }
      wishSet.has(tourId) ? removeFromWishlist(tourId) : addToWishlist(tourId);
    },
    [isAuthenticated, wishSet]
  );

  // Responsive grid — pair tours into rows
  const cols = r.gridColumns;
  const cardW = r.cardWidth;
  const chunkedRows = useMemo(() => {
    const rows: (Tour | null)[][] = [];
    for (let i = 0; i < tours.length; i += cols) {
      const row: (Tour | null)[] = [];
      for (let j = 0; j < cols; j++) {
        row.push(tours[i + j] ?? null);
      }
      rows.push(row);
    }
    return rows;
  }, [tours, cols]);

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm, paddingHorizontal: r.hPad }]}>
        <AppText variant="h2">Explore</AppText>

        {/* Search bar */}
        <View style={[styles.searchBar, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Feather name="search" size={16} color={c.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: c.text }]}
            placeholder="Search destinations, activities..."
            placeholderTextColor={c.textTertiary}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => {
              Keyboard.dismiss();
              if (query.trim()) dispatch(addRecentSearch(query.trim()));
            }}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <View style={[styles.clearBtn, { backgroundColor: c.border }]}>
                <Feather name="x" size={12} color={c.textSecondary} />
              </View>
            </Pressable>
          )}
        </View>

        {/* Mode chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {modes.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => setMode(m.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: mode === m.key ? c.primary : c.surface,
                  borderColor: mode === m.key ? c.primary : c.border,
                },
              ]}
            >
              <AppText variant="caption" style={{ fontSize: 13 }}>{m.emoji}</AppText>
              <AppText
                variant="captionMedium"
                style={{ color: mode === m.key ? Colors.white : c.text }}
              >
                {m.label}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* ── Recent searches ── */}
      {query.length === 0 && recentSearches.length > 0 && (
        <View style={[styles.recentSection, { borderBottomColor: c.border, paddingHorizontal: r.hPad }]}>
          <View style={styles.recentHeader}>
            <AppText variant="label" color="textTertiary">RECENT</AppText>
            <Pressable onPress={() => dispatch(clearRecentSearches())} hitSlop={8}>
              <AppText variant="caption" color="primary">Clear</AppText>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm }}>
            {recentSearches.map((term) => (
              <Pressable
                key={term}
                style={[styles.recentChip, { backgroundColor: c.surface, borderColor: c.border }]}
                onPress={() => setQuery(term)}
              >
                <Feather name="clock" size={11} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">{term}</AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── Content ── */}
      {isLoading ? (
        <ScrollView
          contentContainerStyle={[styles.grid, { paddingHorizontal: r.hPad, gap: r.cardGap }]}
          showsVerticalScrollIndicator={false}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} style={{ width: cardW }} />
          ))}
        </ScrollView>
      ) : tours.length === 0 ? (
        <EmptyState
          icon={<Feather name="search" size={48} color={c.textTertiary} />}
          title="No tours found"
          subtitle="Try a different search or category."
        />
      ) : (
        <FlatList
          data={chunkedRows}
          keyExtractor={(_, i) => `row-${i}`}
          contentContainerStyle={{ paddingHorizontal: r.hPad, paddingTop: Spacing.lg, paddingBottom: r.tabBarPadding }}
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
              {row.map((tour, i) =>
                tour ? (
                  <ExploreCard
                    key={tour.id}
                    tour={tour}
                    width={cardW}
                    isWishlisted={wishSet.has(tour.id)}
                    onWishlistToggle={handleWishlistToggle}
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
    paddingBottom: Spacing.md,
    gap: Spacing.md,
    zIndex: 10,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    height: 46,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14 },
  clearBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  chipRow: { gap: Spacing.sm },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  recentSection: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    gap: Spacing.sm,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  grid: {
    paddingTop: Spacing.lg,
    paddingBottom: 100,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  row: {
    flexDirection: "row",
  },
  // Card styles
  card: {
    borderRadius: Radius.lg,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: {
    height: 140,
    position: "relative",
  },
  cardHeart: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitleWrap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  cardInfo: {
    padding: Spacing.sm,
    gap: 4,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});