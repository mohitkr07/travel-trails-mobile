import { Colors, Radius, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { verifyOtpViaEmail, verifyOtpViaPhone } from "@/networking/auth";
import { requestOtpViaEmail, requestOtpViaPhone } from "@/networking/auth";
import { setBottomSheetIndex, setChipMsg } from "@/redux/slices/appSlice";
import {
  loginSuccess,
  setIsOnboardingComplete,
} from "@/redux/slices/authSlice";
import { TColors } from "@/types/theme";
import { saveTokens } from "@/utils/tokenStorage";
import {
  BottomSheetTextInput,
  TouchableWithoutFeedback,
} from "@gorhom/bottom-sheet";
import { useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import API from "@/networking/axios";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 30;

type OTPVerifyProps = {
  closeBottomSheet: () => void;
};

const OTPVerify = ({ closeBottomSheet }: OTPVerifyProps) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const c = colors as TColors;
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const { bottomSheetIndex, loginMethod } = useAppSelector(
    (state) => state.app,
  );
  const {
    mobile,
    email,
    countryCode: _cc,
    verifyOtpLoading,
  } = useAppSelector((state) => state.auth);
  const countryCode = _cc || "91";

  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN);
  const [isResending, setIsResending] = useState(false);
  const isLoading = verifyOtpLoading === "loading";

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  useEffect(() => {
    if (bottomSheetIndex !== -1) {
      setResendTimer(RESEND_COOLDOWN);
      const timeout = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 300);
      return () => clearTimeout(timeout);
    } else {
      setOtp(Array(OTP_LENGTH).fill(""));
      setResendTimer(RESEND_COOLDOWN);
    }
  }, [bottomSheetIndex]);

  const isOtpComplete = otp.every((d) => d !== "");

  const handleChange = useCallback(
    (text: string, index: number) => {
      if (text.length === OTP_LENGTH) {
        const digits = text.split("").slice(0, OTP_LENGTH);
        setOtp(digits);
        inputRefs.current[OTP_LENGTH - 1]?.focus();
        return;
      }

      if (text.length > 1) {
        const newOtp = [...otp];
        const chars = text.split("");
        for (let i = 0; i < chars.length && index + i < OTP_LENGTH; i++) {
          newOtp[index + i] = chars[i];
        }
        setOtp(newOtp);
        const nextIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
        inputRefs.current[nextIdx]?.focus();
        return;
      }

      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);
      if (text && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp],
  );

  const handleKeyPress = useCallback(
    (e: any, index: number) => {
      if (!otp[index] && e.nativeEvent.key === "Backspace" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [otp],
  );

  const handleEditContact = () => {
    closeBottomSheet();
  };

  const handleResend = useCallback(async () => {
    if (resendTimer > 0 || isResending) return;
    setIsResending(true);
    try {
      if (loginMethod === "phone") {
        await dispatch(
          requestOtpViaPhone({ phone: mobile, countryCode }),
        ).unwrap();
      } else {
        await dispatch(requestOtpViaEmail(email)).unwrap();
      }
      setResendTimer(RESEND_COOLDOWN);
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      dispatch(setChipMsg("OTP resent"));
    } catch {
      dispatch(setChipMsg("Failed to resend OTP"));
    } finally {
      setIsResending(false);
    }
  }, [
    resendTimer,
    isResending,
    loginMethod,
    mobile,
    email,
    countryCode,
    dispatch,
  ]);

  /**
   * Verify OTP → save tokens → check profile for onboarding state
   * Backend returns: { message, accessToken, refreshToken }
   */
  const handleOTPVerify = useCallback(async () => {
    const enteredOTP = otp.join("");
    if (enteredOTP.length !== OTP_LENGTH) return;

    try {
      let res: any;

      if (loginMethod === "phone") {
        res = await dispatch(
          verifyOtpViaPhone({
            phone: mobile,
            otp: enteredOTP,
            countryCode,
          }),
        ).unwrap();
      } else {
        res = await dispatch(
          verifyOtpViaEmail({ email, otp: enteredOTP }),
        ).unwrap();
      }

      // Backend returns tokens directly in response body for mobile
      const accessToken = res.accessToken || res.token?.accessToken;
      const refreshToken = res.refreshToken || res.token?.refreshToken;

      if (!accessToken || !refreshToken) {
        dispatch(setChipMsg("Authentication failed. Try again."));
        return;
      }

      // Save tokens to SecureStore
      await saveTokens(accessToken, refreshToken);
      dispatch(loginSuccess({ accessToken, refreshToken }));

      // Check if user is already onboarded by fetching profile
      try {
        const profileRes = await API.get("/profile", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const isOnboarded = !!profileRes.data?.onboardedAt;
        dispatch(setIsOnboardingComplete(isOnboarded));
      } catch {
        dispatch(setIsOnboardingComplete(false));
      }

      closeBottomSheet();
      dispatch(setChipMsg("Welcome! 🎉"));
    } catch (error: any) {
      const msg =
        typeof error === "string" ? error : "Invalid OTP. Please try again.";
      dispatch(setChipMsg(msg));
      setOtp(Array(OTP_LENGTH).fill(""));
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [
    otp,
    loginMethod,
    mobile,
    email,
    countryCode,
    dispatch,
    closeBottomSheet,
  ]);

  const contactDisplay =
    loginMethod === "phone" ? `+${countryCode} ${mobile}` : email;

  return (
    <TouchableWithoutFeedback accessible={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.container}>
          {/* ── Title ── */}
          <Text style={[styles.title, { color: c.text }]}>
            Verify your {loginMethod === "phone" ? "number" : "email"}
          </Text>
          <Text style={[styles.subtitle, { color: c.textSecondary }]}>
            We sent a 6-digit code to
          </Text>

          {/* ── Contact display ── */}
          <Pressable onPress={handleEditContact} style={styles.contactRow}>
            <Text style={[styles.contactText, { color: c.text }]}>
              {contactDisplay}
            </Text>
            <Text style={[styles.editLink, { color: Colors.primary }]}>
              Edit
            </Text>
          </Pressable>

          {/* ── OTP Boxes ── */}
          <View style={styles.otpBoxContainer}>
            {Array.from({ length: OTP_LENGTH }).map((_, index) => (
              <BottomSheetTextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={[
                  styles.otpBox,
                  {
                    borderColor: otp[index] ? Colors.primary : c.border,
                    backgroundColor: otp[index]
                      ? `${Colors.primary}10`
                      : c.inputBackground,
                  },
                ]}
                keyboardType="numeric"
                maxLength={index === 0 ? OTP_LENGTH : 1}
                value={otp[index]}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                returnKeyType={index === OTP_LENGTH - 1 ? "done" : "next"}
                blurOnSubmit={false}
                autoFocus={index === 0 && bottomSheetIndex !== -1}
                selectTextOnFocus={true}
                textContentType="oneTimeCode"
              />
            ))}
          </View>

          {/* ── Resend row ── */}
          <View style={styles.resendRow}>
            {resendTimer > 0 ? (
              <Text style={[styles.resendTimer, { color: c.textTertiary }]}>
                Resend in {resendTimer}s
              </Text>
            ) : (
              <Pressable onPress={handleResend} disabled={isResending}>
                {isResending ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <Text style={[styles.resendLink, { color: Colors.primary }]}>
                    Resend OTP
                  </Text>
                )}
              </Pressable>
            )}
          </View>

          {/* ── Verify Button ── */}
          <Pressable
            onPress={handleOTPVerify}
            disabled={!isOtpComplete || isLoading}
            style={({ pressed }) => [
              styles.verifyButton,
              pressed && isOtpComplete && { transform: [{ scale: 0.98 }] },
            ]}
          >
            <LinearGradient
              colors={
                isOtpComplete && !isLoading
                  ? [Colors.primary, Colors.primaryLight]
                  : [c.backgroundDisabled, c.backgroundDisabled]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.verifyGradient}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text
                  style={[
                    styles.verifyText,
                    {
                      color: isOtpComplete ? Colors.white : c.textDisabled,
                    },
                  ]}
                >
                  Verify & Continue
                </Text>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
};

export default OTPVerify;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 8,
    alignItems: "center",
  },
  title: {
    ...Typography.h3,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.body,
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  contactText: {
    ...Typography.bodyMedium,
  },
  editLink: {
    ...Typography.captionMedium,
    textDecorationLine: "underline",
  },
  otpBoxContainer: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    marginBottom: 12,
  },
  otpBox: {
    width: 48,
    height: 52,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
  },
  resendRow: {
    width: "100%",
    alignItems: "flex-end",
    marginBottom: 20,
  },
  resendTimer: {
    ...Typography.caption,
  },
  resendLink: {
    ...Typography.captionMedium,
  },
  verifyButton: {
    width: "100%",
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  verifyGradient: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  verifyText: {
    ...Typography.button,
    fontSize: 16,
  },
});
