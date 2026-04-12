import AppText from "@/components/ui/AppText";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import {
  useGetTourBySlugQuery,
  useTrackViewMutation,
  useTrackClickMutation,
  useTrackShareMutation,
} from "@/networking/endpoints/tours.api";
import {
  useAddToWishlistMutation,
  useGetWishlistIdsQuery,
  useRemoveFromWishlistMutation,
} from "@/networking/endpoints/wishlist.api";
import { TColors } from "@/types/theme";
import { TourItineraryDay } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppSelector } from "@/hooks/hooks";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = 320;

type TabKey = "overview" | "itinerary" | "reviews" | "gallery";

const difficultyVariant: Record<string, "success" | "info" | "warning" | "error"> = {
  EASY: "success",
  MODERATE: "info",
  CHALLENGING: "warning",
  EXPERT: "error",
};

export default function TourDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [imageIndex, setImageIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);

  // RTK Query
  const { data: tour, isLoading } = useGetTourBySlugQuery(slug!, { skip: !slug });
  const { data: wishlistIds = [] } = useGetWishlistIdsQuery(undefined, { skip: !isAuthenticated });

  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();
  const [trackView] = useTrackViewMutation();
  const [trackClick] = useTrackClickMutation();
  const [trackShare] = useTrackShareMutation();

  const isWishlisted = useMemo(
    () => tour ? wishlistIds.includes(tour.id) : false,
    [tour, wishlistIds]
  );

  useEffect(() => {
    if (tour) trackView(tour.id);
  }, [tour?.id]);

  const handleWishlist = useCallback(async () => {
    if (!tour) return;
    if (!isAuthenticated) {
      router.push("/(auth)/login" as any);
      return;
    }
    isWishlisted ? removeFromWishlist(tour.id) : addToWishlist(tour.id);
  }, [tour, isAuthenticated, isWishlisted]);

  const handleShare = useCallback(async () => {
    if (!tour) return;
    try {
      await Share.share({
        title: tour.title,
        message: `Check out "${tour.title}" on Safarify! https://safarify.app/tours/${tour.slug}`,
        url: `https://safarify.app/tours/${tour.slug}`,
      });
      trackShare(tour.id);
    } catch {}
  }, [tour]);

  const handleWhatsApp = useCallback(() => {
    if (!tour?.whatsappNumber) return;
    const msg = encodeURIComponent(`Hi! I'm interested in "${tour.title}" tour.`);
    Linking.openURL(`https://wa.me/${tour.whatsappNumber}?text=${msg}`);
    trackClick(tour.id);
  }, [tour]);

  const handleBookingUrl = useCallback(() => {
    if (!tour?.bookingUrl) return;
    Linking.openURL(tour.bookingUrl);
    trackClick(tour.id);
  }, [tour]);

  const allImages = useMemo(() => {
    if (!tour) return [];
    return [
      ...(tour.heroImageUrl ? [{ imageUrl: tour.heroImageUrl, caption: "Hero" }] : []),
      ...(tour.images || []),
    ];
  }, [tour]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "itinerary", label: "Itinerary" },
    { key: "reviews", label: "Reviews" },
    { key: "gallery", label: "Gallery" },
  ];

  if (isLoading) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background }]}>
        <Skeleton width="100%" height={HERO_HEIGHT} radius={0} />
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <Skeleton width="80%" height={24} />
          <Skeleton width="60%" height={16} />
          <Skeleton width="100%" height={80} />
        </View>
      </View>
    );
  }

  if (!tour) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, justifyContent: "center", alignItems: "center" }]}>
        <AppText variant="h3" color="textSecondary">Tour not found</AppText>
        <Button label="Go Back" variant="ghost" onPress={() => router.back()} style={{ marginTop: Spacing.lg }} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ── Hero Carousel ── */}
        <View style={styles.heroContainer}>
          <FlatList
            horizontal
            pagingEnabled
            data={allImages}
            keyExtractor={(_, i) => `img-${i}`}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              setImageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH));
            }}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item.imageUrl }}
                style={{ width: SCREEN_WIDTH, height: HERO_HEIGHT }}
                contentFit="cover"
                transition={200}
              />
            )}
          />
          <LinearGradient
            colors={["rgba(0,0,0,0.4)", "transparent", "rgba(0,0,0,0.5)"]}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFillObject}
            pointerEvents="none"
          />

          <View style={[styles.heroOverlay, { top: insets.top + Spacing.sm }]}>
            <Pressable style={styles.iconBtn} onPress={() => router.back()}>
              <Feather name="arrow-left" size={22} color={Colors.white} />
            </Pressable>
            <View style={styles.heroActions}>
              <Pressable style={styles.iconBtn} onPress={handleWishlist}>
                <Feather name="heart" size={22} color={isWishlisted ? Colors.error : Colors.white} />
              </Pressable>
              <Pressable style={styles.iconBtn} onPress={handleShare}>
                <Feather name="share-2" size={20} color={Colors.white} />
              </Pressable>
            </View>
          </View>

          {allImages.length > 1 && (
            <View style={styles.dots}>
              {allImages.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor: i === imageIndex ? Colors.white : "rgba(255,255,255,0.5)",
                      width: i === imageIndex ? 20 : 6,
                    },
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* ── Quick Info ── */}
        <View style={styles.quickInfo}>
          <AppText variant="h2">{tour.title}</AppText>
          <View style={styles.metaRow}>
            {(tour.locationRegion || tour.locationCountry) && (
              <View style={styles.metaItem}>
                <Feather name="map-pin" size={14} color={c.textSecondary} />
                <AppText variant="body" color="textSecondary">{tour.locationRegion || tour.locationCountry}</AppText>
              </View>
            )}
            {tour.durationDays && (
              <View style={styles.metaItem}>
                <Feather name="clock" size={14} color={c.textSecondary} />
                <AppText variant="body" color="textSecondary">{tour.durationDays} Days</AppText>
              </View>
            )}
          </View>
          <View style={styles.badgeRow}>
            {tour.difficultyLevel && <Badge label={tour.difficultyLevel} variant={difficultyVariant[tour.difficultyLevel] || "default"} size="md" />}
            {tour.tourType && <Badge label={tour.tourType} variant="primary" size="md" />}
          </View>

          {tour.operator && (
            <Pressable style={[styles.operatorCard, { backgroundColor: c.surface }]}>
              <View style={styles.operatorLeft}>
                {tour.operator.logo ? (
                  <Image source={{ uri: tour.operator.logo }} style={styles.operatorLogo} contentFit="cover" />
                ) : (
                  <View style={[styles.operatorLogo, { backgroundColor: c.border }]}>
                    <Feather name="user" size={16} color={c.textTertiary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <AppText variant="subtitle" numberOfLines={1}>{tour.operator.businessName}</AppText>
                    {tour.operator.isVerified && <Feather name="check-circle" size={14} color={Colors.success} />}
                  </View>
                  {tour.operator.yearsOfExperience && (
                    <AppText variant="caption" color="textSecondary">{tour.operator.yearsOfExperience}+ years experience</AppText>
                  )}
                </View>
              </View>
            </Pressable>
          )}
        </View>

        {/* ── Tabs ── */}
        <View style={[styles.tabBar, { borderBottomColor: c.border }]}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tab, activeTab === tab.key && { borderBottomColor: c.primary, borderBottomWidth: 2 }]}
            >
              <AppText variant="captionMedium" color={activeTab === tab.key ? "primary" : "textSecondary"}>{tab.label}</AppText>
            </Pressable>
          ))}
        </View>

        {/* ── Tab content ── */}
        <View style={styles.content}>
          {activeTab === "overview" && (
            <View style={styles.tabContent}>
              {(tour.description || tour.fullDescription) && (
                <View style={styles.section}>
                  <AppText variant="h3" style={{ marginBottom: Spacing.sm }}>About this tour</AppText>
                  <AppText variant="body" color="textSecondary" numberOfLines={descExpanded ? undefined : 5}>
                    {tour.fullDescription || tour.description}
                  </AppText>
                  {(tour.fullDescription || "").length > 200 && (
                    <Pressable onPress={() => setDescExpanded(!descExpanded)}>
                      <AppText variant="captionMedium" color="primary" style={{ marginTop: 4 }}>
                        {descExpanded ? "Show less" : "Read more"}
                      </AppText>
                    </Pressable>
                  )}
                </View>
              )}
              {tour.inclusions && tour.inclusions.length > 0 && (
                <View style={styles.section}>
                  <AppText variant="h3" style={{ marginBottom: Spacing.sm }}>Inclusions</AppText>
                  {tour.inclusions.map((item, i) => (
                    <View key={i} style={styles.listItem}>
                      <Feather name="check" size={16} color={Colors.success} />
                      <AppText variant="body" color="textSecondary" style={{ flex: 1 }}>{item}</AppText>
                    </View>
                  ))}
                </View>
              )}
              {tour.exclusions && tour.exclusions.length > 0 && (
                <View style={styles.section}>
                  <AppText variant="h3" style={{ marginBottom: Spacing.sm }}>Exclusions</AppText>
                  {tour.exclusions.map((item, i) => (
                    <View key={i} style={styles.listItem}>
                      <Feather name="x" size={16} color={Colors.error} />
                      <AppText variant="body" color="textSecondary" style={{ flex: 1 }}>{item}</AppText>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {activeTab === "itinerary" && (
            <View style={styles.tabContent}>
              {!tour.itineraryDays || tour.itineraryDays.length === 0 ? (
                <AppText variant="body" color="textSecondary" align="center" style={{ paddingVertical: Spacing["3xl"] }}>
                  Itinerary not available yet.
                </AppText>
              ) : (
                tour.itineraryDays
                  .sort((a, b) => a.dayNumber - b.dayNumber)
                  .map((day, idx) => (
                    <ItineraryDayCard key={day.id || idx} day={day} isLast={idx === (tour.itineraryDays?.length || 0) - 1} />
                  ))
              )}
            </View>
          )}

          {activeTab === "reviews" && (
            <View style={styles.tabContent}>
              <AppText variant="body" color="textSecondary" align="center" style={{ paddingVertical: Spacing["3xl"] }}>
                Reviews coming soon
              </AppText>
            </View>
          )}

          {activeTab === "gallery" && (
            <View style={styles.tabContent}>
              {allImages.length === 0 ? (
                <AppText variant="body" color="textSecondary" align="center" style={{ paddingVertical: Spacing["3xl"] }}>
                  No photos available.
                </AppText>
              ) : (
                <View style={styles.gallery}>
                  {allImages.map((img, i) => (
                    <Image key={i} source={{ uri: img.imageUrl }} style={styles.galleryImage} contentFit="cover" transition={200} />
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* ── Sticky CTA Bar ── */}
      <View style={[styles.ctaBar, { paddingBottom: insets.bottom + Spacing.sm, backgroundColor: c.card, borderTopColor: c.border }]}>
        <View style={styles.ctaLeft}>
          {tour.priceFrom !== undefined && tour.priceFrom > 0 && (
            <>
              <AppText variant="caption" color="textSecondary">From</AppText>
              <AppText variant="h2" color="primary">₹{tour.priceFrom.toLocaleString("en-IN")}</AppText>
            </>
          )}
        </View>
        <View style={styles.ctaButtons}>
          {tour.whatsappNumber && (
            <Pressable style={styles.whatsappBtn} onPress={handleWhatsApp}>
              <Feather name="message-circle" size={20} color={Colors.white} />
            </Pressable>
          )}
          <Button
            label={tour.bookingUrl ? "Book Now" : "Enquire"}
            variant="primary"
            size="md"
            onPress={tour.bookingUrl ? handleBookingUrl : handleWhatsApp}
          />
        </View>
      </View>
    </View>
  );
}

// ─── Itinerary Day Card ──────────────────────────────────────

function ItineraryDayCard({ day, isLast }: { day: TourItineraryDay; isLast: boolean }) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineLeft}>
        <View style={[styles.timelineDot, { backgroundColor: c.primary }]} />
        {!isLast && <View style={[styles.timelineLine, { backgroundColor: c.border }]} />}
      </View>
      <Pressable style={[styles.dayCard, { backgroundColor: c.surface }]} onPress={() => setExpanded(!expanded)}>
        <View style={styles.dayHeader}>
          <Badge label={`Day ${day.dayNumber}`} variant="primary" />
          <AppText variant="subtitle" numberOfLines={expanded ? undefined : 1} style={{ flex: 1 }}>
            {day.title || `Day ${day.dayNumber}`}
          </AppText>
          <Feather name={expanded ? "chevron-up" : "chevron-down"} size={18} color={c.textTertiary} />
        </View>
        {expanded && (
          <View style={styles.dayBody}>
            {day.description && <AppText variant="body" color="textSecondary">{day.description}</AppText>}
            {day.distanceKm && (
              <View style={styles.dayMeta}>
                <Feather name="navigation" size={14} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">{day.distanceKm} km</AppText>
              </View>
            )}
            {day.elevationGainM && (
              <View style={styles.dayMeta}>
                <Feather name="trending-up" size={14} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">{day.elevationGainM}m elevation gain</AppText>
              </View>
            )}
            {day.accommodation && (
              <View style={styles.dayMeta}>
                <Feather name="home" size={14} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">{day.accommodation}</AppText>
              </View>
            )}
            {day.mealsIncluded && day.mealsIncluded.length > 0 && (
              <View style={styles.dayMeta}>
                <Feather name="coffee" size={14} color={c.textTertiary} />
                <AppText variant="caption" color="textSecondary">{day.mealsIncluded.join(", ")}</AppText>
              </View>
            )}
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  heroContainer: { height: HERO_HEIGHT, position: "relative" },
  heroOverlay: { position: "absolute", left: Spacing.lg, right: Spacing.lg, flexDirection: "row", justifyContent: "space-between" },
  heroActions: { flexDirection: "row", gap: Spacing.sm },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
  dots: { position: "absolute", bottom: Spacing.md, alignSelf: "center", flexDirection: "row", gap: 4, alignItems: "center" },
  dot: { height: 6, borderRadius: 3 },
  quickInfo: { padding: Spacing.lg, gap: Spacing.sm },
  metaRow: { flexDirection: "row", gap: Spacing.lg, flexWrap: "wrap" },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  badgeRow: { flexDirection: "row", gap: Spacing.sm },
  operatorCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: Spacing.md, borderRadius: Radius.md, marginTop: Spacing.sm },
  operatorLeft: { flexDirection: "row", alignItems: "center", gap: Spacing.md, flex: 1 },
  operatorLogo: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  tabBar: { flexDirection: "row", borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: "center", paddingVertical: Spacing.md },
  content: {},
  tabContent: { padding: Spacing.lg },
  section: { marginBottom: Spacing.xl },
  listItem: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm, marginBottom: Spacing.sm },
  gallery: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xs },
  galleryImage: { width: (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.xs * 2) / 3, height: (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.xs * 2) / 3, borderRadius: Radius.sm },
  timelineItem: { flexDirection: "row" },
  timelineLeft: { width: 24, alignItems: "center" },
  timelineDot: { width: 12, height: 12, borderRadius: 6, marginTop: 14 },
  timelineLine: { width: 2, flex: 1, marginTop: 4 },
  dayCard: { flex: 1, borderRadius: Radius.md, padding: Spacing.md, marginLeft: Spacing.sm, marginBottom: Spacing.md },
  dayHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  dayBody: { marginTop: Spacing.sm, gap: Spacing.sm },
  dayMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  ctaBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1, ...Shadows.lg },
  ctaLeft: { gap: 0 },
  ctaButtons: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  whatsappBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#25D366", alignItems: "center", justifyContent: "center" },
});
