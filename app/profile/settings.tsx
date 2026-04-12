import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { logout } from "@/redux/slices/authSlice";
import { clearTokens } from "@/utils/tokenStorage";

export default function SettingsScreen() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.profile);

  const [notifications, setNotifications] = useState(true);

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await clearTokens();
          dispatch(logout());
          router.replace("/");
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action is permanent and cannot be undone. All your data will be deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            // TODO: Call delete account API
            Alert.alert("Coming Soon", "Account deletion will be available soon.");
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={24} color={c.text} />
        </Pressable>
        <AppText variant="h3">Settings</AppText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Profile section */}
        <View style={styles.section}>
          <AppText variant="label" color="textSecondary" style={styles.sectionTitle}>
            PROFILE
          </AppText>
          <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
            <View style={styles.fieldRow}>
              <AppText variant="body" color="textSecondary">Name</AppText>
              <AppText variant="bodyMedium">{user?.name || "—"}</AppText>
            </View>
            <View style={[styles.divider, { backgroundColor: c.border }]} />
            <View style={styles.fieldRow}>
              <AppText variant="body" color="textSecondary">Email</AppText>
              <AppText variant="bodyMedium">{user?.email || "—"}</AppText>
            </View>
            <View style={[styles.divider, { backgroundColor: c.border }]} />
            <View style={styles.fieldRow}>
              <AppText variant="body" color="textSecondary">Phone</AppText>
              <AppText variant="bodyMedium">{user?.phone || "—"}</AppText>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <AppText variant="label" color="textSecondary" style={styles.sectionTitle}>
            PREFERENCES
          </AppText>
          <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
            <View style={styles.fieldRow}>
              <AppText variant="body">Push Notifications</AppText>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: c.border, true: c.primary }}
              />
            </View>
          </View>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <AppText variant="label" color="textSecondary" style={styles.sectionTitle}>
            ACCOUNT
          </AppText>
          <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Pressable style={styles.fieldRow} onPress={handleLogout}>
              <AppText variant="body" style={{ color: Colors.error }}>
                Log Out
              </AppText>
              <Feather name="log-out" size={18} color={Colors.error} />
            </Pressable>
            <View style={[styles.divider, { backgroundColor: c.border }]} />
            <Pressable style={styles.fieldRow} onPress={handleDeleteAccount}>
              <AppText variant="body" style={{ color: Colors.error }}>
                Delete Account
              </AppText>
              <Feather name="trash-2" size={18} color={Colors.error} />
            </Pressable>
          </View>
        </View>

        <AppText
          variant="caption"
          color="textTertiary"
          align="center"
          style={{ marginTop: Spacing["2xl"] }}
        >
          Safarify v1.0.0 • Made with ❤ in India
        </AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: 60,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  divider: {
    height: 0.5,
    marginLeft: Spacing.lg,
  },
});
