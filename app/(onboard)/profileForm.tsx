import CustomHeader from "@/components/ui/CustomHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { onboardProfileAsync } from "@/networking/profile";
import { setChipMsg } from "@/redux/slices/appSlice";
import { logout } from "@/redux/slices/authSlice";
import { TColors } from "@/types/theme";
import DateTimePicker from "@react-native-community/datetimepicker";
import Feather from "@react-native-vector-icons/feather";
import { useTheme } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const GENDERS = [
  { key: "MALE", label: "Male", icon: "👨" },
  { key: "FEMALE", label: "Female", icon: "👩" },
  { key: "OTHER", label: "Other", icon: "🧑" },
];

const ProfileForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const c = colors as TColors;
  const { onboardLoading } = useAppSelector((state) => state.profile);

  const [name, setName] = useState("");
  const [dob, setDob] = useState<Date | null>(null);
  const [gender, setGender] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canProceed = name.trim().length >= 2;

  const showLeaveAlert = () => {
    Alert.alert(
      "Leave Setup?",
      "Your profile won't be saved if you leave now.",
      [
        { text: "Stay", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => dispatch(logout()),
        },
      ],
    );
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      e.preventDefault();
      showLeaveAlert();
    });
    return unsubscribe;
  }, [navigation]);

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleNext = async () => {
    if (!canProceed) return;
    setIsSubmitting(true);

    try {
      await dispatch(
        onboardProfileAsync({
          name: name.trim(),
          dob: dob?.toISOString(),
          gender: gender || undefined,
        }),
      ).unwrap();

      router.push("/preferredDestination");
    } catch (err: any) {
      const msg = typeof err === "string" ? err : "Failed to save profile";
      dispatch(setChipMsg(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <CustomHeader
        title="Tell us about you"
        subtitle="We'll personalize your travel experience"
        step={{ current: 1, total: 4 }}
        onBackPress={showLeaveAlert}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── Name Field ── */}
            <Animated.View
              entering={FadeInDown.delay(100).duration(400)}
              style={styles.fieldGroup}
            >
              <Text style={[styles.fieldLabel, { color: c.textSecondary }]}>
                What should we call you? *
              </Text>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: c.inputBackground,
                    borderColor: name ? Colors.primary : c.border,
                  },
                ]}
              >
                <Feather
                  name="user"
                  size={18}
                  color={name ? Colors.primary : c.textTertiary}
                />
                <TextInput
                  style={[styles.textInput, { color: c.text }]}
                  placeholder="Your name"
                  placeholderTextColor={c.textTertiary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  autoFocus
                />
              </View>
            </Animated.View>

            {/* ── Date of Birth ── */}
            <Animated.View
              entering={FadeInDown.delay(200).duration(400)}
              style={styles.fieldGroup}
            >
              <Text style={[styles.fieldLabel, { color: c.textSecondary }]}>
                Date of birth
              </Text>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: c.inputBackground,
                    borderColor: dob ? Colors.primary : c.border,
                  },
                ]}
              >
                <Feather
                  name="calendar"
                  size={18}
                  color={dob ? Colors.primary : c.textTertiary}
                />
                <Text
                  style={[
                    styles.dateText,
                    { color: dob ? c.text : c.textTertiary },
                  ]}
                >
                  {dob ? formatDate(dob) : "Select date"}
                </Text>
              </Pressable>
              {showDatePicker && (
                <DateTimePicker
                  value={dob || new Date(2000, 0, 1)}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  maximumDate={new Date()}
                  onChange={(_, selectedDate) => {
                    setShowDatePicker(Platform.OS === "ios");
                    if (selectedDate) setDob(selectedDate);
                  }}
                  accentColor={Colors.primary}
                />
              )}
            </Animated.View>

            {/* ── Gender ── */}
            <Animated.View
              entering={FadeInDown.delay(300).duration(400)}
              style={styles.fieldGroup}
            >
              <Text style={[styles.fieldLabel, { color: c.textSecondary }]}>
                Gender
              </Text>
              <View style={styles.genderRow}>
                {GENDERS.map((g) => (
                  <Pressable
                    key={g.key}
                    onPress={() => setGender(g.key)}
                    style={[
                      styles.genderChip,
                      {
                        backgroundColor:
                          gender === g.key
                            ? `${Colors.primary}15`
                            : c.inputBackground,
                        borderColor:
                          gender === g.key ? Colors.primary : c.border,
                      },
                    ]}
                  >
                    <Text style={styles.genderIcon}>{g.icon}</Text>
                    <Text
                      style={[
                        styles.genderLabel,
                        {
                          color:
                            gender === g.key ? Colors.primary : c.textSecondary,
                        },
                      ]}
                    >
                      {g.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Animated.View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      <Animated.View entering={FadeInDown.delay(400).duration(400)}>
        <PrimaryButton
          label="Continue"
          onPress={handleNext}
          disabled={!canProceed}
          loading={isSubmitting || onboardLoading}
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
  fieldGroup: {
    marginBottom: Spacing["2xl"],
  },
  fieldLabel: {
    ...Typography.captionMedium,
    marginBottom: Spacing.sm,
    marginLeft: 2,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    height: 54,
    gap: Spacing.md,
  },
  textInput: {
    flex: 1,
    ...Typography.body,
    height: "100%",
  },
  dateText: {
    ...Typography.body,
    flex: 1,
  },
  genderRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  genderChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    gap: Spacing.sm,
  },
  genderIcon: {
    fontSize: 18,
  },
  genderLabel: {
    ...Typography.bodyMedium,
  },
});

export default ProfileForm;
