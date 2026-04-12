import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import AppText from "./AppText";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

/**
 * Styled text input with label, error state, icons, and focus animation.
 */
export default function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  ...rest
}: InputProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const [focused, setFocused] = useState(false);
  const borderColor = useSharedValue(c.border);

  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
  }));

  const handleFocus = () => {
    setFocused(true);
    borderColor.value = withTiming(error ? Colors.error : c.primary, {
      duration: 200,
    });
  };

  const handleBlur = () => {
    setFocused(false);
    borderColor.value = withTiming(error ? Colors.error : c.border, {
      duration: 200,
    });
  };

  return (
    <View style={containerStyle}>
      {label && (
        <AppText
          variant="captionMedium"
          color="textSecondary"
          style={styles.label}
        >
          {label}
        </AppText>
      )}
      <Animated.View
        style={[
          styles.inputContainer,
          {
            backgroundColor: c.surface,
            borderColor: error ? Colors.error : c.border,
          },
          animatedBorder,
        ]}
      >
        {leftIcon && <View style={styles.icon}>{leftIcon}</View>}
        <TextInput
          style={[
            styles.input,
            Typography.body,
            { color: c.text },
            style,
          ]}
          placeholderTextColor={c.textTertiary}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />
        {rightIcon && <View style={styles.icon}>{rightIcon}</View>}
      </Animated.View>
      {error && (
        <AppText variant="caption" color={Colors.error} style={styles.message}>
          {error}
        </AppText>
      )}
      {hint && !error && (
        <AppText variant="caption" color="textTertiary" style={styles.message}>
          {hint}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Radius.md,
    borderWidth: 1.5,
    height: 52,
    paddingHorizontal: Spacing.lg,
  },
  input: {
    flex: 1,
    height: "100%",
  },
  icon: {
    marginRight: Spacing.sm,
  },
  message: {
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
});
