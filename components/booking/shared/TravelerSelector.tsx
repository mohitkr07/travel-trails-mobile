import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { useHaptics } from "@/hooks/useHaptics";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useCallback } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";

interface TravelerSelectorProps {
  /** Current participant count */
  value: number;
  /** Change callback */
  onChange: (count: number) => void;
  /** Maximum allowed */
  max: number;
  /** Minimum allowed */
  min?: number;
  /** Price per person (for display) */
  pricePerPerson?: number;
  /** Currency */
  currency?: string;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Traveler count selector with +/- controls.
 */
export default function TravelerSelector({
  value,
  onChange,
  max,
  min = 1,
  pricePerPerson,
  currency = "INR",
  style,
}: TravelerSelectorProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();

  const symbol = currency === "INR" ? "₹" : currency;

  const handleDecrement = useCallback(() => {
    if (value > min) {
      haptics.selection();
      onChange(value - 1);
    }
  }, [value, min, onChange, haptics]);

  const handleIncrement = useCallback(() => {
    if (value < max) {
      haptics.selection();
      onChange(value + 1);
    }
  }, [value, max, onChange, haptics]);

  return (
    <View style={[styles.container, { backgroundColor: c.surface }, style]}>
      <View style={styles.labelRow}>
        <View style={styles.labelLeft}>
          <Feather name="users" size={18} color={c.primary} />
          <Text style={[Typography.subtitle, { color: c.text }]}>
            Travelers
          </Text>
        </View>
        {pricePerPerson != null && (
          <Text style={[Typography.caption, { color: c.textSecondary }]}>
            {symbol}
            {pricePerPerson.toLocaleString("en-IN")} / person
          </Text>
        )}
      </View>

      <View style={styles.controlRow}>
        <Pressable
          onPress={handleDecrement}
          disabled={value <= min}
          style={[
            styles.button,
            {
              borderColor: c.border,
              opacity: value <= min ? 0.3 : 1,
            },
          ]}
        >
          <Feather name="minus" size={18} color={c.text} />
        </Pressable>

        <View style={styles.countContainer}>
          <Text style={[Typography.h2, { color: c.text }]}>{value}</Text>
        </View>

        <Pressable
          onPress={handleIncrement}
          disabled={value >= max}
          style={[
            styles.button,
            {
              borderColor: value >= max ? c.border : c.primary,
              backgroundColor: value >= max ? "transparent" : c.primary + "10",
              opacity: value >= max ? 0.3 : 1,
            },
          ]}
        >
          <Feather
            name="plus"
            size={18}
            color={value >= max ? c.text : c.primary}
          />
        </Pressable>
      </View>

      {value >= max && (
        <Text style={[Typography.caption, styles.maxNote, { color: Colors.warning }]}>
          Maximum {max} travelers per booking
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  labelLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  controlRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xl,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  countContainer: {
    minWidth: 48,
    alignItems: "center",
  },
  maxNote: {
    textAlign: "center",
  },
});
