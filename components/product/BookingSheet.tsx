/**
 * BookingSheet — Bottom sheet router that selects the appropriate
 * booking flow based on the tour's booking mode.
 *
 * Uses @gorhom/bottom-sheet for native-feeling drag interaction.
 */
import AppText from "@/components/ui/AppText";
import { Colors, Radius, Spacing } from "@/constants/Theme";
import { resolveCtaLabel, ProductTypeConfig } from "@/constants/productTypes";
import { TColors } from "@/types/theme";
import { Tour } from "@/types/tour";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@react-navigation/native";
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, { forwardRef, useCallback, useMemo } from "react";
import { StyleSheet, View } from "react-native";

// Existing booking flows
import BatchBookingFlow from "@/components/booking/BatchBookingFlow";
import SlotBookingFlow from "@/components/booking/SlotBookingFlow";
import OpenBookingFlow from "@/components/booking/OpenBookingFlow";
import PermitBookingFlow from "@/components/booking/PermitBookingFlow";
import EnquiryFlow from "@/components/booking/EnquiryFlow";

interface BookingSheetProps {
  tour: Tour;
  config: ProductTypeConfig;
  bookingMode?: string;
  /** Accepts different payload shapes from different flows */
  onProceedToPayment: (data: any) => void;
  onEnquirySuccess: () => void;
  onClose: () => void;
}

const BookingSheet = forwardRef<BottomSheet, BookingSheetProps>(
  (
    { tour, config, bookingMode, onProceedToPayment, onEnquirySuccess, onClose },
    ref
  ) => {
    const { colors } = useTheme();
    const c = colors as TColors;

    const snapPoints = useMemo(() => {
      const mode = bookingMode?.toUpperCase();
      // ON_DEMAND forms need more space
      if (mode === "ON_DEMAND") return ["70%", "90%"];
      // Batch lists and slot grids
      return ["55%", "80%"];
    }, [bookingMode]);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    const mode = bookingMode?.toUpperCase() || "BATCH";
    const sheetTitle = getSheetTitle(mode);

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={{ backgroundColor: c.textTertiary, width: 40 }}
        backgroundStyle={{
          backgroundColor: c.card,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        }}
        onChange={(index) => {
          if (index === -1) onClose();
        }}
      >
        <BottomSheetScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Sheet header */}
          <View style={styles.sheetHeader}>
            <AppText variant="h3">{sheetTitle}</AppText>
            <AppText variant="caption" color="textSecondary">
              {getSheetSubtitle(mode)}
            </AppText>
          </View>

          {/* Render appropriate flow */}
          {mode === "BATCH" && (
            <BatchBookingFlow
              tour={tour}
              onProceedToPayment={onProceedToPayment}
              onClose={onClose}
            />
          )}
          {mode === "SLOT" && (
            <SlotBookingFlow
              tour={tour}
              onProceedToPayment={onProceedToPayment}
              onClose={onClose}
            />
          )}
          {mode === "OPEN" && (
            <OpenBookingFlow
              tour={tour}
              onProceedToPayment={onProceedToPayment}
              onClose={onClose}
            />
          )}
          {mode === "PERMIT" && (
            <PermitBookingFlow
              tour={tour}
              onProceedToPayment={onProceedToPayment}
              onClose={onClose}
            />
          )}
          {mode === "ON_DEMAND" && (
            <EnquiryFlow
              tour={tour}
              onSuccess={onEnquirySuccess}
              onClose={onClose}
            />
          )}
        </BottomSheetScrollView>
      </BottomSheet>
    );
  }
);

BookingSheet.displayName = "BookingSheet";
export default BookingSheet;

function getSheetTitle(mode: string): string {
  switch (mode) {
    case "BATCH":
      return "Select a Batch";
    case "SLOT":
      return "Pick Date & Time";
    case "OPEN":
      return "Select Date";
    case "PERMIT":
      return "Check Permits";
    case "ON_DEMAND":
      return "Request a Quote";
    default:
      return "Book Now";
  }
}

function getSheetSubtitle(mode: string): string {
  switch (mode) {
    case "BATCH":
      return "Choose from upcoming departures";
    case "SLOT":
      return "Select your preferred date and time";
    case "OPEN":
      return "Pick any available date";
    case "PERMIT":
      return "Check real-time permit availability";
    case "ON_DEMAND":
      return "Tell us your preferences";
    default:
      return "";
  }
}

const styles = StyleSheet.create({
  sheetContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing["4xl"],
  },
  sheetHeader: {
    gap: 2,
    marginBottom: Spacing.md,
  },
});
