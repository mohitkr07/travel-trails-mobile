import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { responsiveHeight, responsiveWidth } from "@/utils/responsive";
import { useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const slides = [
  {
    emoji: "🏔️",
    title: "Discover Adventures\nAround the World",
    subtitle: "Find hand-picked tours from verified operators across India",
    gradient: [Colors.primary, Colors.primaryLight] as [string, string],
  },
  {
    emoji: "🎒",
    title: "Book With\nConfidence",
    subtitle: "Secure payments, verified operators, and real traveler reviews",
    gradient: ["#F97316", "#FB923C"] as [string, string],
  },
  {
    emoji: "✨",
    title: "Your Next Trip\nStarts Here",
    subtitle:
      "Mountains, beaches, deserts — thousands of tours waiting for you",
    gradient: ["#8B5CF6", "#A78BFA"] as [string, string],
  },
];

const Welcome = () => {
  const router = useRouter();
  const { colors, dark } = useTheme();
  const c = colors as TColors;
  const [page, setPage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newPage = Math.round(
      event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
    );
    setPage(newPage);
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* ── Carousel ── */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.carousel}
      >
        {slides.map((slide, i) => (
          <View key={i} style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <LinearGradient
              colors={
                dark
                  ? [Colors.slate900, Colors.slate950]
                  : [Colors.slate50, Colors.white]
              }
              style={styles.slideGradient}
            >
              {/* Decorative gradient orb */}
              <View style={styles.orbContainer}>
                <LinearGradient
                  colors={slide.gradient}
                  style={styles.orb}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              </View>

              <Animated.Text entering={FadeIn.delay(200)} style={styles.emoji}>
                {slide.emoji}
              </Animated.Text>

              <Animated.Text
                entering={FadeInUp.delay(300)}
                style={[styles.slideTitle, { color: c.text }]}
              >
                {slide.title}
              </Animated.Text>

              <Animated.Text
                entering={FadeInUp.delay(400)}
                style={[styles.slideSubtitle, { color: c.textSecondary }]}
              >
                {slide.subtitle}
              </Animated.Text>
            </LinearGradient>
          </View>
        ))}
      </ScrollView>

      {/* ── Bottom Section ── */}
      <SafeAreaView edges={["bottom"]} style={styles.bottomSafe}>
        <Animated.View
          entering={FadeInDown.delay(500)}
          style={styles.bottomSection}
        >
          {/* Dots */}
          <View style={styles.dotsContainer}>
            {slides.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: page === i ? Colors.primary : c.border,
                    width: page === i ? 24 : 8,
                  },
                ]}
              />
            ))}
          </View>

          {/* CTA Button */}
          <Pressable
            onPress={() => router.push("/(auth)/login")}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            ]}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>Get Started</Text>
              <Text style={styles.ctaArrow}>→</Text>
            </LinearGradient>
          </Pressable>

          {/* Terms */}
          <Text style={[styles.terms, { color: c.textTertiary }]}>
            By continuing, you agree to our{" "}
            <Text style={{ color: c.primary }}>Terms</Text> &{" "}
            <Text style={{ color: c.primary }}>Privacy Policy</Text>
          </Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  carousel: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  slideGradient: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    overflow: "hidden",
  },
  orbContainer: {
    position: "absolute",
    top: "15%",
    right: -40,
    opacity: 0.15,
  },
  orb: {
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  emoji: {
    fontSize: 72,
    marginBottom: 24,
  },
  slideTitle: {
    ...Typography.hero,
    textAlign: "center",
    marginBottom: 16,
  },
  slideSubtitle: {
    ...Typography.body,
    textAlign: "center",
    maxWidth: 300,
    lineHeight: 24,
  },
  bottomSafe: {
    paddingHorizontal: 24,
  },
  bottomSection: {
    paddingBottom: Platform.OS === "ios" ? 8 : 24,
    alignItems: "center",
    gap: 20,
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    transition: "width 0.3s",
  },
  ctaButton: {
    width: "100%",
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  ctaGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 8,
  },
  ctaText: {
    ...Typography.button,
    color: Colors.white,
    fontSize: 17,
  },
  ctaArrow: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: "600",
  },
  terms: {
    ...Typography.caption,
    textAlign: "center",
  },
});
