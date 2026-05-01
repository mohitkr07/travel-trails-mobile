import { Radius, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Duration, Easings } from "@/constants/motion";
import AppText from "./AppText";
import { useHaptics } from "@/hooks/useHaptics";

interface ExpandableSectionProps {
  title: string;
  icon?: React.ReactNode;
  countHint?: string;
  defaultExpanded?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function ExpandableSection({
  title,
  icon,
  countHint,
  defaultExpanded = false,
  children,
  style,
}: ExpandableSectionProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const rotation = useSharedValue(defaultExpanded ? 180 : 0);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const handleToggle = useCallback(() => {
    haptics.light();
    const next = !expanded;
    setExpanded(next);
    rotation.value = withTiming(next ? 180 : 0, {
      duration: Duration.normal,
      easing: Easings.standard,
    });
  }, [expanded, haptics, rotation]);

  return (
    <View style={[styles.container, { backgroundColor: c.surface }, style]}>
      <Pressable onPress={handleToggle} style={styles.header}>
        <View style={styles.headerLeft}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <AppText variant="subtitle">{title}</AppText>
          {countHint && !expanded && (
            <AppText variant="caption" color="textTertiary">
              · {countHint}
            </AppText>
          )}
        </View>
        <Animated.View style={chevronStyle}>
          <Feather name="chevron-down" size={18} color={c.textTertiary} />
        </Animated.View>
      </Pressable>

      {expanded && (
        <Animated.View
          entering={FadeIn.duration(Duration.fast)}
          exiting={FadeOut.duration(Duration.exit)}
          style={styles.content}
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: Radius.md, overflow: "hidden" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 52,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
  },
  icon: { marginRight: 2 },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
});
