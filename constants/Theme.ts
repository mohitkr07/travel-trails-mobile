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

  // Gradient endpoints
  gradientStart: "#0891B2",
  gradientEnd: "#06B6D4",

  // Semantic
  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  error: "#EF4444",
  errorLight: "#FEE2E2",
  info: "#3B82F6",
  infoLight: "#DBEAFE",

  // Neutrals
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

  // Overlay
  overlay: "rgba(0, 0, 0, 0.5)",
  overlayLight: "rgba(0, 0, 0, 0.3)",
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

// ─── Light Theme ───────────────────────────────────────────
const MyLightTheme: TCustomTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    primaryLight: Colors.primaryLight,
    accent: Colors.accent,
    background: Colors.white,
    surface: Colors.slate50,
    card: Colors.white,
    text: Colors.slate900,
    textSecondary: Colors.slate600,
    textTertiary: Colors.slate400,
    border: Colors.slate200,
    notification: Colors.error,
    inputBackground: Colors.slate50,

    // Legacy compat
    textLight0: Colors.slate600,
    textLight1: Colors.slate400,
    backgroundDisabled: Colors.slate100,
    textDisabled: Colors.slate400,
    linebreak: Colors.slate200,
    themeBackground: Colors.slate50,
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
    background: Colors.slate950,
    surface: Colors.slate900,
    card: Colors.slate900,
    text: Colors.white,
    textSecondary: Colors.slate300,
    textTertiary: Colors.slate500,
    border: Colors.slate800,
    notification: Colors.error,
    inputBackground: Colors.slate800,

    // Legacy compat
    textLight0: Colors.slate300,
    textLight1: Colors.slate400,
    backgroundDisabled: Colors.slate800,
    textDisabled: Colors.slate500,
    linebreak: Colors.slate800,
    themeBackground: Colors.slate950,
  },
};

export { MyDarkTheme, MyLightTheme };
