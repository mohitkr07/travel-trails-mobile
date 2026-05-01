/**
 * ProductDetailScreen — Lean orchestrator for the adaptive product detail view.
 *
 * Architecture: Product Type (WHAT) × Booking Mode (HOW)
 * - Product Type drives: hero pill, quick facts, dynamic section (Itinerary/Schedule)
 * - Booking Mode drives: CTA text, bottom sheet content, urgency indicators
 *
 * All visual rendering is delegated to focused child components in components/product/.
 */
import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { Colors, Spacing } from "@/constants/Theme";
import {
  useGetTourBySlugQuery,
  useTrackViewMutation,
  useTrackShareMutation,
} from "@/networking/endpoints/tours.api";
import {
  useAddToWishlistMutation,
  useGetWishlistIdsQuery,
  useRemoveFromWishlistMutation,
} from "@/networking/endpoints/wishlist.api";
import { TColors } from "@/types/theme";
import {
  resolveProductConfig,
  buildQuickFacts,
} from "@/constants/productTypes";
import { useTheme } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Linking, Share, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { addRecentlyViewed } from "@/redux/slices/persistedSlice";
import { useResponsive } from "@/hooks/useResponsive";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import BottomSheet from "@gorhom/bottom-sheet";
import Feather from "@expo/vector-icons/Feather";

// Product components
import HeroSection from "@/components/product/HeroSection";
import QuickFactsGrid from "@/components/product/QuickFactsGrid";
import OperatorCard from "@/components/product/OperatorCard";
import OverviewSection from "@/components/product/OverviewSection";
import ItinerarySection from "@/components/product/ItinerarySection";
import InclusionsSection from "@/components/product/InclusionsSection";
import GalleryStrip from "@/components/product/GalleryStrip";
import ReviewsSummary from "@/components/product/ReviewsSummary";
import StickyCtaBar from "@/components/product/StickyCtaBar";
import BookingSheet from "@/components/product/BookingSheet";

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const r = useResponsive();

  // ── Data ──
  const {
    data: tour,
    isLoading,
    isError,
  } = useGetTourBySlugQuery(slug!, { skip: !slug });

  const wishlistIds = useGetWishlistIdsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();
  const [trackView] = useTrackViewMutation();
  const [trackShare] = useTrackShareMutation();

  const isWishlisted = useMemo(
    () => tour && (wishlistIds.data || []).includes(tour.id),
    [tour, wishlistIds.data],
  );

  // ── Config resolution ──
  const config = useMemo(
    () => resolveProductConfig((tour as any)?.productType, tour?.tourType),
    [tour],
  );

  const quickFacts = useMemo(
    () => (tour ? buildQuickFacts(tour, config) : []),
    [tour, config],
  );

  const bookingMode = (tour as any)?.bookingMode || "BATCH";

  // ── Scroll ──
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  // ── Bottom sheet ──
  const sheetRef = useRef<BottomSheet>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // ── Track view ──
  useEffect(() => {
    if (tour?.id) {
      trackView(tour.id);
      dispatch(addRecentlyViewed(tour.slug));
    }
  }, [tour?.id]);

  // ── Handlers ──
  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/home" as any);
    }
  }, [router]);

  const handleShare = useCallback(async () => {
    if (!tour) return;
    try {
      await Share.share({
        message: `Check out ${tour.title} on Safarify! https://safarify.app/tour/${tour.slug}`,
      });
      trackShare(tour.id);
    } catch {}
  }, [tour]);

  const handleWishlistToggle = useCallback(() => {
    if (!isAuthenticated) {
      router.push("/(auth)/login" as any);
      return;
    }
    if (!tour) return;
    if (isWishlisted) {
      removeFromWishlist(tour.id);
    } else {
      addToWishlist(tour.id);
    }
  }, [isAuthenticated, tour, isWishlisted]);

  const handleCtaPress = useCallback(() => {
    if (!isAuthenticated) {
      router.push("/(auth)/login" as any);
      return;
    }
    sheetRef.current?.snapToIndex(0);
    setSheetOpen(true);
  }, [isAuthenticated]);

  const handleProceedToPayment = useCallback(
    (data: any) => {
      sheetRef.current?.close();
      router.push({
        pathname: "/checkout" as any,
        params: {
          tourId: tour?.id,
          slotId: data.slotId,
          participants: data.participants,
          totalAmount: data.totalAmount,
          summary: JSON.stringify(data.summary),
        },
      });
    },
    [tour],
  );

  const handleEnquirySuccess = useCallback(() => {
    sheetRef.current?.close();
  }, []);

  const handleSheetClose = useCallback(() => {
    setSheetOpen(false);
  }, []);

  // ── Loading ──
  if (isLoading) {
    return (
      <View style={[styles.screen, { backgroundColor: c.background }]}>
        <Skeleton width="100%" height={r.heroHeight} radius={0} />
        <View style={{ padding: r.hPad, gap: Spacing.lg }}>
          <View style={{ flexDirection: "row", gap: Spacing.sm }}>
            <Skeleton width="48%" height={56} />
            <Skeleton width="48%" height={56} />
          </View>
          <Skeleton width="60%" height={20} />
          <Skeleton width="100%" height={60} />
          <Skeleton width="100%" height={80} />
        </View>
      </View>
    );
  }

  // ── Error ──
  if (isError || !tour) {
    return (
      <View
        style={[
          styles.screen,
          styles.centered,
          { backgroundColor: c.background, paddingTop: insets.top },
        ]}
      >
        <Feather name="alert-circle" size={48} color={c.textTertiary} />
        <AppText variant="subtitle" align="center">
          Tour not found
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          This tour may have been removed or is temporarily unavailable.
        </AppText>
        <Button
          label="Go Back"
          variant="ghost"
          onPress={handleBack}
          style={{ marginTop: Spacing.lg }}
        />
      </View>
    );
  }

  // ── Main render ──
  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* 1. Hero */}
        <HeroSection
          tour={tour}
          config={config}
          quickFacts={quickFacts}
          scrollY={scrollY}
          isWishlisted={isWishlisted ?? false}
          onBack={handleBack}
          onShare={handleShare}
          onWishlistToggle={handleWishlistToggle}
        />

        {/* 2. Quick facts */}
        <QuickFactsGrid facts={quickFacts} />

        {/* Content sections */}
        <View style={[styles.contentArea, { paddingHorizontal: r.hPad }]}>
          {/* 3. Operator */}
          {tour.operator && <OperatorCard operator={tour.operator} />}

          {/* 4. Overview */}
          <OverviewSection tour={tour} />

          {/* 5. Dynamic section based on product type */}
          {config.kind === "trip" &&
            tour.itineraryDays &&
            tour.itineraryDays.length > 0 && (
              <ItinerarySection days={tour.itineraryDays} config={config} />
            )}

          {/* 6. Inclusions / Exclusions */}
          <InclusionsSection
            inclusions={tour.inclusions}
            exclusions={tour.exclusions}
          />
        </View>

        {/* 7. Gallery */}
        <GalleryStrip images={tour.images || []} />

        {/* 8. Reviews */}
        <View style={{ paddingHorizontal: r.hPad, marginTop: Spacing.xl }}>
          <ReviewsSummary tourId={tour.id} />
        </View>

        {/* 9. WhatsApp contact */}
        {tour.whatsappNumber && (
          <View style={[styles.whatsappRow, { paddingHorizontal: r.hPad }]}>
            <Button
              label="Chat on WhatsApp"
              variant="secondary"
              size="md"
              icon={
                <Feather
                  name="message-circle"
                  size={16}
                  color={Colors.success}
                />
              }
              onPress={() =>
                Linking.openURL(
                  `https://wa.me/${tour.whatsappNumber?.replace(
                    /[^0-9]/g,
                    "",
                  )}?text=Hi! I'm interested in "${tour.title}" on Safarify.`,
                )
              }
              style={{ flex: 1 }}
            />
          </View>
        )}
      </Animated.ScrollView>

      {/* Sticky CTA */}
      <StickyCtaBar
        tour={tour}
        config={config}
        bookingMode={bookingMode}
        onCtaPress={handleCtaPress}
      />

      {/* Booking bottom sheet */}
      <BookingSheet
        ref={sheetRef}
        tour={tour}
        config={config}
        bookingMode={bookingMode}
        onProceedToPayment={handleProceedToPayment}
        onEnquirySuccess={handleEnquirySuccess}
        onClose={handleSheetClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
    padding: Spacing["3xl"],
  },
  contentArea: {
    marginTop: Spacing.xl,
    gap: Spacing["2xl"],
  },
  whatsappRow: {
    marginTop: Spacing.xl,
    flexDirection: "row",
  },
});
