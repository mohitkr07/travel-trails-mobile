import CustomHeader from "@/components/ui/CustomHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const destinations = [
  {
    key: "MOUNTAINS",
    label: "Mountains",
    emoji: "🏔️",
    image: require("@/assets/images/mountains.jpg"),
  },
  {
    key: "CITIES",
    label: "Cities",
    emoji: "🏙️",
    image: require("@/assets/images/cities.jpg"),
  },
  {
    key: "BEACHES",
    label: "Beaches",
    emoji: "🏖️",
    image: require("@/assets/images/beaches.jpg"),
  },
  {
    key: "HISTORICAL",
    label: "Historical Places",
    emoji: "🏛️",
    image: require("@/assets/images/historical.jpg"),
  },
];

const PreferredDestination: React.FC = () => {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (key: string) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <CustomHeader
        title="Where do you love to go?"
        subtitle="Select all that excite you"
        step={{ current: 2, total: 4 }}
      />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.grid}
      >
        {destinations.map((dest, index) => {
          const isActive = selected.includes(dest.key);
          return (
            <Animated.View
              key={dest.key}
              entering={FadeInDown.delay(index * 100).duration(400)}
            >
              <Pressable
                onPress={() => toggle(dest.key)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    borderColor: isActive ? Colors.primary : "transparent",
                    borderWidth: isActive ? 2 : 0,
                  },
                  pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                ]}
              >
                <Image
                  source={dest.image}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View
                  style={[
                    styles.cardOverlay,
                    {
                      backgroundColor: isActive
                        ? "rgba(8, 145, 178, 0.45)"
                        : "rgba(0, 0, 0, 0.3)",
                    },
                  ]}
                >
                  {isActive && (
                    <View style={styles.checkBadge}>
                      <Text style={styles.checkIcon}>✓</Text>
                    </View>
                  )}
                  <View style={styles.cardLabelRow}>
                    <Text style={styles.cardEmoji}>{dest.emoji}</Text>
                    <Text style={styles.cardLabel}>{dest.label}</Text>
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>

      <Animated.View entering={FadeInUp.delay(400).duration(400)}>
        <PrimaryButton
          label={selected.length > 0 ? "Continue" : "Skip for now"}
          onPress={() =>
            router.push({
              pathname: "/tripSurvey",
              params: {
                preferredTravel: selected.join(","),
              },
            })
          }
          variant={selected.length > 0 ? "gradient" : "outline"}
          style={{ marginBottom: Spacing.md }}
        />
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.xl,
  },
  grid: {
    gap: Spacing.md,
    paddingBottom: Spacing.md,
  },
  card: {
    borderRadius: Radius.lg,
    overflow: "hidden",
    ...Shadows.md,
  },
  cardImage: {
    width: "100%",
    height: 140,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    padding: Spacing.lg,
  },
  checkBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkIcon: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  cardLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  cardEmoji: {
    fontSize: 22,
  },
  cardLabel: {
    ...Typography.h3,
    color: Colors.white,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});

export default PreferredDestination;
