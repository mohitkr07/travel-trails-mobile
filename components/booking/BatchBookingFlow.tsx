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

interface BatchBookingFlowProps {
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

export default function BatchBookingFlow({
  tour,
  onProceedToPayment,
  onClose,
}: BatchBookingFlowProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();

  const [step, setStep] = useState<Step>("select");
  const [selectedBatch, setSelectedBatch] = useState<TourBatch | null>(null);
  const [participants, setParticipants] = useState(1);

  const { data: batches = [], isLoading } = useGetTourBatchesQuery(tour.id);

  const availableBatches = useMemo(
    () => batches.filter((b) => b.status === "AVAILABLE"),
    [batches],
  );

  const maxPerBooking = tour.maxParticipants ?? 50;
  const availableSpots = selectedBatch
    ? (selectedBatch.totalCapacity ?? selectedBatch.totalSpots) -
      (selectedBatch.bookedCount ?? selectedBatch.bookedSpots)
    : maxPerBooking;
  const maxAllowed = Math.min(maxPerBooking, availableSpots);
  const pricePerPerson = selectedBatch?.priceOverride
    ? Number(selectedBatch.priceOverride)
    : (tour.priceFrom ?? 0);
  const totalAmount = pricePerPerson * participants;

  const handleSelectBatch = useCallback(
    (batch: TourBatch) => {
      haptics.selection();
      setSelectedBatch(batch);
      setStep("participants");
    },
    [haptics],
  );

  const handleContinue = useCallback(() => {
    haptics.medium();
    setStep("review");
  }, [haptics]);

  const handlePay = useCallback(() => {
    if (!selectedBatch) return;
    onProceedToPayment({
      slotId: selectedBatch.id,
      participants,
      totalAmount,
      summary: {
        title: tour.title,
        date: formatDate(selectedBatch.departureDate),
        time: selectedBatch.departureTime || undefined,
        participants,
        unitPrice: pricePerPerson,
        totalAmount,
        currency: tour.currency || "INR",
      },
    });
  }, [selectedBatch, participants, totalAmount, tour, pricePerPerson, onProceedToPayment]);

  // ── LOADING ─────────────────────────────────────
  if (isLoading) {
    return (
      <View style={styles.content}>
        <Skeleton width="60%" height={16} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} width="100%" height={72} style={{ marginTop: 12 }} />
        ))}
      </View>
    );
  }

  // ── EMPTY ───────────────────────────────────────
  if (availableBatches.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="calendar" size={40} color={c.textTertiary} />
        <AppText variant="subtitle" align="center">
          No departures available
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Check back soon for new departure dates.
        </AppText>
      </View>
    );
  }

  // ── STEP 1: SELECT DEPARTURE ────────────────────
  if (step === "select") {
    return (
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="body" color="textSecondary">
          Select a departure date:
        </AppText>
        {availableBatches.map((batch) => {
          const remaining =
            (batch.totalCapacity ?? batch.totalSpots) -
            (batch.bookedCount ?? batch.bookedSpots);
          const urgency =
            remaining / (batch.totalCapacity ?? batch.totalSpots) < 0.2;
          const batchPrice = batch.priceOverride
            ? Number(batch.priceOverride)
            : (tour.priceFrom ?? 0);

          return (
            <Pressable
              key={batch.id}
              onPress={() => handleSelectBatch(batch)}
              style={[styles.batchCard, { borderColor: c.border }]}
            >
              <View style={styles.batchLeft}>
                <View style={styles.batchDateRow}>
                  <Feather name="calendar" size={14} color={c.textSecondary} />
                  <AppText variant="subtitle">
                    {formatDate(batch.departureDate)}
                  </AppText>
                </View>
                {batch.departureTime && (
                  <AppText
                    variant="caption"
                    color="textSecondary"
                    style={{ marginLeft: 22 }}
                  >
                    Departs at {batch.departureTime}
                  </AppText>
                )}
              </View>
              <View style={styles.batchRight}>
                <AppText variant="subtitle" color="primary">
                  ₹{batchPrice.toLocaleString("en-IN")}
                </AppText>
                <Badge
                  label={urgency ? `Only ${remaining} left!` : `${remaining} spots`}
                  variant={urgency ? "error" : "default"}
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
        {/* Selected departure info */}
        <View style={[styles.infoCard, { backgroundColor: c.surface }]}>
          <View style={styles.batchDateRow}>
            <Feather name="calendar" size={14} color={c.primary} />
            <AppText variant="subtitle">
              {selectedBatch && formatDate(selectedBatch.departureDate)}
            </AppText>
          </View>
          {selectedBatch?.departureTime && (
            <AppText variant="caption" color="textSecondary" style={{ marginLeft: 22 }}>
              Departs at {selectedBatch.departureTime}
            </AppText>
          )}
          {selectedBatch?.assemblyPoint && (
            <View style={[styles.batchDateRow, { marginTop: 4 }]}>
              <Feather name="map-pin" size={12} color={c.textTertiary} />
              <AppText variant="caption" color="textSecondary">
                {selectedBatch.assemblyPoint}
              </AppText>
            </View>
          )}
          {selectedBatch?.bookingCutoffHours != null &&
            selectedBatch.bookingCutoffHours > 0 && (
              <AppText
                variant="caption"
                style={{ color: Colors.warning, marginTop: 4 }}
              >
                ⏰ Book at least {selectedBatch.bookingCutoffHours}h before departure
              </AppText>
            )}
        </View>

        <TravelerSelector
          value={participants}
          onChange={setParticipants}
          max={maxAllowed}
          pricePerPerson={pricePerPerson}
        />

        {/* Price preview */}
        <View style={styles.pricePreview}>
          <AppText variant="body" color="textSecondary">
            ₹{pricePerPerson.toLocaleString("en-IN")} × {participants}
          </AppText>
          <AppText variant="price" color="primary">
            ₹{totalAmount.toLocaleString("en-IN")}
          </AppText>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            label="Change Date"
            variant="secondary"
            size="md"
            onPress={() => { setSelectedBatch(null); setStep("select"); }}
            style={{ flex: 1 }}
          />
          <Button
            label="Continue"
            variant="primary"
            size="md"
            onPress={handleContinue}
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
        date={selectedBatch ? formatDate(selectedBatch.departureDate) : undefined}
        time={selectedBatch?.departureTime || undefined}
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
  batchCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  batchLeft: { flex: 1, gap: 2 },
  batchRight: { alignItems: "flex-end", gap: 4 },
  batchDateRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  infoCard: { padding: Spacing.md, borderRadius: Radius.md, gap: 2 },
  pricePreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  actions: { flexDirection: "row", gap: Spacing.md, marginTop: Spacing.sm },
});
