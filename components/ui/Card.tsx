import { Radius, Shadows } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React from "react";
import {
  Pressable,
  PressableProps,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps extends Omit<PressableProps, "style"> {
  children: React.ReactNode;
  style?: ViewStyle;
  shadow?: "sm" | "md" | "lg";
  radius?: keyof typeof Radius;
  /** Disable the scale-on-press animation */
  noPress?: boolean;
  /** Use a flat View instead of Pressable (for non-interactive cards) */
  flat?: boolean;
}

/**
 * Reusable card with shadow, rounded corners, and subtle press animation.
 */
export default function Card({
  children,
  style,
  shadow = "md",
  radius = "lg",
  noPress = false,
  flat = false,
  ...rest
}: CardProps) {
  const { colors } = useTheme();
  const themeColors = colors as TColors;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!noPress) {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
    }
  };

  const handlePressOut = () => {
    if (!noPress) {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    }
  };

  const cardStyle: ViewStyle = {
    backgroundColor: themeColors.card,
    borderRadius: Radius[radius],
    overflow: "hidden",
    ...Shadows[shadow],
    ...style,
  };

  if (flat) {
    return <View style={cardStyle}>{children}</View>;
  }

  return (
    <AnimatedPressable
      style={[cardStyle, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({});
