import * as Haptics from "expo-haptics";
import { useCallback } from "react";

/**
 * Semantic haptic feedback hook.
 *
 * Provides named haptic actions tied to product interactions,
 * ensuring consistent tactile feedback throughout the app.
 *
 * Usage:
 *   const haptics = useHaptics();
 *   haptics.success();  // booking confirmed
 *   haptics.light();    // tab press, chip select
 *   haptics.selection(); // date/slot picked
 */
export function useHaptics() {
  /** Heavy success — booking confirmed, payment success, wishlist added */
  const success = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  /** Light tap — tab press, chip select, menu item */
  const light = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  /** Medium tap — card press, button press */
  const medium = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  /** Heavy tap — important confirmations */
  const heavy = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, []);

  /** Warning — destructive actions, validation errors */
  const warning = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  /** Error — failed action, network error */
  const error = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }, []);

  /** Selection tick — date picker, slot selector, stepper */
  const selection = useCallback(() => {
    Haptics.selectionAsync();
  }, []);

  return {
    success,
    light,
    medium,
    heavy,
    warning,
    error,
    selection,
  };
}
