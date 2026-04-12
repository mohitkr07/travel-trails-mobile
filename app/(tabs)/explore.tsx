import TourCard from "@/components/home/TourCard";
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
import { DiscoverMode } from "@/types/tour";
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
import { useAppSelector } from "@/hooks/hooks";

const modes: { key: DiscoverMode; label: string; icon: React.ComponentProps<typeof Feather>["name"] }[] = [
  { key: "recommended", label: "Recommended", icon: "star" },
  { key: "popular", label: "Popular", icon: "award" },
  { key: "trending", label: "Trending", icon: "trending-up" },
  { key: "new", label: "New", icon: "zap" },
];

export default function Explore() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; q?: string }>();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  const [query, setQuery] = useState(params.q || "");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [mode, setMode] = useState<DiscoverMode>(
    (params.mode as DiscoverMode) || "recommended"
  );

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(timer);
  }, [query]);

  // RTK Query
  const {
    data: results = [],
    isLoading,
    isFetching,
    refetch,
  } = useDiscoverToursQuery({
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

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <AppText variant="h1">Explore</AppText>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Feather name="search" size={18} color={c.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: c.text }]}
            placeholder="Search tours, destinations..."
            placeholderTextColor={c.textTertiary}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Feather name="x" size={18} color={c.textTertiary} />
            </Pressable>
          )}
        </View>

        {/* Mode tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modeRow}>
          {modes.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => setMode(m.key)}
              style={[
                styles.modeChip,
                {
                  backgroundColor: mode === m.key ? c.primary : "transparent",
                  borderColor: mode === m.key ? c.primary : c.border,
                },
              ]}
            >
              <Feather name={m.icon} size={14} color={mode === m.key ? Colors.white : c.textSecondary} />
              <AppText variant="captionMedium" style={{ color: mode === m.key ? Colors.white : c.text }}>
                {m.label}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      {isLoading ? (
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} style={{ width: "48%" }} />
          ))}
        </View>
      ) : tours.length === 0 ? (
        <EmptyState
          icon={<Feather name="search" size={48} color={c.textTertiary} />}
          title="No tours found"
          subtitle="Try a different search or browse another category."
        />
      ) : (
        <FlatList
          data={tours}
          keyExtractor={(t) => t.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={c.primary}
            />
          }
          renderItem={({ item }) => (
            <View style={{ width: "48%" }}>
              <TourCard
                tour={item}
                width={undefined}
                isWishlisted={wishSet.has(item.id)}
                onWishlistToggle={handleWishlistToggle}
              />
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
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.md,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    height: 44,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 15 },
  modeRow: { gap: Spacing.sm },
  modeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  gridContent: { paddingHorizontal: Spacing.lg, paddingBottom: 100 },
  gridRow: { justifyContent: "space-between", marginBottom: Spacing.md },
});