import { staggerFadeInUp } from "@/constants/motion";
import React from "react";
import { ViewStyle } from "react-native";
import Animated from "react-native-reanimated";

interface AnimatedSectionProps {
  /** Index in parent list for stagger delay calculation */
  index?: number;
  /** Additional base delay before stagger starts (ms) */
  baseDelay?: number;
  /** Children to render inside the animated container */
  children: React.ReactNode;
  /** Optional style override */
  style?: ViewStyle;
}

/**
 * Animated wrapper that applies a staggered fade-in-up entrance animation.
 *
 * Usage:
 *   <AnimatedSection index={0}>
 *     <SectionHeader ... />
 *     <TourList ... />
 *   </AnimatedSection>
 *   <AnimatedSection index={1}>
 *     <SectionHeader ... />
 *     <TourList ... />
 *   </AnimatedSection>
 */
export default function AnimatedSection({
  index = 0,
  baseDelay = 100,
  children,
  style,
}: AnimatedSectionProps) {
  return (
    <Animated.View entering={staggerFadeInUp(index, baseDelay)} style={style}>
      {children}
    </Animated.View>
  );
}
