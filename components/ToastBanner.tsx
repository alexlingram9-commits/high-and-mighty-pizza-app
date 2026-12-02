import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { useApp } from "@/context/AppState";
import { colors, radius } from "@/theme";

export function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View style={styles.toast}>
        <AppText variant="small" style={styles.text}>
          {toast}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16, top: 12, zIndex: 40 },
  toast: {
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: { color: colors.white, textAlign: "center" },
});
