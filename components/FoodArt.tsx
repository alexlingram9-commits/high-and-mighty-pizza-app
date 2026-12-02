import { Image, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";

import { AppText } from "@/components/AppText";
import { colors, radius } from "@/theme";

export function FoodArt({
  emoji,
  accent,
  width,
  height,
  rounded = radius.lg,
  showPlaceholder,
  image,
}: {
  emoji: string;
  accent: string;
  width: number | `${number}%`;
  height: number;
  rounded?: number;
  showPlaceholder?: boolean;
  image?: ImageSourcePropType;
}) {
  if (image) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        source={image}
        resizeMode="cover"
        style={{ width, height, borderRadius: rounded }}
      />
    );
  }

  return (
    <View
      accessibilityElementsHidden
      style={[styles.art, { width, height, borderRadius: rounded, backgroundColor: accent }]}
    >
      <Text style={{ fontSize: Math.min(height * 0.42, 84) }}>{emoji}</Text>
      {showPlaceholder ? (
        <View style={styles.caption}>
          <AppText variant="small" style={styles.captionText}>
            Photo placeholder
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  art: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  caption: {
    position: "absolute",
    left: 12,
    bottom: 12,
    backgroundColor: "rgba(35,31,32,0.72)",
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  captionText: { color: colors.white, fontSize: 12 },
});
