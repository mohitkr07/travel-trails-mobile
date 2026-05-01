import AppText from "@/components/ui/AppText";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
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
import Feather from "@expo/vector-icons/Feather";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface DestinationCardProps {
  name: string;
  region?: string;
  imageUrl?: string;
  tourCount?: number;
  width?: number;
}

/**
 * Destination card for discovery feeds. Tapping navigates to explore
 * with the destination name as a search query.
 */
export default function DestinationCard({
  name,
  region,
  imageUrl,
  tourCount,
  width = 160,
}: DestinationCardProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    router.push(`/(tabs)/explore?q=${encodeURIComponent(name)}` as any);
  }, [name, router]);

  return (
    <AnimatedPressable
      style={[styles.container, { width }, animatedStyle]}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      }}
      onPress={handlePress}
    >
      <View style={styles.imageWrap}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={[styles.image, styles.placeholder, { backgroundColor: c.surface }]}>
            <Feather name="map-pin" size={28} color={c.textTertiary} />
          </View>
        )}
        <View style={styles.overlay} />
        <View style={styles.textOverlay}>
          <AppText variant="subtitle" style={{ color: Colors.white }} numberOfLines={1}>
            {name}
          </AppText>
          {region && (
            <AppText variant="caption" style={{ color: "rgba(255,255,255,0.8)" }} numberOfLines={1}>
              {region}
            </AppText>
          )}
        </View>
        {tourCount !== undefined && tourCount > 0 && (
          <View style={styles.countBadge}>
            <AppText variant="caption" style={{ color: Colors.white, fontSize: 10 }}>
              {tourCount} tours
            </AppText>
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
  imageWrap: {
    height: 120,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  textOverlay: {
    position: "absolute",
    bottom: Spacing.sm,
    left: Spacing.sm,
    right: Spacing.sm,
  },
  countBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
});
