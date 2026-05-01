import AppText from "@/components/ui/AppText";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import TravelerSelector from "./shared/TravelerSelector";
import PriceSummary from "./shared/PriceSummary";

type Step = "date" | "participants" | "review";

interface OpenBookingFlowProps {
  tour: Tour;
  onProceedToPayment: (data: {
    slotId?: string;
    participants: number;
    totalAmount: number;
    travelDate: string;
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
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getMinDate(leadDays = 1): string {
  const d = new Date();
  d.setDate(d.getDate() + leadDays);
  return d.toISOString().split("T")[0];
}

/**
 * OPEN booking flow: customer picks any date, no pre-defined slots.
 * Steps: Pick Date → Set Participants → Review & Pay
 */
export default function OpenBookingFlow({
  tour,
  onProceedToPayment,
  onClose,
}: OpenBookingFlowProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();

  const [step, setStep] = useState<Step>("date");
  const [selectedDate, setSelectedDate] = useState("");
  const [participants, setParticipants] = useState(1);

  const dailyCapacity = tour.maxParticipants ?? 50;
  const maxAllowed = dailyCapacity;
  const pricePerPerson = tour.priceFrom ?? 0;
  const totalAmount = pricePerPerson * participants;
  const minDate = useMemo(() => getMinDate(1), []);

  const isDateValid = selectedDate >= minDate;

  const handleDateContinue = useCallback(() => {
    if (!isDateValid) return;
    haptics.selection();
    setStep("participants");
  }, [isDateValid, haptics]);

  const handlePay = useCallback(() => {
    onProceedToPayment({
      participants,
      totalAmount,
      travelDate: selectedDate,
      summary: {
        title: tour.title,
        date: formatDate(selectedDate),
        participants,
        unitPrice: pricePerPerson,
        totalAmount,
        currency: tour.currency || "INR",
      },
    });
  }, [selectedDate, participants, totalAmount, tour, pricePerPerson, onProceedToPayment]);

  // ── STEP 1: PICK DATE ───────────────────────────
  if (step === "date") {
    return (
      <View style={styles.content}>
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Feather name="calendar" size={16} color={c.primary} />
            <AppText variant="subtitle">Pick your date</AppText>
          </View>

          {/* Date input — using TextInput with date type hint */}
          <TextInput
            value={selectedDate}
            onChangeText={(text) => {
              setSelectedDate(text);
              setParticipants(1);
            }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={c.textTertiary}
            keyboardType={Platform.OS === "ios" ? "default" : "default"}
            style={[
              styles.dateInput,
              {
                color: c.text,
                borderColor: c.border,
                backgroundColor: c.surface,
              },
            ]}
          />
          <AppText variant="caption" color="textTertiary">
            Enter a date from {formatDate(minDate)} onwards
          </AppText>

          {tour.seasonStart && tour.seasonEnd && (
            <View style={[styles.infoChip, { backgroundColor: c.surface }]}>
              <Feather name="sun" size={13} color={Colors.amber500} />
              <AppText variant="caption" color="textSecondary">
                Season: {tour.seasonStart} to {tour.seasonEnd}
              </AppText>
            </View>
          )}
        </View>

        {/* Availability indicator */}
        {selectedDate && isDateValid && (
          <View style={[styles.availCard, { backgroundColor: Colors.successLight }]}>
            <Feather name="check-circle" size={16} color={Colors.success} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyMedium" style={{ color: "#065F46" }}>
                Available on {formatDate(selectedDate)}
              </AppText>
              <AppText variant="caption" style={{ color: "#065F46" }}>
                Up to {dailyCapacity} spots per day
              </AppText>
            </View>
          </View>
        )}

        {selectedDate && !isDateValid && (
          <View style={[styles.availCard, { backgroundColor: Colors.errorLight }]}>
            <Feather name="alert-circle" size={16} color={Colors.error} />
            <AppText variant="caption" style={{ color: "#991B1B" }}>
              Date must be {formatDate(minDate)} or later.
            </AppText>
          </View>
        )}

        <Button
          label="Continue"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!selectedDate || !isDateValid}
          onPress={handleDateContinue}
          iconRight={<Feather name="arrow-right" size={16} color={Colors.white} />}
        />
      </View>
    );
  }

  // ── STEP 2: PARTICIPANTS ────────────────────────
  if (step === "participants") {
    return (
      <View style={styles.content}>
        <View style={[styles.infoCard, { backgroundColor: c.surface }]}>
          <View style={styles.labelRow}>
            <Feather name="calendar" size={14} color={c.primary} />
            <AppText variant="subtitle">{formatDate(selectedDate)}</AppText>
          </View>
          <Badge label={`${dailyCapacity} spots`} variant="default" />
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
            label="Change Date"
            variant="secondary"
            size="md"
            onPress={() => setStep("date")}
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
        date={formatDate(selectedDate)}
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
  content: { gap: Spacing.lg, paddingVertical: Spacing.sm },
  fieldGroup: { gap: Spacing.sm },
  labelRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  dateInput: {
    height: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    fontSize: 15,
  },
  infoChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    alignSelf: "flex-start",
  },
  availCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  infoCard: { padding: Spacing.md, borderRadius: Radius.md, gap: Spacing.sm },
  pricePreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  actions: { flexDirection: "row", gap: Spacing.md, marginTop: Spacing.sm },
});
