/**
 * HeroSection — Immersive full-bleed hero with parallax carousel,
 * floating nav buttons, content overlay, and quick info strip.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useResponsive } from "@/hooks/useResponsive";
import { ProductTypeConfig, QuickFact } from "@/constants/productTypes";
import { TColors } from "@/types/theme";
import { Tour, TourImage } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type FeatherName = React.ComponentProps<typeof Feather>["name"];

interface HeroSectionProps {
  tour: Tour;
  config: ProductTypeConfig;
  quickFacts: QuickFact[];
  scrollY: SharedValue<number>;
  isWishlisted: boolean;
  onBack: () => void;
  onShare: () => void;
  onWishlistToggle: () => void;
}

export default function HeroSection({
  tour,
  config,
  quickFacts,
  scrollY,
  isWishlisted,
  onBack,
  onShare,
  onWishlistToggle,
}: HeroSectionProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const r = useResponsive();
  const [imageIndex, setImageIndex] = useState(0);

  const HERO_H = r.isTablet ? 450 : r.isSmall ? 340 : 400;

  // Build image list
  const allImages: TourImage[] = [
    ...(tour.heroImageUrl
      ? [{ imageUrl: tour.heroImageUrl, displayOrder: 0 }]
      : []),
    ...(tour.images || []).filter((img) => img.imageUrl !== tour.heroImageUrl),
  ];

  // Parallax effect
  const heroAnimStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [-100, 0, HERO_H],
          [-50, 0, HERO_H * 0.4],
          Extrapolation.CLAMP,
        ),
      },
    ],
    opacity: interpolate(
      scrollY.value,
      [0, HERO_H * 0.7],
      [1, 0.6],
      Extrapolation.CLAMP,
    ),
  }));

  const handlePageChange = useCallback(
    (e: any) => {
      const idx = Math.round(e.nativeEvent.contentOffset.x / r.width);
      setImageIndex(idx);
    },
    [r.width],
  );

  // Pick 4 most relevant quick facts for the strip
  const stripFacts = quickFacts.slice(0, 4);

  // Quick info strip data
  const infoChips: { icon: FeatherName; label: string }[] = [];
  if (tour.durationDays) {
    infoChips.push({
      icon: "clock",
      label:
        tour.durationDays > 1
          ? `${tour.durationDays}D/${tour.durationDays - 1}N`
          : `${tour.durationDays} Day`,
    });
  }
  if (tour.maxParticipants) {
    infoChips.push({ icon: "users", label: `Max ${tour.maxParticipants}` });
  }
  if (tour.difficultyLevel) {
    infoChips.push({
      icon: "trending-up",
      label:
        tour.difficultyLevel.charAt(0) +
        tour.difficultyLevel.slice(1).toLowerCase(),
    });
  }

  return (
    <View style={[styles.container, { height: HERO_H }]}>
      {/* ── Image carousel with parallax ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, heroAnimStyle]}>
        <FlatList
          horizontal
          pagingEnabled
          data={allImages}
          keyExtractor={(_, i) => `hero-${i}`}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handlePageChange}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item.imageUrl }}
              style={{ width: r.width, height: HERO_H }}
              contentFit="cover"
              transition={200}
              placeholder={{ blurhash: "LKN]Rv%2Tw=w]~RBVZRi};RPxuwH" }}
            />
          )}
        />
      </Animated.View>

      {/* ── Gradient overlay ── */}
      <LinearGradient
        colors={["rgba(2,6,23,0.52)", "rgba(2,6,23,0.08)", "rgba(0,0,0,0.72)"]}
        locations={[0, 0.32, 1]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* ── Navigation bar (floating) ── */}
      <SafeAreaView edges={["top"]} style={styles.safeNavArea}>
        <View style={styles.navBar}>
          <Pressable style={styles.glassBtn} onPress={onBack} hitSlop={12}>
            <Feather name="arrow-left" size={20} color={Colors.white} />
          </Pressable>
          <View style={styles.navRight}>
            <Pressable style={styles.glassBtn} onPress={onShare} hitSlop={12}>
              <Feather name="share" size={18} color={Colors.white} />
            </Pressable>
            <Pressable
              style={styles.glassBtn}
              onPress={onWishlistToggle}
              hitSlop={12}
            >
              <Feather
                name="heart"
                size={18}
                color={isWishlisted ? Colors.error : Colors.white}
              />
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      {/* ── Content overlay on gradient ── */}
      <View style={[styles.contentOverlay, { paddingHorizontal: r.hPad }]}>
        {/* Type pill */}
        <View style={[styles.typePill, { backgroundColor: config.color }]}>
          <Feather name={config.icon} size={10} color={Colors.white} />
          <AppText
            variant="caption"
            style={{
              color: Colors.white,
              fontWeight: "700",
              fontSize: 10,
              letterSpacing: 0.5,
            }}
          >
            {config.label.toUpperCase()}
          </AppText>
        </View>

        {/* Location */}
        {(tour.locationRegion || tour.locationCountry) && (
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={12} color="rgba(255,255,255,0.8)" />
            <AppText
              variant="caption"
              style={{ color: "rgba(255,255,255,0.8)" }}
            >
              {tour.locationRegion || tour.locationCountry}
            </AppText>
          </View>
        )}

        {/* Title */}
        <AppText
          variant="h2"
          style={{ color: Colors.white, lineHeight: 30 }}
          numberOfLines={2}
        >
          {tour.title}
        </AppText>

        {/* Short description */}
        {tour.description && (
          <AppText
            variant="caption"
            style={{ color: "rgba(255,255,255,0.7)", lineHeight: 18 }}
            numberOfLines={2}
          >
            {tour.description}
          </AppText>
        )}

        {/* ── Quick info strip ── */}
        <View style={styles.infoStrip}>
          {infoChips.map((chip, i) => (
            <React.Fragment key={chip.label}>
              {i > 0 && <View style={styles.stripDivider} />}
              <View style={styles.stripItem}>
                <Feather
                  name={chip.icon}
                  size={12}
                  color="rgba(255,255,255,0.85)"
                />
                <AppText
                  variant="caption"
                  style={{
                    color: "rgba(255,255,255,0.9)",
                    fontWeight: "600",
                    fontSize: 12,
                  }}
                >
                  {chip.label}
                </AppText>
              </View>
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* ── Carousel dots ── */}
      {allImages.length > 1 && (
        <View style={styles.dots}>
          {allImages.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === imageIndex ? Colors.white : "rgba(255,255,255,0.4)",
                  width: i === imageIndex ? 20 : 6,
                },
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    overflow: "hidden",
  },
  safeNavArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  navRight: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(10px)",
  },
  contentOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Spacing.lg,
    gap: 6,
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  infoStrip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: Radius.lg,
    paddingVertical: 8,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    gap: 0,
  },
  stripItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
    justifyContent: "center",
  },
  stripDivider: {
    width: 1,
    height: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  dots: {
    position: "absolute",
    bottom: Spacing.lg + 52,
    alignSelf: "center",
    flexDirection: "row",
    gap: 4,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
