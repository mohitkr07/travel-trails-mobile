import CustomHeader from "@/components/ui/CustomHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { CHIPS_OPTIONS } from "@/constants/helper";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { onboardCustomerAsync } from "@/networking/profile";
import { setChipMsg } from "@/redux/slices/appSlice";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type TabKey = "tripTypes" | "companions" | "vibes";

const TABS: { key: TabKey; label: string; emoji: string }[] = [
  { key: "tripTypes", label: "Trip Type", emoji: "🧳" },
  { key: "companions", label: "Who With", emoji: "👥" },
  { key: "vibes", label: "Your Vibe", emoji: "✨" },
];

const CHIP_DATA: Record<
  TabKey,
  { key: string; label: string; icon: string }[]
> = {
  tripTypes: CHIPS_OPTIONS.TRIP_TYPE_CHIP_OPTIONS,
  companions: CHIPS_OPTIONS.COMPANION_CHIP_OPTIONS,
  vibes: CHIPS_OPTIONS.VIBE_CHIP_OPTIONS,
};

const TripSurvey: React.FC = () => {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { preferredTravel } = useLocalSearchParams<{
    preferredTravel?: string;
  }>();
  const { user } = useAppSelector((state) => state.profile);

  const [activeTab, setActiveTab] = useState<TabKey>("tripTypes");
  const [selectedTrips, setSelectedTrips] = useState<string[]>([]);
  const [selectedCompanions, setSelectedCompanions] = useState<string[]>([]);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selections: Record<TabKey, string[]> = {
    tripTypes: selectedTrips,
    companions: selectedCompanions,
    vibes: selectedVibes,
  };

  const toggleChip = (tab: TabKey, key: string) => {
    const setter = {
      tripTypes: setSelectedTrips,
      companions: setSelectedCompanions,
      vibes: setSelectedVibes,
    }[tab];
    setter((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      await dispatch(
        onboardCustomerAsync({
          name: user?.name || "",
          preferredTravel: preferredTravel || undefined,
          tripTypes: selectedTrips.length > 0 ? selectedTrips : undefined,
        }),
      ).unwrap();

      router.push("/profilePic");
    } catch (err: any) {
      const msg = typeof err === "string" ? err : "Failed to save preferences";
      dispatch(setChipMsg(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasAnySelection =
    selectedTrips.length > 0 ||
    selectedCompanions.length > 0 ||
    selectedVibes.length > 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <CustomHeader
        title="What trips do you vibe with?"
        subtitle="We'll recommend trips you'll love"
        step={{ current: 3, total: 4 }}
      />

      {/* ── Tab Switcher ── */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <View style={[styles.tabBar, { backgroundColor: c.inputBackground }]}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = selections[tab.key].length;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[
                  styles.tab,
                  isActive && {
                    backgroundColor: c.background,
                  },
                ]}
              >
                <Text style={styles.tabEmoji}>{tab.emoji}</Text>
                <Text
                  style={[
                    styles.tabLabel,
                    { color: isActive ? Colors.primary : c.textSecondary },
                  ]}
                >
                  {tab.label}
                </Text>
                {count > 0 && (
                  <View
                    style={[styles.badge, { backgroundColor: Colors.primary }]}
                  >
                    <Text style={styles.badgeText}>{count}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      {/* ── Chip Grid ── */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.chipGrid}
      >
        {CHIP_DATA[activeTab].map((chip, index) => {
          const isSelected = selections[activeTab].includes(chip.key);
          return (
            <Animated.View
              key={chip.key}
              entering={FadeInDown.delay(index * 50).duration(300)}
            >
              <Pressable
                onPress={() => toggleChip(activeTab, chip.key)}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: isSelected
                      ? `${Colors.primary}12`
                      : c.inputBackground,
                    borderColor: isSelected ? Colors.primary : c.border,
                  },
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                <Text style={styles.chipIcon}>{chip.icon}</Text>
                <Text
                  style={[
                    styles.chipLabel,
                    {
                      color: isSelected ? Colors.primary : c.text,
                    },
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>

      {/* ── CTA ── */}
      <Animated.View entering={FadeInUp.delay(300).duration(400)}>
        <PrimaryButton
          label={hasAnySelection ? "Continue" : "Skip for now"}
          onPress={handleComplete}
          variant={hasAnySelection ? "gradient" : "outline"}
          loading={isSubmitting}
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
  tabBar: {
    flexDirection: "row",
    borderRadius: Radius.md,
    padding: 4,
    marginBottom: Spacing.xl,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: Radius.sm,
    gap: 4,
  },
  tabEmoji: {
    fontSize: 14,
  },
  tabLabel: {
    ...Typography.captionMedium,
  },
  badge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "700",
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    gap: Spacing.sm,
  },
  chipIcon: {
    fontSize: 18,
  },
  chipLabel: {
    ...Typography.bodyMedium,
  },
});

export default TripSurvey;
