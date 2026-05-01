import { TCustomTheme } from "@/types/theme";
import { DarkTheme, DefaultTheme } from "@react-navigation/native";

// ─── Safarify Brand Palette ─────────────────────────────────
export const Colors = {
  // Primary – warm teal / ocean blue gradient
  primary: "#0891B2",
  primaryDark: "#0E7490",
  primaryLight: "#22D3EE",
  accent: "#F97316", // warm orange for CTAs & highlights
  accentLight: "#FED7AA",

  // Gradient endpoints (wider range for depth)
  gradientStart: "#0891B2",
  gradientEnd: "#22D3EE",

  // Extended palette (used by Badge, Button, section accents)
  blue600: "#2563EB",
  blue700: "#1D4ED8",
  cyan600: "#0891B2",
  amber500: "#F59E0B",
  emerald500: "#10B981",
  violet500: "#8B5CF6",
  rose500: "#F43F5E",

  // Semantic
  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  error: "#EF4444",
  errorLight: "#FEE2E2",
  info: "#3B82F6",
  infoLight: "#DBEAFE",

  // Neutrals — cool slate scale
  white: "#FFFFFF",
  slate50: "#F8FAFC",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate300: "#CBD5E1",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#0F172A",
  slate950: "#020617",
  black: "#000000",

  // Warm neutrals — travel-magazine feel
  warmWhite: "#FFFBF5",
  warmCream: "#FBF8F3",
  warmSand: "#F5F0E8",
  warmBorder: "#E8E0D4",

  // Rich dark neutrals — premium dark mode
  deepNavy: "#0C1220",
  deepBlueGray: "#141E30",
  deepSlate: "#1A2436",

  // Overlay
  overlay: "rgba(0, 0, 0, 0.5)",
  overlayLight: "rgba(0, 0, 0, 0.3)",
  glass: "rgba(255, 255, 255, 0.08)",
  glassDark: "rgba(0, 0, 0, 0.06)",
} as const;

// ─── Spacing Scale (multiples of 4) ────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  "6xl": 64,
} as const;

// ─── Border Radius ─────────────────────────────────────────
export const Radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  full: 999,
} as const;

// ─── Shadows ───────────────────────────────────────────────
export const Shadows = {
  sm: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;

// ─── Motion Timing ─────────────────────────────────────────
export const Timing = {
  fast: 150,
  normal: 250,
  slow: 400,
  entrance: 350,
  exit: 200,
  staggerDelay: 60,
} as const;

// ─── Light Theme ───────────────────────────────────────────
const MyLightTheme: TCustomTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    primaryLight: Colors.primaryLight,
    accent: Colors.accent,
    background: Colors.warmWhite,
    surface: Colors.warmCream,
    card: Colors.warmWhite,
    text: Colors.slate900,
    textSecondary: Colors.slate600,
    textTertiary: Colors.slate400,
    border: Colors.warmBorder,
    notification: Colors.error,
    inputBackground: Colors.warmCream,

    // Legacy compat
    textLight0: Colors.slate600,
    textLight1: Colors.slate400,
    backgroundDisabled: Colors.warmSand,
    textDisabled: Colors.slate400,
    linebreak: Colors.warmBorder,
    themeBackground: Colors.warmCream,
  },
};

// ─── Dark Theme ────────────────────────────────────────────
const MyDarkTheme: TCustomTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.primary,
    primaryLight: Colors.primaryLight,
    accent: Colors.accent,
    background: Colors.deepNavy,
    surface: Colors.deepBlueGray,
    card: Colors.deepBlueGray,
    text: Colors.white,
    textSecondary: Colors.slate300,
    textTertiary: Colors.slate500,
    border: Colors.deepSlate,
    notification: Colors.error,
    inputBackground: Colors.deepSlate,

    // Legacy compat
    textLight0: Colors.slate300,
    textLight1: Colors.slate400,
    backgroundDisabled: Colors.deepSlate,
    textDisabled: Colors.slate500,
    linebreak: Colors.deepSlate,
    themeBackground: Colors.deepNavy,
  },
};

export { MyDarkTheme, MyLightTheme };
