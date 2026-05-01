import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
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
import Feather from "@expo/vector-icons/Feather";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CampaignBannerProps {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  ctaLabel?: string;
  /** Navigate to this route on press */
  href?: string;
  gradientColors?: [string, string];
}

/**
 * Seasonal campaign / promotional banner for the home feed.
 * Full-width with gradient overlay, hero image, and CTA.
 */
export default function CampaignBanner({
  title,
  subtitle,
  imageUrl,
  ctaLabel = "Explore",
  href,
  gradientColors = ["#1E3A5F", "#0E7490"],
}: CampaignBannerProps) {
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (href) router.push(href as any);
  }, [href, router]);

  return (
    <AnimatedPressable
      style={[styles.container, animatedStyle]}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      }}
      onPress={handlePress}
      disabled={!href}
    >
      {imageUrl && (
        <Image
          source={{ uri: imageUrl }}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          transition={300}
        />
      )}
      <LinearGradient
        colors={[`${gradientColors[0]}DD`, `${gradientColors[1]}CC`]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.content}>
        <View style={styles.textBlock}>
          <AppText variant="h2" style={{ color: Colors.white }}>
            {title}
          </AppText>
          {subtitle && (
            <AppText
              variant="body"
              style={{ color: "rgba(255,255,255,0.85)" }}
              numberOfLines={2}
            >
              {subtitle}
            </AppText>
          )}
        </View>
        {href && (
          <View style={styles.cta}>
            <AppText variant="captionMedium" style={{ color: Colors.white }}>
              {ctaLabel}
            </AppText>
            <Feather name="arrow-right" size={14} color={Colors.white} />
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 160,
    borderRadius: Radius.lg,
    overflow: "hidden",
    marginHorizontal: Spacing.lg,
    position: "relative",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  textBlock: {
    gap: 4,
    maxWidth: "75%",
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
});
