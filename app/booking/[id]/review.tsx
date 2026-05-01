import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { useHaptics } from "@/hooks/useHaptics";
import {
  useGetBookingByIdQuery,
} from "@/networking/endpoints/bookings.api";
import {
  useSubmitReviewMutation,
} from "@/networking/endpoints/reviews.api";
import { TColors } from "@/types/theme";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";

const STAR_SIZE = 36;

export default function ReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const haptics = useHaptics();

  const { data: booking } = useGetBookingByIdQuery(id!, { skip: !id });
  const [submitReview, { isLoading: submitting }] = useSubmitReviewMutation();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const tour = booking?.items?.[0]?.tour;

  const handleStarPress = useCallback(
    (star: number) => {
      haptics.selection();
      setRating(star);
    },
    [haptics],
  );

  const handleSubmit = useCallback(async () => {
    if (!tour || rating === 0) return;

    try {
      await submitReview({
        tourId: tour.id,
        rating,
        comment: comment.trim() || undefined,
      }).unwrap();
      haptics.success();
      setSubmitted(true);
    } catch {
      haptics.error();
    }
  }, [tour, rating, comment, submitReview, haptics]);

  if (submitted) {
    return (
      <View
        style={[
          styles.screen,
          styles.center,
          { backgroundColor: c.background, paddingTop: insets.top },
        ]}
      >
        <Animated.View
          entering={FadeInDown.springify().damping(12)}
          style={styles.center}
        >
          <View
            style={[
              styles.successCircle,
              { backgroundColor: Colors.successLight },
            ]}
          >
            <Feather name="check-circle" size={40} color={Colors.success} />
          </View>
          <AppText
            variant="h2"
            align="center"
            style={{ marginTop: Spacing.xl }}
          >
            Thanks for your review!
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            align="center"
            style={{ marginTop: Spacing.sm, maxWidth: 260 }}
          >
            Your feedback helps other travelers make better choices.
          </AppText>
          <Button
            label="Done"
            variant="primary"
            size="md"
            onPress={() => router.back()}
            style={{ marginTop: Spacing["2xl"] }}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={24} color={c.text} />
        </Pressable>
        <AppText variant="h3">Write a Review</AppText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Tour name */}
        {tour && (
          <AppText variant="subtitle" numberOfLines={2}>
            {tour.title}
          </AppText>
        )}

        {/* Star rating */}
        <View style={styles.starsSection}>
          <AppText variant="body" color="textSecondary">
            How was your experience?
          </AppText>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable
                key={star}
                onPress={() => handleStarPress(star)}
                hitSlop={4}
              >
                <Feather
                  name="star"
                  size={STAR_SIZE}
                  color={star <= rating ? Colors.amber500 : c.border}
                />
              </Pressable>
            ))}
          </View>
          {rating > 0 && (
            <AppText variant="caption" color="textSecondary">
              {rating === 5
                ? "Amazing!"
                : rating === 4
                  ? "Great"
                  : rating === 3
                    ? "Good"
                    : rating === 2
                      ? "Fair"
                      : "Poor"}
            </AppText>
          )}
        </View>

        {/* Comment */}
        <View style={styles.fieldGroup}>
          <AppText variant="subtitle">Tell us more (optional)</AppText>
          <Input
            placeholder="What did you enjoy? Any tips for future travelers?"
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={5}
            style={{ minHeight: 120, textAlignVertical: "top" }}
          />
        </View>

        {/* Submit */}
        <Button
          label="Submit Review"
          variant="primary"
          size="lg"
          fullWidth
          loading={submitting}
          disabled={rating === 0}
          onPress={handleSubmit}
          icon={<Feather name="send" size={16} color={Colors.white} />}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: {
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.xl,
    paddingBottom: 100,
  },
  starsSection: {
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  stars: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  fieldGroup: { gap: Spacing.sm },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
