import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { requestOtpViaEmail, requestOtpViaPhone } from "@/networking/auth";
import {
  setBottomSheetContentType,
  setChipMsg,
  setLoginMethod,
} from "@/redux/slices/appSlice";
import { setCountryCode, setEmail, setMobile } from "@/redux/slices/authSlice";
import { TColors } from "@/types/theme";
import { isValidEmail } from "@/utils/validation";
import { useHaptics } from "@/hooks/useHaptics";
import { useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableWithoutFeedback,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";

export default function Login() {
  const dispatch = useAppDispatch();
  const { colors, dark } = useTheme();
  const c = colors as TColors;
  const { loginMethod } = useAppSelector((state) => state.app);
  const {
    requestOtpLoading,
    email,
    mobile,
    countryCode: _cc,
  } = useAppSelector((state) => state.auth);
  const countryCode = _cc || "91";
  const [isFocused, setIsFocused] = useState(false);
  const isLoading = requestOtpLoading === "loading";
  const haptics = useHaptics();

  const toggleLoginMethod = () => {
    haptics.selection();
    dispatch(setLoginMethod(loginMethod === "phone" ? "email" : "phone"));
    dispatch(setEmail(""));
    dispatch(setMobile(""));
  };

  const handleOtpSent = async () => {
    Keyboard.dismiss();

    if (loginMethod === "phone" && mobile.length === 10) {
      try {
        await dispatch(
          requestOtpViaPhone({ phone: mobile, countryCode }),
        ).unwrap();
        haptics.success();
        dispatch(setBottomSheetContentType("otpVerify"));
      } catch (error: any) {
        dispatch(
          setChipMsg(typeof error === "string" ? error : "Failed to send OTP"),
        );
      }
    } else if (loginMethod === "email" && isValidEmail(email)) {
      try {
        await dispatch(requestOtpViaEmail(email)).unwrap();
        haptics.success();
        dispatch(setBottomSheetContentType("otpVerify"));
      } catch (error: any) {
        dispatch(
          setChipMsg(typeof error === "string" ? error : "Failed to send OTP"),
        );
      }
    }
  };

  const handleChangeText = (text: string) => {
    if (loginMethod === "phone") {
      dispatch(setMobile(text));
    } else {
      dispatch(setEmail(text));
    }
  };

  const isInputValid =
    loginMethod === "phone"
      ? mobile.length === 10
      : !!email && isValidEmail(email);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.inner}>
            {/* ── Header ── */}
            <Animated.View entering={FadeInUp.delay(100)} style={styles.header}>
              <View style={styles.logoContainer}>
                <LinearGradient
                  colors={[Colors.primary, Colors.primaryLight]}
                  style={styles.logoBadge}
                >
                  <Text style={styles.logoEmoji}>🏔️</Text>
                </LinearGradient>
              </View>
              <Text style={[styles.title, { color: c.text }]}>
                Welcome to Safarify
              </Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                {loginMethod === "phone"
                  ? "Enter your mobile number to continue"
                  : "Enter your email address to continue"}
              </Text>
            </Animated.View>

            {/* ── Input Card ── */}
            <Animated.View
              entering={FadeInDown.delay(200)}
              style={[
                styles.inputCard,
                {
                  backgroundColor: c.card,
                  borderColor: isFocused ? Colors.primary : c.border,
                  ...Shadows.md,
                },
              ]}
            >
              {loginMethod === "phone" ? (
                <View style={styles.inputRow}>
                  <Pressable
                    style={[styles.countryPill, { backgroundColor: c.surface }]}
                  >
                    <Text style={[styles.flag]}>🇮🇳</Text>
                    <Text style={[styles.countryCodeText, { color: c.text }]}>
                      +{countryCode}
                    </Text>
                  </Pressable>
                  <View
                    style={[styles.inputDivider, { backgroundColor: c.border }]}
                  />
                  <TextInput
                    style={[styles.input, { color: c.text }]}
                    placeholder="Mobile number"
                    placeholderTextColor={c.textTertiary}
                    keyboardType="phone-pad"
                    value={mobile}
                    onChangeText={handleChangeText}
                    maxLength={10}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    autoFocus
                  />
                </View>
              ) : (
                <View style={styles.inputRow}>
                  <View
                    style={[styles.emailIcon, { backgroundColor: c.surface }]}
                  >
                    <Feather name="mail" size={18} color={c.textTertiary} />
                  </View>
                  <TextInput
                    style={[styles.input, { color: c.text, paddingLeft: 12 }]}
                    placeholder="Email address"
                    placeholderTextColor={c.textTertiary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={handleChangeText}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    autoFocus
                  />
                </View>
              )}
            </Animated.View>

            {/* ── Send OTP Button ── */}
            <Animated.View
              entering={FadeInDown.delay(300)}
              style={{ width: "100%" }}
            >
              <Pressable
                onPress={handleOtpSent}
                disabled={!isInputValid || isLoading}
                style={({ pressed }) => [
                  styles.sendButton,
                  (!isInputValid || isLoading) && styles.sendButtonDisabled,
                  pressed && isInputValid && { transform: [{ scale: 0.98 }] },
                ]}
              >
                <LinearGradient
                  colors={
                    isInputValid && !isLoading
                      ? [Colors.primary, Colors.primaryLight]
                      : [c.backgroundDisabled, c.backgroundDisabled]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.sendButtonGradient}
                >
                  <Text
                    style={[
                      styles.sendButtonText,
                      { color: isInputValid ? Colors.white : c.textDisabled },
                    ]}
                  >
                    {isLoading ? "Sending..." : "Send OTP"}
                  </Text>
                  {!isLoading && (
                    <Feather
                      name="arrow-right"
                      size={18}
                      color={isInputValid ? Colors.white : c.textDisabled}
                    />
                  )}
                </LinearGradient>
              </Pressable>
            </Animated.View>

            {/* ── Divider ── */}
            <Animated.View
              entering={FadeInDown.delay(400)}
              style={styles.dividerRow}
            >
              <View
                style={[styles.dividerLine, { backgroundColor: c.border }]}
              />
              <Text style={[styles.dividerText, { color: c.textTertiary }]}>
                or continue with
              </Text>
              <View
                style={[styles.dividerLine, { backgroundColor: c.border }]}
              />
            </Animated.View>

            {/* ── Alternate Login ── */}
            <Animated.View
              entering={FadeInDown.delay(500)}
              style={styles.alternateRow}
            >
              <Pressable
                style={[
                  styles.altButton,
                  { backgroundColor: c.surface, borderColor: c.border },
                ]}
                onPress={toggleLoginMethod}
              >
                <Feather
                  name={loginMethod === "phone" ? "mail" : "smartphone"}
                  size={20}
                  color={c.text}
                />
                <Text style={[styles.altButtonText, { color: c.text }]}>
                  {loginMethod === "phone" ? "Email" : "Phone"}
                </Text>
              </Pressable>
            </Animated.View>

            <View style={{ flex: 1 }} />

            {/* ── Terms ── */}
            <Animated.View entering={FadeInDown.delay(600)}>
              <Text style={[styles.terms, { color: c.textTertiary }]}>
                By signing up, you agree to our{" "}
                <Text style={{ color: c.primary }}>Terms of Service</Text> and{" "}
                <Text style={{ color: c.primary }}>Privacy Policy</Text>
              </Text>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginTop: 32,
    marginBottom: 32,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logoEmoji: {
    fontSize: 36,
  },
  title: {
    ...Typography.h1,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.body,
    textAlign: "center",
  },
  inputCard: {
    width: "100%",
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    marginBottom: 20,
    overflow: "hidden",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
  },
  countryPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    height: "100%",
    gap: 4,
  },
  flag: {
    fontSize: 18,
  },
  countryCodeText: {
    ...Typography.bodyMedium,
    fontSize: 15,
  },
  inputDivider: {
    width: 1,
    height: 28,
  },
  input: {
    flex: 1,
    ...Typography.body,
    fontSize: 16,
    paddingHorizontal: 14,
    height: "100%",
  },
  emailIcon: {
    width: 44,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButton: {
    width: "100%",
    borderRadius: Radius.lg,
    overflow: "hidden",
    marginBottom: 24,
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  sendButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  sendButtonText: {
    ...Typography.button,
    fontSize: 16,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    ...Typography.caption,
    marginHorizontal: 16,
  },
  alternateRow: {
    flexDirection: "row",
    gap: 12,
  },
  altButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 8,
  },
  altButtonText: {
    ...Typography.bodyMedium,
  },
  terms: {
    ...Typography.caption,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
});
