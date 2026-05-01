import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import AppText from "../ui/AppText";
import Badge from "../ui/Badge";
import Feather from "@expo/vector-icons/Feather";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TourCardProps {
  tour: Tour;
  width?: number;
  onWishlistToggle?: (tourId: string) => void;
  isWishlisted?: boolean;
}

const difficultyVariant: Record<string, "success" | "warning" | "error" | "info"> = {
  EASY: "success",
  MODERATE: "info",
  CHALLENGING: "warning",
  EXPERT: "error",
};

/**
 * Tour card for horizontal lists on the home screen.
 */
export default function TourCard({
  tour,
  width = 220,
  onWishlistToggle,
  isWishlisted = false,
}: TourCardProps) {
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

  const handleWishlist = useCallback(() => {
    onWishlistToggle?.(tour.id);
  }, [tour.id, onWishlistToggle]);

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
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: tour.heroImageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={200}
          placeholder={{ blurhash: "LKN]Rv%2Tw=w]~RBVZRi};RPxuwH" }}
        />

        {/* Wishlist button */}
        <Pressable
          style={styles.wishlistButton}
          onPress={handleWishlist}
          hitSlop={8}
        >
          <Feather
            name="heart"
            size={18}
            color={isWishlisted ? Colors.error : Colors.white}
            style={isWishlisted ? { } : { }}
          />
        </Pressable>

        {/* Difficulty badge */}
        {tour.difficultyLevel && (
          <View style={styles.badgePosition}>
            <Badge
              label={tour.difficultyLevel}
              variant={difficultyVariant[tour.difficultyLevel] || "default"}
            />
          </View>
        )}
      </View>

      {/* Content */}
      <View style={[styles.content, { backgroundColor: c.card }]}>
        <AppText variant="subtitle" numberOfLines={1}>
          {tour.title}
        </AppText>

        {/* Location */}
        {(tour.locationRegion || tour.locationCountry) && (
          <View style={styles.row}>
            <Feather name="map-pin" size={12} color={c.textTertiary} />
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {tour.locationRegion || tour.locationCountry}
            </AppText>
          </View>
        )}

        {/* Meta row: duration + price */}
        <View style={styles.metaRow}>
          {tour.durationDays && (
            <View style={styles.row}>
              <Feather name="clock" size={12} color={c.textTertiary} />
              <AppText variant="caption" color="textSecondary">
                {tour.durationDays}D
              </AppText>
            </View>
          )}
          {tour.priceFrom !== undefined && tour.priceFrom > 0 && (
            <AppText variant="captionMedium" color="primary">
              ₹{tour.priceFrom.toLocaleString("en-IN")}
            </AppText>
          )}
        </View>

        {/* Booking mode indicator */}
        {tour.tourType && (
          <View style={styles.modeRow}>
            <Feather
              name={tour.tourType.toUpperCase() === "ON_DEMAND" ? "mail" : "zap"}
              size={10}
              color={tour.tourType.toUpperCase() === "ON_DEMAND" ? Colors.amber500 : Colors.success}
            />
            <AppText
              variant="caption"
              style={{ color: tour.tourType.toUpperCase() === "ON_DEMAND" ? Colors.amber500 : Colors.success, fontSize: 10 }}
            >
              {tour.tourType.toUpperCase() === "ON_DEMAND" ? "Enquire" : "Instant Book"}
            </AppText>
          </View>
        )}

        {/* Operator */}
        {tour.operator && (
          <View style={styles.operatorRow}>
            {tour.operator.logo ? (
              <Image
                source={{ uri: tour.operator.logo }}
                style={styles.operatorLogo}
                contentFit="cover"
              />
            ) : (
              <View
                style={[
                  styles.operatorLogo,
                  { backgroundColor: c.surface },
                ]}
              >
                <Feather name="user" size={10} color={c.textTertiary} />
              </View>
            )}
            <AppText variant="caption" color="textSecondary" numberOfLines={1} style={{ flex: 1 }}>
              {tour.operator.businessName}
            </AppText>
            {tour.operator.isVerified && (
              <Feather name="check-circle" size={12} color={Colors.success} />
            )}
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    overflow: "hidden",
    ...Shadows.md,
  },
  imageContainer: {
    height: 140,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  wishlistButton: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  badgePosition: {
    position: "absolute",
    bottom: Spacing.sm,
    left: Spacing.sm,
  },
  content: {
    padding: Spacing.md,
    gap: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  operatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  operatorLogo: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});
