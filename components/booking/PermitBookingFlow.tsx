import AppText from "@/components/ui/AppText";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import { useGetTourBatchesQuery } from "@/networking/endpoints/tours.api";
import { TColors } from "@/types/theme";
import { Tour, TourBatch } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import TravelerSelector from "./shared/TravelerSelector";
import PriceSummary from "./shared/PriceSummary";

type Step = "select" | "participants" | "review";

interface PermitBookingFlowProps {
  tour: Tour;
  onProceedToPayment: (data: {
    slotId: string;
    participants: number;
    totalAmount: number;
    summary: {
      title: string;
      date: string;
      time?: string;
      participants: number;
      unitPrice: number;
      totalAmount: number;
      currency: string;
    };
  }) => void;
  onClose: () => void;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * PERMIT booking flow: limited by external permits.
 * Steps: Select Permit Slot → Set Participants → Review & Pay
 */
export default function PermitBookingFlow({
  tour,
  onProceedToPayment,
  onClose,
}: PermitBookingFlowProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();

  const [step, setStep] = useState<Step>("select");
  const [selectedSlot, setSelectedSlot] = useState<TourBatch | null>(null);
  const [participants, setParticipants] = useState(1);

  const { data: slots = [], isLoading } = useGetTourBatchesQuery(tour.id);

  const availableSlots = useMemo(
    () => slots.filter((s) => s.status === "AVAILABLE"),
    [slots],
  );

  const maxPerBooking = tour.maxParticipants ?? 50;
  const availableSpots = selectedSlot
    ? (selectedSlot.totalCapacity ?? selectedSlot.totalSpots) -
      (selectedSlot.bookedCount ?? selectedSlot.bookedSpots)
    : maxPerBooking;
  const maxAllowed = Math.min(maxPerBooking, availableSpots);
  const pricePerPerson = selectedSlot?.priceOverride
    ? Number(selectedSlot.priceOverride)
    : (tour.priceFrom ?? 0);
  const totalAmount = pricePerPerson * participants;

  const handleSelectSlot = useCallback(
    (slot: TourBatch) => {
      haptics.selection();
      setSelectedSlot(slot);
      setStep("participants");
    },
    [haptics],
  );

  const handlePay = useCallback(() => {
    if (!selectedSlot) return;
    onProceedToPayment({
      slotId: selectedSlot.id,
      participants,
      totalAmount,
      summary: {
        title: tour.title,
        date: formatDate(selectedSlot.departureDate),
        time: selectedSlot.startTime || undefined,
        participants,
        unitPrice: pricePerPerson,
        totalAmount,
        currency: tour.currency || "INR",
      },
    });
  }, [selectedSlot, participants, totalAmount, tour, pricePerPerson, onProceedToPayment]);

  // ── LOADING ─────────────────────────────────────
  if (isLoading) {
    return (
      <View style={styles.content}>
        <Skeleton width="60%" height={16} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} width="100%" height={76} style={{ marginTop: 12 }} />
        ))}
      </View>
    );
  }

  // ── EMPTY ───────────────────────────────────────
  if (availableSlots.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="shield" size={40} color={c.textTertiary} />
        <AppText variant="subtitle" align="center">
          No permit slots available
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Check back when new permits are released.
        </AppText>
      </View>
    );
  }

  // ── STEP 1: SELECT PERMIT SLOT ──────────────────
  if (step === "select") {
    return (
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="body" color="textSecondary">
          Select a permit slot:
        </AppText>

        {/* Permit provider badge */}
        <View style={[styles.permitBadge, { backgroundColor: Colors.warningLight }]}>
          <Feather name="shield" size={13} color={Colors.amber500} />
          <AppText variant="caption" style={{ color: "#92400E" }}>
            Permits are limited — book early
          </AppText>
        </View>

        {availableSlots.map((slot) => {
          const remaining =
            (slot.totalCapacity ?? slot.totalSpots) -
            (slot.bookedCount ?? slot.bookedSpots);
          const urgency =
            remaining / (slot.totalCapacity ?? slot.totalSpots) < 0.2;
          const slotPrice = slot.priceOverride
            ? Number(slot.priceOverride)
            : (tour.priceFrom ?? 0);

          return (
            <Pressable
              key={slot.id}
              onPress={() => handleSelectSlot(slot)}
              style={[styles.slotCard, { borderColor: c.border }]}
            >
              <View style={styles.slotLeft}>
                <View style={styles.labelRow}>
                  <Feather name="calendar" size={14} color={c.textSecondary} />
                  <AppText variant="subtitle">
                    {formatDate(slot.departureDate)}
                  </AppText>
                </View>
                {slot.startTime && (
                  <View style={[styles.labelRow, { marginLeft: 22 }]}>
                    <Feather name="clock" size={12} color={c.textTertiary} />
                    <AppText variant="caption" color="textSecondary">
                      {slot.startTime}
                    </AppText>
                  </View>
                )}
              </View>
              <View style={styles.slotRight}>
                <AppText variant="subtitle" color="primary">
                  ₹{slotPrice.toLocaleString("en-IN")}
                </AppText>
                <Badge
                  label={
                    urgency ? `Only ${remaining} left!` : `${remaining} permits`
                  }
                  variant={urgency ? "error" : "warning"}
                />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    );
  }

  // ── STEP 2: PARTICIPANTS ────────────────────────
  if (step === "participants") {
    return (
      <View style={styles.content}>
        <View style={[styles.infoCard, { backgroundColor: c.surface }]}>
          <View style={styles.labelRow}>
            <Feather name="calendar" size={14} color={Colors.amber500} />
            <AppText variant="subtitle">
              {selectedSlot && formatDate(selectedSlot.departureDate)}
            </AppText>
          </View>
          {selectedSlot?.startTime && (
            <View style={[styles.labelRow, { marginLeft: 22 }]}>
              <Feather name="clock" size={12} color={c.textSecondary} />
              <AppText variant="caption" color="textSecondary">
                {selectedSlot.startTime}
              </AppText>
            </View>
          )}
          {selectedSlot?.bookingCutoffHours != null &&
            selectedSlot.bookingCutoffHours > 0 && (
              <AppText
                variant="caption"
                style={{ color: Colors.warning, marginTop: 4 }}
              >
                ⏰ Book at least {selectedSlot.bookingCutoffHours}h before
              </AppText>
            )}
        </View>

        <TravelerSelector
          value={participants}
          onChange={setParticipants}
          max={maxAllowed}
          pricePerPerson={pricePerPerson}
        />

        <View style={styles.pricePreview}>
          <AppText variant="body" color="textSecondary">
            ₹{pricePerPerson.toLocaleString("en-IN")} × {participants}
          </AppText>
          <AppText variant="price" color="primary">
            ₹{totalAmount.toLocaleString("en-IN")}
          </AppText>
        </View>

        <View style={styles.actions}>
          <Button
            label="Change Slot"
            variant="secondary"
            size="md"
            onPress={() => {
              setSelectedSlot(null);
              setStep("select");
            }}
            style={{ flex: 1 }}
          />
          <Button
            label="Continue"
            variant="primary"
            size="md"
            onPress={() => {
              haptics.medium();
              setStep("review");
            }}
            style={{ flex: 1 }}
            iconRight={
              <Feather name="arrow-right" size={16} color={Colors.white} />
            }
          />
        </View>
      </View>
    );
  }

  // ── STEP 3: REVIEW ──────────────────────────────
  return (
    <View style={styles.content}>
      <PriceSummary
        title={tour.title}
        date={
          selectedSlot ? formatDate(selectedSlot.departureDate) : undefined
        }
        time={selectedSlot?.startTime || undefined}
        participants={participants}
        unitPrice={pricePerPerson}
        totalAmount={totalAmount}
        currency={tour.currency}
      />
      <View style={styles.actions}>
        <Button
          label="Back"
          variant="secondary"
          size="md"
          onPress={() => setStep("participants")}
          style={{ flex: 1 }}
          icon={<Feather name="arrow-left" size={16} color={c.primary} />}
        />
        <Button
          label="Pay Now"
          variant="primary"
          size="md"
          onPress={handlePay}
          style={{ flex: 1 }}
          icon={
            <Feather name="credit-card" size={16} color={Colors.white} />
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: { maxHeight: 420 },
  content: { gap: Spacing.md, paddingVertical: Spacing.sm },
  emptyContainer: {
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing["3xl"],
  },
  permitBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    alignSelf: "flex-start",
  },
  slotCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  slotLeft: { flex: 1, gap: 2 },
  slotRight: { alignItems: "flex-end", gap: 4 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  infoCard: { padding: Spacing.md, borderRadius: Radius.md, gap: 4 },
  pricePreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  actions: { flexDirection: "row", gap: Spacing.md, marginTop: Spacing.sm },
});
