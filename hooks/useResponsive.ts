/**
 * Responsive layout hook for Safarify mobile.
 *
 * Provides reactive screen dimensions, breakpoint flags, and
 * helper functions for building layouts that adapt from iPhone SE
 * to iPad Pro.
 *
 * Breakpoints:
 *   sm  < 375   — iPhone SE, small Android
 *   md  375-413 — iPhone 14/15, standard Android
 *   lg  414-767 — iPhone Pro Max, large Android
 *   xl  768+    — iPad, tablets, foldables
 */

import { useWindowDimensions } from "react-native";
import { useMemo } from "react";

export type Breakpoint = "sm" | "md" | "lg" | "xl";

export interface ResponsiveValues {
  /** Current screen width (reactive to rotation) */
  width: number;
  /** Current screen height (reactive to rotation) */
  height: number;
  /** Current breakpoint */
  breakpoint: Breakpoint;
  /** Convenience flags */
  isSmall: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  /** Number of grid columns for card layouts */
  gridColumns: number;
  /** Horizontal page padding */
  hPad: number;
  /** Gap between grid cards */
  cardGap: number;
  /** Computed card width for N-column grid */
  cardWidth: number;
  /** Hero image height */
  heroHeight: number;
  /** Font scale multiplier (1 for phones, 1.1 for tablets) */
  fontScale: number;
  /** Tab bar bottom padding */
  tabBarPadding: number;
}

function getBreakpoint(width: number): Breakpoint {
  if (width < 375) return "sm";
  if (width < 414) return "md";
  if (width < 768) return "lg";
  return "xl";
}

export function useResponsive(): ResponsiveValues {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const breakpoint = getBreakpoint(width);
    const isSmall = breakpoint === "sm";
    const isTablet = breakpoint === "xl";
    const isLandscape = width > height;

    // Grid configuration
    const gridColumns = isTablet ? (isLandscape ? 4 : 3) : 2;
    const hPad = isTablet ? 24 : 16;
    const cardGap = isTablet ? 16 : 12;
    const cardWidth =
      (width - hPad * 2 - cardGap * (gridColumns - 1)) / gridColumns;

    // Hero sizing
    const heroHeight = isTablet ? 400 : isSmall ? 260 : 320;

    // Typography
    const fontScale = isTablet ? 1.1 : 1;

    // Bottom spacing
    const tabBarPadding = isTablet ? 120 : 100;

    return {
      width,
      height,
      breakpoint,
      isSmall,
      isTablet,
      isLandscape,
      gridColumns,
      hPad,
      cardGap,
      cardWidth,
      heroHeight,
      fontScale,
      tabBarPadding,
    };
  }, [width, height]);
}

/**
 * Helper: compute width for a specific number of columns.
 * Useful for inline calculations in render.
 */
export function gridItemWidth(
  screenWidth: number,
  columns: number,
  hPad = 16,
  gap = 12,
): number {
  return (screenWidth - hPad * 2 - gap * (columns - 1)) / columns;
}
