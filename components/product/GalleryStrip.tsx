/**
 * GalleryStrip — Horizontal scrolling image gallery.
 */
import AppText from "@/components/ui/AppText";
import { Radius, Spacing } from "@/constants/Theme";
import { useResponsive } from "@/hooks/useResponsive";
import { TColors } from "@/types/theme";
import { TourImage } from "@/types/tour";
import { useTheme } from "@react-navigation/native";
import { Image } from "expo-image";
import React from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";

interface GalleryStripProps {
  images: TourImage[];
}

export default function GalleryStrip({ images }: GalleryStripProps) {
  const { colors } = useTheme();
  const c = colors as TColors;
  const r = useResponsive();

  if (!images || images.length === 0) return null;

  const imageSize = r.isTablet ? 180 : 140;

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" style={[styles.title, { paddingHorizontal: r.hPad }]}>
        Gallery
      </AppText>
      <FlatList
        horizontal
        data={images}
        keyExtractor={(img, i) => img.id || `gallery-${i}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: r.hPad, gap: Spacing.sm }}
        renderItem={({ item }) => (
          <Pressable style={[styles.imageWrap, { width: imageSize, height: imageSize }]}>
            <Image
              source={{ uri: item.imageUrl }}
              style={StyleSheet.absoluteFillObject}
              contentFit="cover"
              transition={200}
            />
            {item.caption && (
              <View style={styles.captionWrap}>
                <AppText
                  variant="caption"
                  style={{ color: "#fff", fontSize: 10 }}
                  numberOfLines={1}
                >
                  {item.caption}
                </AppText>
              </View>
            )}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  title: {
    fontSize: 16,
  },
  imageWrap: {
    borderRadius: Radius.lg,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
  },
  captionWrap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
});
