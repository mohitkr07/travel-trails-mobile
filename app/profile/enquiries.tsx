import AppText from "@/components/ui/AppText";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { Radius, Spacing } from "@/constants/Theme";
import { useGetMyEnquiriesQuery } from "@/networking/endpoints/enquiries.api";
import { TColors } from "@/types/theme";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";

const statusVariant: Record<string, "default" | "info" | "success" | "warning"> = {
  PENDING: "warning",
  CONTACTED: "info",
  CONVERTED: "success",
  CLOSED: "default",
};

export default function MyEnquiriesScreen() {
  const { colors } = useTheme();
  const c = colors as TColors;
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: enquiries = [], isLoading, isFetching, refetch } = useGetMyEnquiriesQuery();

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={24} color={c.text} />
        </Pressable>
        <AppText variant="h3">My Enquiries</AppText>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} width="100%" height={80} />
          ))}
        </View>
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon={<Feather name="message-circle" size={48} color={c.textTertiary} />}
          title="No enquiries yet"
          subtitle="When you enquire about a tour, it will appear here."
          actionLabel="Explore Tours"
          onAction={() => router.push("/(tabs)/explore" as any)}
        />
      ) : (
        <FlatList
          data={enquiries}
          keyExtractor={(e) => e.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={c.primary}
            />
          }
          renderItem={({ item }) => (
            <Card
              flat
              style={{ ...styles.enquiryCard, borderColor: c.border }}
              onPress={() => item.tour && router.push(`/tour/${item.tour.slug}` as any)}
            >
              <View style={styles.cardRow}>
                {item.tour?.heroImageUrl && (
                  <Image
                    source={{ uri: item.tour.heroImageUrl }}
                    style={styles.tourImage}
                    contentFit="cover"
                  />
                )}
                <View style={styles.cardContent}>
                  <AppText variant="subtitle" numberOfLines={1}>
                    {item.tour?.title || "Tour"}
                  </AppText>
                  <View style={styles.metaRow}>
                    <Badge
                      label={item.status}
                      variant={statusVariant[item.status] || "default"}
                    />
                    {item.participants > 0 && (
                      <AppText variant="caption" color="textSecondary">
                        {item.participants} traveler{item.participants > 1 ? "s" : ""}
                      </AppText>
                    )}
                  </View>
                  {item.message && (
                    <AppText variant="caption" color="textSecondary" numberOfLines={2}>
                      {item.message}
                    </AppText>
                  )}
                  <AppText variant="caption" color="textTertiary">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </AppText>
                </View>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  list: { padding: Spacing.lg, gap: Spacing.md },
  enquiryCard: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  cardRow: { flexDirection: "row" },
  tourImage: { width: 90, height: 110 },
  cardContent: { flex: 1, padding: Spacing.md, gap: 4 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
});
