import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import { useCreateEnquiryMutation } from "@/networking/endpoints/enquiries.api";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import TravelerSelector from "./shared/TravelerSelector";

interface EnquiryFlowProps {
  tour: Tour;
  onSuccess: () => void;
  onClose: () => void;
}

/**
 * ON_DEMAND enquiry flow — form submission instead of instant booking.
 */
export default function EnquiryFlow({
  tour,
  onSuccess,
  onClose,
}: EnquiryFlowProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const haptics = useHaptics();

  const [participants, setParticipants] = useState(2);
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [createEnquiry, { isLoading }] = useCreateEnquiryMutation();

  const handleSubmit = useCallback(async () => {
    try {
      await createEnquiry({
        tourId: tour.id,
        participants,
        message: message.trim() || undefined,
        phone: phone.trim() || undefined,
      }).unwrap();
      haptics.success();
      setSubmitted(true);
    } catch {
      haptics.error();
    }
  }, [tour.id, participants, message, phone, createEnquiry, haptics]);

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <View style={[styles.successIcon, { backgroundColor: Colors.successLight }]}>
          <Feather name="check-circle" size={32} color={Colors.success} />
        </View>
        <AppText variant="h3" align="center">
          Enquiry Sent!
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          The operator will contact you within 24-48 hours. You can track this
          in your enquiries.
        </AppText>
        <Button
          label="Done"
          variant="primary"
          size="md"
          onPress={onSuccess}
          style={{ marginTop: Spacing.md }}
        />
      </View>
    );
  }

  return (
    <View style={styles.content}>
      <View style={[styles.infoCard, { backgroundColor: c.surface }]}>
        <View style={styles.infoRow}>
          <Feather name="info" size={16} color={c.primary} />
          <AppText variant="body" color="textSecondary" style={{ flex: 1 }}>
            This is an enquiry-based tour. The operator will review your request
            and get in touch with availability and pricing.
          </AppText>
        </View>
      </View>

      <TravelerSelector
        value={participants}
        onChange={setParticipants}
        max={tour.maxParticipants ?? 50}
        min={1}
      />

      <View style={styles.fieldGroup}>
        <AppText variant="subtitle">Your message (optional)</AppText>
        <Input
          placeholder="Any specific requirements, preferred dates, questions..."
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80, textAlignVertical: "top" }}
        />
      </View>

      <View style={styles.fieldGroup}>
        <AppText variant="subtitle">Phone number (optional)</AppText>
        <Input
          placeholder="+91 XXXXX XXXXX"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
      </View>

      <View style={[styles.timeline, { borderLeftColor: c.border }]}>
        <AppText variant="label" color="textTertiary">
          WHAT HAPPENS NEXT
        </AppText>
        {["Operator reviews your enquiry", "You'll be contacted within 24-48h", "Discuss dates, pricing & customizations", "Confirm and book directly"].map(
          (step, i) => (
            <View key={i} style={styles.timelineStep}>
              <View style={[styles.stepDot, { backgroundColor: c.primary }]} />
              <AppText variant="caption" color="textSecondary">
                {step}
              </AppText>
            </View>
          ),
        )}
      </View>

      <View style={styles.actions}>
        <Button
          label="Cancel"
          variant="ghost"
          size="md"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Button
          label="Send Enquiry"
          variant="primary"
          size="md"
          loading={isLoading}
          onPress={handleSubmit}
          style={{ flex: 1 }}
          icon={<Feather name="send" size={16} color={Colors.white} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.lg, paddingVertical: Spacing.sm },
  successContainer: {
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing["3xl"],
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  infoCard: { padding: Spacing.md, borderRadius: Radius.md },
  infoRow: { flexDirection: "row", gap: Spacing.sm, alignItems: "flex-start" },
  fieldGroup: { gap: Spacing.sm },
  timeline: {
    borderLeftWidth: 2,
    paddingLeft: Spacing.lg,
    gap: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  timelineStep: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  stepDot: { width: 8, height: 8, borderRadius: 4, marginLeft: -22 },
  actions: { flexDirection: "row", gap: Spacing.md, marginTop: Spacing.sm },
});
