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

interface SlotBookingFlowProps {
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

export default function SlotBookingFlow({
  tour,
  onProceedToPayment,
  onClose,
}: SlotBookingFlowProps) {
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

  // Group slots by date
  const byDate = useMemo(() => {
    const map: Record<string, TourBatch[]> = {};
    availableSlots.forEach((slot) => {
      const key = slot.departureDate;
      (map[key] = map[key] || []).push(slot);
    });
    return Object.entries(map);
  }, [availableSlots]);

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
        time: selectedSlot.startTime || selectedSlot.departureTime || undefined,
        participants,
        unitPrice: pricePerPerson,
        totalAmount,
        currency: tour.currency || "INR",
      },
    });
  }, [selectedSlot, participants, totalAmount, tour, pricePerPerson, onProceedToPayment]);

  if (isLoading) {
    return (
      <View style={styles.content}>
        <Skeleton width="60%" height={16} />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} width="48%" height={64} style={{ marginTop: 8 }} />
        ))}
      </View>
    );
  }

  if (availableSlots.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="clock" size={40} color={c.textTertiary} />
        <AppText variant="subtitle" align="center">No time slots available</AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Check back soon for new slots.
        </AppText>
      </View>
    );
  }

  // ── STEP 1: SELECT SLOT ─────────────────────────
  if (step === "select") {
    return (
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="body" color="textSecondary">Select a time slot:</AppText>
        {byDate.map(([date, dateSlots]) => (
          <View key={date} style={styles.dateGroup}>
            <View style={styles.dateLabel}>
              <Feather name="calendar" size={12} color={c.textTertiary} />
              <AppText variant="label" color="textTertiary">
                {formatDate(date)}
              </AppText>
            </View>
            <View style={styles.slotGrid}>
              {dateSlots.map((slot) => {
                const remaining =
                  (slot.totalCapacity ?? slot.totalSpots) -
                  (slot.bookedCount ?? slot.bookedSpots);
                const urgency =
                  remaining / (slot.totalCapacity ?? slot.totalSpots) < 0.2;

                return (
                  <Pressable
                    key={slot.id}
                    onPress={() => handleSelectSlot(slot)}
                    style={[styles.slotCard, { borderColor: c.border }]}
                  >
                    <View style={styles.slotTimeRow}>
                      <Feather name="clock" size={13} color={c.primary} />
                      <AppText variant="bodyMedium">
                        {slot.startTime || slot.departureTime || "—"}
                      </AppText>
                      {slot.endTime && (
                        <AppText variant="caption" color="textSecondary">
                          – {slot.endTime}
                        </AppText>
                      )}
                    </View>
                    <View style={styles.slotBottom}>
                      <Badge
                        label={urgency ? `${remaining} left` : `${remaining} spots`}
                        variant={urgency ? "error" : "default"}
                      />
                      {slot.priceOverride != null && (
                        <AppText variant="captionMedium" color="primary">
                          ₹{Number(slot.priceOverride).toLocaleString("en-IN")}
                        </AppText>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    );
  }

  // ── STEP 2: PARTICIPANTS ────────────────────────
  if (step === "participants") {
    return (
      <View style={styles.content}>
        <View style={[styles.infoCard, { backgroundColor: c.surface }]}>
          <View style={styles.slotTimeRow}>
            <Feather name="calendar" size={14} color={c.primary} />
            <AppText variant="subtitle">
              {selectedSlot && formatDate(selectedSlot.departureDate)}
            </AppText>
          </View>
          <View style={[styles.slotTimeRow, { marginLeft: 22 }]}>
            <Feather name="clock" size={13} color={c.textSecondary} />
            <AppText variant="body" color="textSecondary">
              {selectedSlot?.startTime || selectedSlot?.departureTime}
              {selectedSlot?.endTime && ` – ${selectedSlot.endTime}`}
            </AppText>
          </View>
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
            onPress={() => { setSelectedSlot(null); setStep("select"); }}
            style={{ flex: 1 }}
          />
          <Button
            label="Continue"
            variant="primary"
            size="md"
            onPress={() => { haptics.medium(); setStep("review"); }}
            style={{ flex: 1 }}
            iconRight={<Feather name="arrow-right" size={16} color={Colors.white} />}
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
        date={selectedSlot ? formatDate(selectedSlot.departureDate) : undefined}
        time={selectedSlot?.startTime || selectedSlot?.departureTime || undefined}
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
          icon={<Feather name="credit-card" size={16} color={Colors.white} />}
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
  dateGroup: { gap: Spacing.sm },
  dateLabel: { flexDirection: "row", alignItems: "center", gap: 6 },
  slotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  slotCard: {
    width: "48%",
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  slotTimeRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  slotBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  infoCard: { padding: Spacing.md, borderRadius: Radius.md, gap: 4 },
  pricePreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  actions: { flexDirection: "row", gap: Spacing.md, marginTop: Spacing.sm },
});
