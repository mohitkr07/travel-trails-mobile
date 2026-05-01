import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import BatchBookingFlow from "@/components/booking/BatchBookingFlow";
import SlotBookingFlow from "@/components/booking/SlotBookingFlow";
import OpenBookingFlow from "@/components/booking/OpenBookingFlow";
import PermitBookingFlow from "@/components/booking/PermitBookingFlow";
import EnquiryFlow from "@/components/booking/EnquiryFlow";
import { Colors, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import { useAppSelector } from "@/hooks/hooks";
import { useGetTourByIdQuery } from "@/networking/endpoints/tours.api";
import {
  useCreateBookingV2Mutation,
  useConfirmPaymentMutation,
} from "@/networking/endpoints/bookings.api";
import { TColors } from "@/types/theme";
import { BookingMode, CreateBookingResponse } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type PaymentState = "idle" | "creating" | "success" | "failed";

export default function BookingCreateScreen() {
  const { tourId } = useLocalSearchParams<{ tourId: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const haptics = useHaptics();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  const { data: tour, isLoading } = useGetTourByIdQuery(tourId!, {
    skip: !tourId,
  });

  const [createBooking] = useCreateBookingV2Mutation();
  const [confirmPayment] = useConfirmPaymentMutation();
  const [paymentState, setPaymentState] = useState<PaymentState>("idle");
  const [bookingResult, setBookingResult] =
    useState<CreateBookingResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Determine booking mode from tour type
  const bookingMode: BookingMode = (() => {
    const type = tour?.tourType?.toUpperCase();
    if (type === "SLOT") return "SLOT";
    if (type === "OPEN") return "OPEN";
    if (type === "PERMIT") return "PERMIT";
    if (type === "ON_DEMAND") return "ON_DEMAND";
    return "BATCH"; // default
  })();

  const handleProceedToPayment = useCallback(
    async (data: {
      slotId?: string;
      participants: number;
      totalAmount: number;
      travelDate?: string;
      summary: any;
    }) => {
      if (!isAuthenticated) {
        router.push("/(auth)/login" as any);
        return;
      }

      setPaymentState("creating");
      setErrorMsg("");

      try {
        const result = await createBooking({
          listingId: tour!.id,
          slotId: data.slotId,
          participants: data.participants,
          travelDate: data.travelDate,
        }).unwrap();

        setBookingResult(result);
        setPaymentState("idle");

        // TODO: Open Razorpay or WebView payment
        // For now, navigate to a confirmation with booking ID
        haptics.success();
        setPaymentState("success");
        setTimeout(() => {
          router.replace(`/booking/${result.id}` as any);
        }, 1500);
      } catch (err: any) {
        setPaymentState("failed");
        setErrorMsg(
          err?.data?.message || err?.message || "Booking failed. Please try again.",
        );
        haptics.error();
      }
    },
    [isAuthenticated, tour, createBooking, router, haptics],
  );

  const handleEnquirySuccess = useCallback(() => {
    haptics.success();
    router.back();
  }, [haptics, router]);

  // ── Loading ─────────────────────────────────────
  if (isLoading || !tour) {
    return (
      <View
        style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top }]}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Feather name="arrow-left" size={24} color={c.text} />
          </Pressable>
          <Skeleton width={150} height={20} />
          <View style={{ width: 24 }} />
        </View>
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <Skeleton width="100%" height={80} />
          <Skeleton width="60%" height={16} />
          <Skeleton width="100%" height={200} />
        </View>
      </View>
    );
  }

  // ── Payment success overlay ─────────────────────
  if (paymentState === "success") {
    return (
      <View
        style={[
          styles.screen,
          styles.centerContent,
          { backgroundColor: c.background, paddingTop: insets.top },
        ]}
      >
        <View
          style={[
            styles.successIcon,
            { backgroundColor: Colors.successLight },
          ]}
        >
          <Feather name="check-circle" size={40} color={Colors.success} />
        </View>
        <AppText variant="h2" align="center">
          Booking Created!
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Redirecting to your booking details...
        </AppText>
        <ActivityIndicator
          size="small"
          color={c.primary}
          style={{ marginTop: Spacing.lg }}
        />
      </View>
    );
  }

  // ── Main content ────────────────────────────────
  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={24} color={c.text} />
        </Pressable>
        <AppText variant="h3" numberOfLines={1} style={{ flex: 1 }}>
          {bookingMode === "ON_DEMAND" ? "Send Enquiry" : "Book Tour"}
        </AppText>
        <View style={{ width: 24 }} />
      </View>

      {/* Tour summary */}
      <View style={[styles.tourSummary, { borderBottomColor: c.border }]}>
        <AppText variant="subtitle" numberOfLines={1}>
          {tour.title}
        </AppText>
        {tour.priceFrom != null && tour.priceFrom > 0 && (
          <AppText variant="caption" color="textSecondary">
            From ₹{tour.priceFrom.toLocaleString("en-IN")} per person
          </AppText>
        )}
      </View>

      {/* Error message */}
      {errorMsg ? (
        <View style={[styles.errorBar, { backgroundColor: Colors.errorLight }]}>
          <Feather name="alert-circle" size={16} color={Colors.error} />
          <AppText variant="caption" style={{ color: Colors.error, flex: 1 }}>
            {errorMsg}
          </AppText>
        </View>
      ) : null}

      {/* Creating overlay */}
      {paymentState === "creating" && (
        <View style={[styles.overlay, { backgroundColor: c.background }]}>
          <ActivityIndicator size="large" color={c.primary} />
          <AppText variant="body" color="textSecondary" style={{ marginTop: Spacing.md }}>
            Creating your booking...
          </AppText>
        </View>
      )}

      {/* Booking flow content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {bookingMode === "BATCH" && (
          <BatchBookingFlow
            tour={tour}
            onProceedToPayment={handleProceedToPayment}
            onClose={() => router.back()}
          />
        )}
        {bookingMode === "SLOT" && (
          <SlotBookingFlow
            tour={tour}
            onProceedToPayment={handleProceedToPayment}
            onClose={() => router.back()}
          />
        )}
        {bookingMode === "ON_DEMAND" && (
          <EnquiryFlow
            tour={tour}
            onSuccess={handleEnquirySuccess}
            onClose={() => router.back()}
          />
        )}
        {bookingMode === "OPEN" && (
          <OpenBookingFlow
            tour={tour}
            onProceedToPayment={handleProceedToPayment}
            onClose={() => router.back()}
          />
        )}
        {bookingMode === "PERMIT" && (
          <PermitBookingFlow
            tour={tour}
            onProceedToPayment={handleProceedToPayment}
            onClose={() => router.back()}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centerContent: { justifyContent: "center", alignItems: "center", padding: Spacing.lg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  tourSummary: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    gap: 2,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  errorBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 8,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.95,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  comingSoon: {
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing["3xl"],
  },
});
