import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "style"> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const sizeConfig: Record<ButtonSize, { height: number; px: number; textKey: "buttonSmall" | "button" }> = {
  sm: { height: 36, px: Spacing.md, textKey: "buttonSmall" },
  md: { height: 44, px: Spacing.lg, textKey: "button" },
  lg: { height: 52, px: Spacing.xl, textKey: "button" },
};

/**
 * Button with gradient primary, outlined secondary, ghost, and danger variants.
 */
export default function Button({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const themeColors = colors as TColors;
  const scale = useSharedValue(1);
  const config = sizeConfig[size];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 400 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const isDisabled = disabled || loading;

  const containerStyle: ViewStyle = {
    height: config.height,
    paddingHorizontal: config.px,
    borderRadius: Radius.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    opacity: isDisabled ? 0.5 : 1,
    ...(fullWidth ? { width: "100%" } : {}),
  };

  const getTextColor = () => {
    switch (variant) {
      case "primary":
        return Colors.white;
      case "secondary":
        return themeColors.primary;
      case "ghost":
        return themeColors.text;
      case "danger":
        return Colors.error;
    }
  };

  const renderContent = () => (
    <>
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <>
          {icon}
          <Text style={[Typography[config.textKey], { color: getTextColor() }]}>
            {label}
          </Text>
          {iconRight}
        </>
      )}
    </>
  );

  if (variant === "primary") {
    return (
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[animatedStyle, fullWidth ? { width: "100%" } : {}, style]}
        {...rest}
      >
        <LinearGradient
          colors={
            isDisabled
              ? [Colors.slate300, Colors.slate400]
              : [Colors.blue600, Colors.cyan600]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={containerStyle}
        >
          {renderContent()}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  const variantStyles: Record<string, ViewStyle> = {
    secondary: {
      borderWidth: 1.5,
      borderColor: themeColors.primary,
      backgroundColor: "transparent",
    },
    ghost: {
      backgroundColor: "transparent",
    },
    danger: {
      borderWidth: 1.5,
      borderColor: Colors.error,
      backgroundColor: "transparent",
    },
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[containerStyle, variantStyles[variant], animatedStyle, style]}
      {...rest}
    >
      {renderContent()}
    </AnimatedPressable>
  );
}
