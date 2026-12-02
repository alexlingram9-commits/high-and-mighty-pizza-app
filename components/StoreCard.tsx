import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { useApp } from "@/context/AppState";
import { hoursLabel } from "@/lib/hours";
import { store } from "@/data/store";
import { colors, radius } from "@/theme";

export function StoreCard() {
  const { showToast } = useApp();
  const open = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      showToast("Couldn't open that link on this device.");
    }
  };

  return (
    <View style={styles.card}>
      <AppText variant="eyebrow">THE SHOP</AppText>
      <AppText variant="heading">{hoursLabel()}</AppText>
      <AppText variant="muted">
        {store.hoursSummary}. {store.hoursNote}
      </AppText>
      <AppText variant="body">
        {store.addressLine}
        {"\n"}
        {store.cityLine}
      </AppText>
      <AppText variant="body">{store.phoneDisplay}</AppText>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => open(`tel:${store.phoneTel}`)}>
          <Ionicons name="call-outline" size={18} color={colors.ink} />
          <AppText variant="small">Call</AppText>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => open(store.mapUrl)}>
          <Ionicons name="map-outline" size={18} color={colors.ink} />
          <AppText variant="small">Map</AppText>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => open(store.website)}>
          <Ionicons name="globe-outline" size={18} color={colors.ink} />
          <AppText variant="small">Website</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  action: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    backgroundColor: colors.bg,
  },
});
