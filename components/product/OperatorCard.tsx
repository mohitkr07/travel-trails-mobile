/**
 * OperatorCard — Compact operator info with verified badge and chevron.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { TourOperator } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface OperatorCardProps {
  operator: TourOperator;
}

export default function OperatorCard({ operator }: OperatorCardProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const router = useRouter();

  return (
    <Pressable
      style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}
      onPress={() => {
        if (operator.publicSlug) {
          router.push(`/operator/${operator.publicSlug}` as any);
        }
      }}
    >
      {/* Logo */}
      {operator.logo ? (
        <Image
          source={{ uri: operator.logo }}
          style={styles.logo}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.logo, { backgroundColor: c.surface, alignItems: "center", justifyContent: "center" }]}>
          <Feather name="briefcase" size={16} color={c.textTertiary} />
        </View>
      )}

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <AppText variant="subtitle" numberOfLines={1} style={{ flex: 1 }}>
            {operator.businessName}
          </AppText>
          {operator.isVerified && (
            <Feather name="check-circle" size={14} color={Colors.success} />
          )}
        </View>
        <View style={styles.metaRow}>
          {operator.yearsOfExperience != null && operator.yearsOfExperience > 0 && (
            <AppText variant="caption" color="textSecondary">
              {operator.yearsOfExperience}+ years
            </AppText>
          )}
          {operator.tourCount != null && operator.tourCount > 0 && (
            <AppText variant="caption" color="textSecondary">
              • {operator.tourCount} tours
            </AppText>
          )}
        </View>
      </View>

      {/* Chevron */}
      <Feather name="chevron-right" size={18} color={c.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    gap: Spacing.md,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    overflow: "hidden",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
