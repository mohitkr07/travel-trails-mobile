import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import AppText from "../ui/AppText";
import Feather from "@expo/vector-icons/Feather";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface FeaturedTourCardProps {
  tour: Tour;
  width?: number;
  onWishlistToggle?: (tourId: string) => void;
  isWishlisted?: boolean;
}

/**
 * Larger featured tour card with gradient overlay text.
 * Used in "Trending Now" section.
 */
export default function FeaturedTourCard({
  tour,
  width = 300,
  onWishlistToggle,
  isWishlisted = false,
}: FeaturedTourCardProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    router.push(`/tour/${tour.slug}` as any);
  }, [tour.slug]);

  return (
    <AnimatedPressable
      style={[styles.container, { width }, animatedStyle]}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      }}
      onPress={handlePress}
    >
      <Image
        source={{ uri: tour.heroImageUrl }}
        style={styles.image}
        contentFit="cover"
        transition={200}
        placeholder={{ blurhash: "LKN]Rv%2Tw=w]~RBVZRi};RPxuwH" }}
      />

      {/* Gradient overlay */}
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.75)"]}
        style={styles.gradient}
      />

      {/* Wishlist */}
      <Pressable
        style={styles.wishlistButton}
        onPress={() => onWishlistToggle?.(tour.id)}
        hitSlop={8}
      >
        <Feather
          name="heart"
          size={18}
          color={isWishlisted ? Colors.error : Colors.white}
        />
      </Pressable>

      {/* Featured badge */}
      {tour.featured && (
        <View style={styles.featuredBadge}>
          <Feather name="trending-up" size={10} color={Colors.white} />
          <AppText
            variant="label"
            style={{ color: Colors.white, fontSize: 9 }}
          >
            TRENDING
          </AppText>
        </View>
      )}

      {/* Content overlay */}
      <View style={styles.content}>
        <AppText
          variant="h3"
          style={{ color: Colors.white }}
          numberOfLines={2}
        >
          {tour.title}
        </AppText>

        <View style={styles.metaRow}>
          {(tour.locationRegion || tour.locationCountry) && (
            <View style={styles.row}>
              <Feather name="map-pin" size={12} color="rgba(255,255,255,0.8)" />
              <AppText
                variant="caption"
                style={{ color: "rgba(255,255,255,0.8)" }}
              >
                {tour.locationRegion || tour.locationCountry}
              </AppText>
            </View>
          )}
          {tour.durationDays && (
            <View style={styles.row}>
              <Feather name="clock" size={12} color="rgba(255,255,255,0.8)" />
              <AppText
                variant="caption"
                style={{ color: "rgba(255,255,255,0.8)" }}
              >
                {tour.durationDays} Days
              </AppText>
            </View>
          )}
        </View>

        {tour.priceFrom !== undefined && tour.priceFrom > 0 && (
          <View style={styles.priceRow}>
            <AppText variant="caption" style={{ color: "rgba(255,255,255,0.6)" }}>
              From
            </AppText>
            <AppText
              variant="subtitle"
              style={{ color: Colors.white }}
            >
              ₹{tour.priceFrom.toLocaleString("en-IN")}
            </AppText>
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    borderRadius: Radius.xl,
    overflow: "hidden",
    ...Shadows.lg,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70%",
  },
  wishlistButton: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredBadge: {
    position: "absolute",
    top: Spacing.md,
    left: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(249, 115, 22, 0.9)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  content: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    gap: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
});
