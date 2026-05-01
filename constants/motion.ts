import { Easing, withSpring, withTiming, WithTimingConfig } from "react-native-reanimated";
import { FadeIn, FadeInDown, FadeInUp, SlideInRight } from "react-native-reanimated";

/**
 * Reusable motion system for Safarify mobile.
 *
 * Provides spring configs, timing presets, and entering animation factories
 * to ensure consistent, polished motion across the app.
 */

// ─── Spring Configs ────────────────────────────────────────

export const Springs = {
  /** Snappy interaction feedback (buttons, cards) */
  snappy: {
    damping: 15,
    stiffness: 400,
    mass: 0.8,
  },

  /** Gentle transitions (sheets, modals) */
  gentle: {
    damping: 20,
    stiffness: 200,
    mass: 1,
  },

  /** Bouncy feel (wishlist heart, success icons) */
  bouncy: {
    damping: 10,
    stiffness: 300,
    mass: 0.6,
  },

  /** Tight, controlled (parallax, scroll-linked) */
  tight: {
    damping: 25,
    stiffness: 500,
    mass: 0.5,
  },
} as const;

// ─── Timing Presets ────────────────────────────────────────

export const Duration = {
  fast: 150,
  normal: 250,
  slow: 400,
  entrance: 350,
  exit: 200,
} as const;

export const Easings = {
  /** Standard ease for most transitions */
  standard: Easing.bezier(0.4, 0.0, 0.2, 1.0),
  /** Deceleration for entering elements */
  decelerate: Easing.bezier(0.0, 0.0, 0.2, 1.0),
  /** Acceleration for exiting elements */
  accelerate: Easing.bezier(0.4, 0.0, 1.0, 1.0),
  /** Sharp for small UI changes */
  sharp: Easing.bezier(0.4, 0.0, 0.6, 1.0),
} as const;

// ─── Entering Animation Factories ──────────────────────────

const STAGGER_DELAY = 60;

/**
 * Create a staggered fade-in-up animation for list/grid items.
 * @param index - Item index in the list (for stagger delay)
 * @param baseDelay - Additional base delay before stagger starts
 */
export function staggerFadeInUp(index: number, baseDelay = 0) {
  return FadeInUp
    .delay(baseDelay + index * STAGGER_DELAY)
    .duration(Duration.entrance)
    .springify()
    .damping(18)
    .stiffness(200);
}

/**
 * Create a staggered fade-in animation without vertical movement.
 */
export function staggerFadeIn(index: number, baseDelay = 0) {
  return FadeIn
    .delay(baseDelay + index * STAGGER_DELAY)
    .duration(Duration.entrance);
}

/**
 * Create a staggered fade-in-down animation (for headers, top content).
 */
export function staggerFadeInDown(index: number, baseDelay = 0) {
  return FadeInDown
    .delay(baseDelay + index * STAGGER_DELAY)
    .duration(Duration.entrance)
    .springify()
    .damping(18)
    .stiffness(200);
}

/**
 * Create a slide-in-right animation (for navigation transitions).
 */
export function slideInRight(delay = 0) {
  return SlideInRight
    .delay(delay)
    .duration(Duration.entrance)
    .springify()
    .damping(20)
    .stiffness(200);
}

// ─── Shared Value Helpers ──────────────────────────────────

/**
 * Animated spring with snappy config.
 */
export function springTo(value: number, config?: { damping?: number; stiffness?: number; mass?: number }) {
  return withSpring(value, {
    damping: config?.damping ?? Springs.snappy.damping,
    stiffness: config?.stiffness ?? Springs.snappy.stiffness,
    mass: config?.mass ?? Springs.snappy.mass,
  });
}

/**
 * Animated timing with standard easing.
 */
export function timingTo(value: number, config?: Partial<WithTimingConfig>) {
  return withTiming(value, {
    duration: Duration.normal,
    easing: Easings.standard,
    ...config,
  });
}

// ─── Parallax Config ───────────────────────────────────────

export const Parallax = {
  /** Hero image parallax ratio (0 = no parallax, 1 = full scroll speed) */
  heroRatio: 0.5,
  /** Max overscroll stretch for hero images */
  maxStretch: 80,
  /** Header collapse threshold */
  headerCollapse: 200,
} as const;
