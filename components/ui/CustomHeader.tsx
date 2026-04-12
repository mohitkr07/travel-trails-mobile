import { Colors, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { TColors } from "@/types/theme";
import Feather from "@react-native-vector-icons/feather";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type CustomHeaderProps = {
  title: string;
  subtitle?: string;
  onBackPress?: () => void;
  step?: { current: number; total: number };
};

const CustomHeader = ({
  title,
  subtitle,
  onBackPress,
  step,
}: CustomHeaderProps) => {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();

  return (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => (onBackPress ? onBackPress() : router.back())}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: c.inputBackground },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Feather name="arrow-left" size={20} color={c.text} />
        </Pressable>

        {step && (
          <View style={styles.stepContainer}>
            <View
              style={[styles.stepTrack, { backgroundColor: c.inputBackground }]}
            >
              <View
                style={[
                  styles.stepFill,
                  {
                    backgroundColor: Colors.primary,
                    width: `${(step.current / step.total) * 100}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.stepText, { color: c.textTertiary }]}>
              {step.current}/{step.total}
            </Text>
          </View>
        )}
      </View>

      {title ? (
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: c.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: c.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  stepContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  stepTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  stepFill: {
    height: "100%",
    borderRadius: 2,
  },
  stepText: {
    ...Typography.caption,
  },
  textContainer: {
    gap: 4,
  },
  title: {
    ...Typography.h2,
  },
  subtitle: {
    ...Typography.body,
  },
});

export default CustomHeader;
