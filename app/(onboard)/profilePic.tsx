import CustomHeader from "@/components/ui/CustomHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { setIsOnboardingComplete } from "@/redux/slices/authSlice";
import { setChipMsg } from "@/redux/slices/appSlice";
import { TColors } from "@/types/theme";
import Feather from "@react-native-vector-icons/feather";
import { useTheme } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const ProfilePic: React.FC = () => {
  const { colors } = useTheme();
  const c = colors as TColors;
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.profile);
  const [image, setImage] = useState<string | null>(null);

  const displayName = user?.name || "Traveler";

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleFinish = () => {
    // TODO: Upload avatar if selected via updateAvatarAsync
    dispatch(setIsOnboardingComplete(true));
    dispatch(setChipMsg("You're all set! 🎉"));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <CustomHeader title="" step={{ current: 4, total: 4 }} />

      <View style={styles.content}>
        {/* ── Welcome Message ── */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(500)}
          style={styles.welcomeSection}
        >
          <Text style={styles.wave}>👋</Text>
          <Text style={[styles.welcomeTitle, { color: c.text }]}>
            Welcome, {displayName}!
          </Text>
          <Text style={[styles.welcomeSubtitle, { color: c.textSecondary }]}>
            Add a profile picture so fellow travelers can recognize you
          </Text>
        </Animated.View>

        {/* ── Avatar Upload ── */}
        <Animated.View
          entering={FadeIn.delay(300).duration(500)}
          style={styles.avatarSection}
        >
          <Pressable
            onPress={pickImage}
            style={({ pressed }) => [
              styles.avatarFrame,
              {
                borderColor: image ? Colors.primary : c.border,
                backgroundColor: image ? "transparent" : c.inputBackground,
              },
              pressed && { transform: [{ scale: 0.96 }] },
            ]}
          >
            {image ? (
              <Image source={{ uri: image }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Feather name="camera" size={32} color={c.textTertiary} />
              </View>
            )}

            {/* Edit badge */}
            <View
              style={[styles.editBadge, { backgroundColor: Colors.primary }]}
            >
              <Feather
                name={image ? "edit-2" : "plus"}
                size={14}
                color={Colors.white}
              />
            </View>
          </Pressable>

          <Text style={[styles.tapHint, { color: c.textTertiary }]}>
            {image ? "Tap to change" : "Tap to upload"}
          </Text>
        </Animated.View>

        {/* ── Social Proof ── */}
        <Animated.View
          entering={FadeInUp.delay(500).duration(400)}
          style={[styles.proofCard, { backgroundColor: c.inputBackground }]}
        >
          <Text style={styles.proofEmoji}>📸</Text>
          <Text style={[styles.proofText, { color: c.textSecondary }]}>
            Travelers with photos get{" "}
            <Text style={{ color: c.text, fontWeight: "700" }}>
              2.5x more connections
            </Text>
          </Text>
        </Animated.View>
      </View>

      {/* ── CTA ── */}
      <Animated.View entering={FadeInUp.delay(600).duration(400)}>
        <PrimaryButton
          label={image ? "Let's Explore! 🚀" : "Skip for now"}
          onPress={handleFinish}
          variant={image ? "gradient" : "outline"}
          style={{ marginBottom: Spacing.md }}
        />
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.xl,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing["3xl"],
  },
  welcomeSection: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  wave: {
    fontSize: 40,
    marginBottom: Spacing.xs,
  },
  welcomeTitle: {
    ...Typography.h1,
    textAlign: "center",
  },
  welcomeSubtitle: {
    ...Typography.body,
    textAlign: "center",
    paddingHorizontal: Spacing.xl,
  },
  avatarSection: {
    alignItems: "center",
    gap: Spacing.md,
  },
  avatarFrame: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 70,
  },
  avatarPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  editBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.sm,
  },
  tapHint: {
    ...Typography.caption,
  },
  proofCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.md,
  },
  proofEmoji: {
    fontSize: 24,
  },
  proofText: {
    ...Typography.body,
    flex: 1,
  },
});

export default ProfilePic;
