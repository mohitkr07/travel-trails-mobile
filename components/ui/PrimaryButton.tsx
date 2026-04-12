import { Colors, Radius } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean | string;
  width?: number | string;
  style?: ViewStyle;
  variant?: "gradient" | "outline";
};

const PrimaryButton = ({
  label,
  onPress,
  disabled,
  width,
  style,
  loading,
  variant = "gradient",
}: PrimaryButtonProps) => {
  const { colors } = useTheme();
  const c = colors as TColors;
  const isLoading = loading === "loading" || loading === true;

  if (variant === "outline") {
    return (
      <View style={[{ width: width || "100%" }, style]}>
        <Pressable
          onPress={onPress}
          disabled={disabled || isLoading}
          style={({ pressed }) => [
            styles.outlineButton,
            { borderColor: Colors.primary },
            pressed && { opacity: 0.8 },
            disabled && { borderColor: c.backgroundDisabled, opacity: 0.6 },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Text
              style={[
                styles.outlineText,
                { color: disabled ? c.textDisabled : Colors.primary },
              ]}
            >
              {label}
            </Text>
          )}
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[{ width: width || "100%" }, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled || isLoading}
        style={({ pressed }) => [
          styles.buttonWrapper,
          pressed && !disabled && { transform: [{ scale: 0.98 }] },
        ]}
      >
        <LinearGradient
          colors={
            disabled
              ? [c.backgroundDisabled, c.backgroundDisabled]
              : [Colors.primary, Colors.primaryLight]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text
              style={[
                styles.buttonText,
                { color: disabled ? c.textDisabled : Colors.white },
              ]}
            >
              {label}
            </Text>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
};

export default PrimaryButton;

const styles = StyleSheet.create({
  buttonWrapper: {
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  gradient: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  buttonText: {
    ...Typography.button,
    fontSize: 16,
    letterSpacing: 0.5,
  },
  outlineButton: {
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
  },
  outlineText: {
    ...Typography.button,
    fontSize: 16,
    letterSpacing: 0.5,
  },
});
