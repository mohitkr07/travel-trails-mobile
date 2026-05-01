import { Platform, TextStyle } from "react-native";

/**
 * Typography scale for Safarify mobile.
 *
 * Uses system fonts for maximum compatibility and performance.
 * On iOS: SF Pro. On Android: Roboto.
 * We define semantic variants so every screen stays consistent.
 */

const fontFamily = Platform.select({
  ios: "System",
  android: "Roboto",
  default: "System",
});

export const Typography = {
  display: {
    fontFamily,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: "800",
    letterSpacing: -0.8,
  } as TextStyle,

  hero: {
    fontFamily,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "800",
    letterSpacing: -0.5,
  } as TextStyle,

  h1: {
    fontFamily,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700",
    letterSpacing: -0.3,
  } as TextStyle,

  h2: {
    fontFamily,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    letterSpacing: -0.2,
  } as TextStyle,

  h3: {
    fontFamily,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600",
  } as TextStyle,

  subtitle: {
    fontFamily,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
  } as TextStyle,

  body: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400",
  } as TextStyle,

  bodyMedium: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
  } as TextStyle,

  caption: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "400",
  } as TextStyle,

  captionMedium: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  } as TextStyle,

  label: {
    fontFamily,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  } as TextStyle,

  button: {
    fontFamily,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  } as TextStyle,

  buttonSmall: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  } as TextStyle,

  price: {
    fontFamily,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  } as TextStyle,

  priceLarge: {
    fontFamily,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.3,
  } as TextStyle,
} as const;

export type TypographyVariant = keyof typeof Typography;
