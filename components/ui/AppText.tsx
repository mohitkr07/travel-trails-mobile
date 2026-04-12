import { Typography, TypographyVariant } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React from "react";
import { Text as RNText, TextProps, TextStyle } from "react-native";

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: keyof TColors | string;
  align?: TextStyle["textAlign"];
  children: React.ReactNode;
}

/**
 * Themed text component with typography variants.
 *
 * Usage:
 *   <AppText variant="h2">Hello</AppText>
 *   <AppText variant="caption" color="textSecondary">Subtitle</AppText>
 */
export default function AppText({
  variant = "body",
  color,
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  const themeColors = colors as TColors;

  const resolvedColor = color
    ? color in themeColors
      ? themeColors[color as keyof TColors]
      : color
    : themeColors.text;

  return (
    <RNText
      style={[
        Typography[variant],
        { color: resolvedColor },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
