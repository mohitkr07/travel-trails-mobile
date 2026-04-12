import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { useGetCustomerDashboardCountsQuery } from "@/networking/endpoints/analytics.api";
import { useGetProfileQuery } from "@/networking/endpoints/profile.api";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { logout } from "@/redux/slices/authSlice";
import { clearTokens } from "@/utils/tokenStorage";

interface MenuItem {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  route?: string;
  onPress?: () => void;
  danger?: boolean;
}

export default function ProfileTab() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  const { data: profile, refetch: refetchProfile } = useGetProfileQuery(undefined, {
    skip: !isAuthenticated,
  });
  const {
    data: counts,
    isLoading: countsLoading,
    refetch: refetchCounts,
  } = useGetCustomerDashboardCountsQuery(undefined, {
    skip: !isAuthenticated,
  });

  const handleRefresh = useCallback(async () => {
    await Promise.all([refetchProfile(), refetchCounts()]);
  }, [refetchProfile, refetchCounts]);

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await clearTokens();
          dispatch(logout());
        },
      },
    ]);
  };

  const menuItems: MenuItem[] = [
    { icon: "star", label: "My Reviews", route: "/profile/reviews" },
    { icon: "message-circle", label: "My Enquiries", route: "/profile/enquiries" },
    { icon: "settings", label: "Settings", route: "/profile/settings" },
    { icon: "help-circle", label: "Help & Support" },
    { icon: "info", label: "About Safarify" },
    { icon: "log-out", label: "Log Out", onPress: handleLogout, danger: true },
  ];

  if (!isAuthenticated) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top }]}>
        <View style={styles.authPrompt}>
          <Feather name="user" size={56} color={c.textTertiary} />
          <AppText variant="h2" align="center">
            Welcome to Safarify
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            Sign in to manage your bookings, reviews, and more.
          </AppText>
          <Button
            label="Sign In"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.push("/(auth)/login" as any)}
            style={{ marginTop: Spacing.lg }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={handleRefresh}
            tintColor={c.primary}
          />
        }
      >
        {/* Profile header */}
        <View style={[styles.profileHeader, { paddingTop: insets.top + Spacing.xl }]}>
          <View style={[styles.avatar, { backgroundColor: c.surface }]}>
            {profile?.profilePic ? (
              <Image
                source={{ uri: profile.profilePic }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <Feather name="user" size={36} color={c.textTertiary} />
            )}
          </View>
          <AppText variant="h2">{profile?.name || "Traveler"}</AppText>
          <AppText variant="caption" color="textSecondary">
            {profile?.email || ""}
          </AppText>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {countsLoading ? (
            [1, 2, 3].map((i) => (
              <View key={i} style={styles.stat}>
                <Skeleton width={40} height={24} />
                <Skeleton width={60} height={12} />
              </View>
            ))
          ) : (
            <>
              <View style={styles.stat}>
                <AppText variant="h2" color="primary">
                  {counts?.bookingCount || 0}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Bookings
                </AppText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: c.border }]} />
              <View style={styles.stat}>
                <AppText variant="h2" color="primary">
                  {counts?.reviewCount || 0}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Reviews
                </AppText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: c.border }]} />
              <View style={styles.stat}>
                <AppText variant="h2" color="primary">
                  {counts?.enquiryCount || 0}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Enquiries
                </AppText>
              </View>
            </>
          )}
        </View>

        {/* Menu */}
        <Card flat style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.label}
              onPress={item.onPress || (() => item.route && router.push(item.route as any))}
              style={[
                styles.menuItem,
                idx < menuItems.length - 1 && {
                  borderBottomWidth: 0.5,
                  borderBottomColor: c.border,
                },
              ]}
            >
              <View style={styles.menuLeft}>
                <Feather
                  name={item.icon}
                  size={20}
                  color={item.danger ? Colors.error : c.textSecondary}
                />
                <AppText
                  variant="body"
                  style={{ color: item.danger ? Colors.error : c.text }}
                >
                  {item.label}
                </AppText>
              </View>
              <Feather name="chevron-right" size={18} color={c.textTertiary} />
            </Pressable>
          ))}
        </Card>

        <AppText
          variant="caption"
          color="textTertiary"
          align="center"
          style={{ marginTop: Spacing.xl }}
        >
          Safarify v1.0.0
        </AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  authPrompt: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["3xl"],
    gap: Spacing.md,
  },
  profileHeader: {
    alignItems: "center",
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  avatarImage: { width: 80, height: 80 },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl,
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    ...Shadows.sm,
    backgroundColor: "transparent",
  },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  statDivider: { width: 1, height: 32 },
  menuCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
});